const express = require('express');
const router = express.Router();
const { pool } = require('../database');

// Helper: normalizar fila de cliente a formato que usa la app
function mapClienteRow(row) {
  return {
    id: row.id_cliente,
    nombre: row.nombre,
    apellido: row.apellido,
    dni: row.DNI || row.dni,
    telefono: row.celular || row.telefono || null,
    email: row.mail || row.email || null,
    direccion: row.id_detalle ? `ID Detalle: ${row.id_detalle}` : null,
  };
}

// GET /api/clientes - Obtener todos los clientes (mapeados)
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id_cliente, nombre, apellido, DNI, celular, mail, id_detalle FROM clientes ORDER BY apellido, nombre`
    );
    console.log('Datos originales de BD:', rows[0]); // Debug
    const mapped = rows.map(mapClienteRow);
    console.log('Datos mapeados:', mapped[0]); // Debug
    res.json(mapped);
  } catch (error) {
    console.error('Error obteniendo clientes:', error);
    res.status(500).json({ error: 'Error obteniendo clientes' });
  }
});

// GET /api/clientes/search?q= - Buscar clientes
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);

    const searchTerm = `%${q}%`;
    const [rows] = await pool.execute(
      `SELECT id_cliente, nombre, apellido, DNI, celular, mail, id_detalle FROM clientes
       WHERE nombre LIKE ? OR apellido LIKE ? OR DNI LIKE ? OR CONCAT(nombre, ' ', apellido) LIKE ?
       ORDER BY apellido, nombre LIMIT 20`,
      [searchTerm, searchTerm, searchTerm, searchTerm]
    );

    res.json(rows.map(mapClienteRow));
  } catch (error) {
    console.error('Error buscando clientes:', error);
    res.status(500).json({ error: 'Error buscando clientes' });
  }
});

// GET /api/clientes/:id - Obtener cliente por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute('SELECT id_cliente, nombre, apellido, DNI, celular, mail, id_detalle FROM clientes WHERE id_cliente = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(mapClienteRow(rows[0]));
  } catch (error) {
    console.error('Error obteniendo cliente:', error);
    res.status(500).json({ error: 'Error obteniendo cliente' });
  }
});

// GET /api/clientes/dni/:dni - Obtener cliente por DNI
router.get('/dni/:dni', async (req, res) => {
  try {
    const { dni } = req.params;
    const [rows] = await pool.execute('SELECT id_cliente, nombre, apellido, DNI, celular, mail, id_detalle FROM clientes WHERE DNI = ?', [dni]);
    if (rows.length === 0) return res.json(null);
    res.json(mapClienteRow(rows[0]));
  } catch (error) {
    console.error('Error obteniendo cliente por DNI:', error);
    res.status(500).json({ error: 'Error obteniendo cliente' });
  }
});

// GET /api/clientes/:id/ventas - Obtener ventas de un cliente
router.get('/:id/ventas', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(
      `SELECT v.*, e.nombre as empleado_nombre, e.apellido as empleado_apellido
       FROM ventas v
       LEFT JOIN empleados e ON v.id_empleado = e.id_empleado
       WHERE v.id_cliente = ?
       ORDER BY v.fecha DESC`,
      [id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error obteniendo ventas del cliente:', error);
    res.status(500).json({ error: 'Error obteniendo ventas del cliente' });
  }
});

// POST /api/clientes - Crear nuevo cliente
router.post('/', async (req, res) => {
  try {
    const { dni, nombre, apellido, direccion, celular, mail } = req.body;
    if (!dni || !nombre || !apellido) return res.status(400).json({ error: 'DNI, nombre y apellido son obligatorios' });

    // Verificar si el DNI ya existe (columna DNI)
    const [existing] = await pool.execute('SELECT id_cliente FROM clientes WHERE DNI = ?', [dni]);
    if (existing.length > 0) return res.status(409).json({ error: 'Ya existe un cliente con este DNI' });

    const [result] = await pool.execute(
      `INSERT INTO clientes (DNI, nombre, apellido, celular, mail, direccion)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [dni, nombre, apellido, celular || null, mail || null, direccion || null]
    );

    const [newClient] = await pool.execute('SELECT id_cliente, nombre, apellido, DNI, celular, mail FROM clientes WHERE id_cliente = ?', [result.insertId]);
    res.status(201).json(mapClienteRow(newClient[0]));
  } catch (error) {
    console.error('Error creando cliente:', error);
    res.status(500).json({ error: 'Error creando cliente' });
  }
});

// PUT /api/clientes/:id - Actualizar cliente
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { dni, nombre, apellido, direccion, celular, mail } = req.body;
    if (!dni || !nombre || !apellido) return res.status(400).json({ error: 'DNI, nombre y apellido son obligatorios' });

    const [existing] = await pool.execute('SELECT id_cliente FROM clientes WHERE id_cliente = ?', [id]);
    if (existing.length === 0) return res.status(404).json({ error: 'Cliente no encontrado' });

    await pool.execute(
      `UPDATE clientes SET DNI = ?, nombre = ?, apellido = ?, celular = ?, mail = ?, direccion = ? WHERE id_cliente = ?`,
      [dni, nombre, apellido, celular || null, mail || null, direccion || null, id]
    );

    const [updated] = await pool.execute('SELECT id_cliente, nombre, apellido, DNI, celular, mail FROM clientes WHERE id_cliente = ?', [id]);
    res.json(mapClienteRow(updated[0]));
  } catch (error) {
    console.error('Error actualizando cliente:', error);
    res.status(500).json({ error: 'Error actualizando cliente' });
  }
});

// DELETE /api/clientes/:id - Eliminar cliente (soft delete si existe campo activo, si no eliminar físicamente)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.execute('SELECT id_cliente FROM clientes WHERE id_cliente = ?', [id]);
    if (existing.length === 0) return res.status(404).json({ error: 'Cliente no encontrado' });

    // Intentar soft delete si existe columna 'activo'
    try {
      await pool.execute('UPDATE clientes SET activo = 0 WHERE id_cliente = ?', [id]);
      return res.json({ message: 'Cliente eliminado correctamente (soft delete)' });
    } catch (e) {
      // si falla, hacer delete físico
      await pool.execute('DELETE FROM clientes WHERE id_cliente = ?', [id]);
      return res.json({ message: 'Cliente eliminado correctamente' });
    }
  } catch (error) {
    console.error('Error eliminando cliente:', error);
    res.status(500).json({ error: 'Error eliminando cliente' });
  }
});

module.exports = router;