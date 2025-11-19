const express = require('express');
const router = express.Router();
const { pool } = require('../database');

// Crear un nuevo pedido (puede tener múltiples productos)
router.post('/', async (req, res) => {
  try {
    const { empleado_id, productos } = req.body; // productos es un array de {insumo_id, cantidad}
    
    if (!empleado_id || !productos || !Array.isArray(productos) || productos.length === 0) {
      return res.status(400).json({ error: 'Faltan campos requeridos (empleado_id, productos)' });
    }
    
    // Verificar que el empleado existe
    const [empleadoRows] = await pool.execute(
      'SELECT * FROM empleados WHERE id = ?',
      [empleado_id]
    );
    
    if (empleadoRows.length === 0) {
      return res.status(404).json({ error: 'Empleado no encontrado' });
    }
    
    const fechaActual = new Date().toISOString().split('T')[0];
    const results = [];
    
    // Insertar cada producto del pedido
    for (const producto of productos) {
      const { insumo_id, cantidad } = producto;
      
      if (!insumo_id || !cantidad) {
        continue; // Saltar productos inválidos
      }
      
      // Verificar que el insumo existe
      const [insumoRows] = await pool.execute(
        'SELECT * FROM insumos WHERE id_insumo = ?',
        [insumo_id]
      );
      
      if (insumoRows.length === 0) {
        continue; // Saltar insumos que no existen
      }
      
      // Insertar en pedidos_insumos
      const [result] = await pool.execute(
        `INSERT INTO pedidos_insumos (id_empleado, fecha, estado, pedido, id_producto) 
         VALUES (?, ?, 0, ?, ?)`,
        [empleado_id, fechaActual, cantidad, insumo_id]
      );
      
      results.push({
        id_pedido: result.insertId,
        id_empleado: empleado_id,
        fecha: fechaActual,
        estado: 0,
        pedido: cantidad,
        id_producto: insumo_id,
        insumo_nombre: insumoRows[0].nombre
      });
    }
    
    res.status(201).json({
      message: 'Pedido creado correctamente',
      pedidos: results,
      empleado: `${empleadoRows[0].nombre} ${empleadoRows[0].apellido}`
    });
    
  } catch (error) {
    console.error('Error al crear pedido:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Obtener todos los pedidos agrupados por empleado y fecha
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT p.*, i.nombre as insumo_nombre, e.nombre as empleado_nombre, e.apellido as empleado_apellido
       FROM pedidos_insumos p
       INNER JOIN insumos i ON p.id_producto = i.id_insumo
       INNER JOIN empleados e ON p.id_empleado = e.id
       ORDER BY p.fecha DESC, p.id_pedido DESC`
    );
    
    const pedidos = rows.map(row => ({
      id_pedido: row.id_pedido,
      id_empleado: row.id_empleado,
      fecha: row.fecha,
      estado: row.estado,
      cantidad_solicitada: row.pedido,
      id_producto: row.id_producto,
      insumo_nombre: row.insumo_nombre,
      empleado_nombre: `${row.empleado_nombre} ${row.empleado_apellido}`
    }));
    
    res.json(pedidos);
  } catch (error) {
    console.error('Error al obtener pedidos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Obtener pedidos por empleado
router.get('/empleado/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(
      `SELECT p.*, i.nombre as insumo_nombre, i.descripcion as insumo_descripcion
       FROM pedidos_insumos p
       INNER JOIN insumos i ON p.id_producto = i.id_insumo
       WHERE p.id_empleado = ?
       ORDER BY p.fecha DESC, p.id_pedido DESC`,
      [id]
    );
    
    const pedidos = rows.map(row => ({
      id_pedido: row.id_pedido,
      fecha: row.fecha,
      estado: row.estado,
      cantidad_solicitada: row.pedido,
      insumo: {
        id: row.id_producto,
        nombre: row.insumo_nombre,
        descripcion: row.insumo_descripcion
      }
    }));
    
    res.json(pedidos);
  } catch (error) {
    console.error('Error al obtener pedidos del empleado:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Actualizar estado de pedido
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    
    if (estado === undefined) {
      return res.status(400).json({ error: 'Estado es requerido' });
    }
    
    await pool.execute(
      'UPDATE pedidos_insumos SET estado = ? WHERE id_pedido = ?',
      [estado, id]
    );
    
    res.json({ message: 'Estado actualizado correctamente' });
  } catch (error) {
    console.error('Error al actualizar pedido:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;