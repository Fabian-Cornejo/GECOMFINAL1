const express = require('express');
const router = express.Router();
const { pool } = require('../database');

// GET /api/caja/arqueos - Obtener arqueos de caja
router.get('/arqueos', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        a.*,
        e.nombre as empleado_nombre,
        e.apellido as empleado_apellido
      FROM arqueos_caja a
      LEFT JOIN empleados e ON a.id_empleado = e.id_empleado
      ORDER BY a.fecha DESC, a.hora DESC
      LIMIT 20
    `);
    
    res.json(rows);
  } catch (error) {
    console.error('Error obteniendo arqueos de caja:', error);
    res.status(500).json({ error: 'Error obteniendo arqueos de caja' });
  }
});

// GET /api/caja/movimientos - Obtener movimientos de caja
router.get('/movimientos', async (req, res) => {
  try {
    const { fecha } = req.query;
    
    let query = `
      SELECT 
        mc.*,
        e.nombre as empleado_nombre,
        e.apellido as empleado_apellido,
        ac.id_empleado
      FROM movimientos_caja mc
      LEFT JOIN arqueos_caja ac ON mc.id_arqueo = ac.id_arqueo
      LEFT JOIN empleados e ON ac.id_empleado = e.id_empleado
    `;
    
    const params = [];
    
    if (fecha) {
      query += ' WHERE DATE(mc.fecha) = ?';
      params.push(fecha);
    } else {
      query += ' WHERE DATE(mc.fecha) = CURDATE()';
    }
    
    query += ' ORDER BY mc.fecha DESC, mc.hora DESC';
    
    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error obteniendo movimientos de caja:', error);
    res.status(500).json({ error: 'Error obteniendo movimientos de caja' });
  }
});

// GET /api/caja/resumen - Obtener resumen actual de caja
router.get('/resumen', async (req, res) => {
  try {
    // Obtener último arqueo
    const [ultimoArqueo] = await pool.execute(`
      SELECT * FROM arqueos_caja 
      ORDER BY fecha DESC, hora DESC 
      LIMIT 1
    `);

    // Obtener movimientos desde el último arqueo
    const fechaUltimoArqueo = ultimoArqueo[0] ? ultimoArqueo[0].fecha : '2025-11-18';
    
    const [movimientos] = await pool.execute(`
      SELECT tipo, SUM(monto) as total_monto
      FROM movimientos_caja 
      WHERE DATE(fecha) >= DATE(?)
      GROUP BY tipo
    `, [fechaUltimoArqueo]);

    // Calcular totales
    const ingresos = movimientos.find(m => m.tipo === 'ingreso')?.total_monto || 0;
    const egresos = movimientos.find(m => m.tipo === 'egreso')?.total_monto || 0;
    const transferencias = movimientos.find(m => m.tipo === 'transferencia')?.total_monto || 0;
    
    const montoInicial = ultimoArqueo[0] ? ultimoArqueo[0].monto_final : 0;
    const montoActual = montoInicial + ingresos - egresos - transferencias;

    res.json({
      monto_inicial: montoInicial,
      monto_actual: montoActual,
      ingresos: ingresos,
      egresos: egresos,
      transferencias: transferencias,
      ultimo_arqueo: ultimoArqueo[0] || null
    });
  } catch (error) {
    console.error('Error obteniendo resumen de caja:', error);
    res.status(500).json({ error: 'Error obteniendo resumen de caja' });
  }
});

// POST /api/caja/movimientos - Agregar movimiento de caja
router.post('/movimientos', async (req, res) => {
  try {
    const { tipo, monto, descripcion, empleado_id, venta_id } = req.body;
    
    console.log('📥 Recibiendo movimiento de caja:', { tipo, monto, descripcion, empleado_id, venta_id });
    
    if (!tipo || !monto || !empleado_id) {
      return res.status(400).json({ error: 'Tipo, monto y empleado son obligatorios' });
    }
    
    if (!['INGRESO', 'EGRESO', 'ingreso', 'egreso'].includes(tipo)) {
      console.log('❌ Tipo rechazado:', tipo, 'Tipos válidos:', ['INGRESO', 'EGRESO', 'ingreso', 'egreso']);
      return res.status(400).json({ error: 'Tipo debe ser: INGRESO o EGRESO (mayúsculas o minúsculas)' });
    }
    
    // Obtener el último arqueo para este empleado o crear uno nuevo
    const [arqueos] = await pool.execute(`
      SELECT id_arqueo 
      FROM arqueos_caja 
      WHERE id_empleado = ? AND DATE(fecha) = CURDATE() 
      ORDER BY fecha DESC, hora DESC 
      LIMIT 1
    `, [empleado_id]);
    
    let id_arqueo;
    
    if (arqueos.length === 0) {
      // Crear nuevo arqueo para hoy
      console.log('📝 Creando nuevo arqueo para empleado:', empleado_id);
      const [nuevoArqueo] = await pool.execute(`
        INSERT INTO arqueos_caja (id_empleado, fecha, hora, monto_inicial, monto_final, id_movimiento) 
        VALUES (?, CURDATE(), CURTIME(), 0, 0, 0)
      `, [empleado_id]);
      id_arqueo = nuevoArqueo.insertId;
    } else {
      id_arqueo = arqueos[0].id_arqueo;
      console.log('📋 Usando arqueo existente:', id_arqueo);
    }
    
    // Insertar el movimiento usando la estructura existente
    const tipoUpper = tipo.toUpperCase();
    const [result] = await pool.execute(`
      INSERT INTO movimientos_caja (id_arqueo, tipo, monto, fecha, hora) 
      VALUES (?, ?, ?, CURDATE(), CURTIME())
    `, [id_arqueo, tipoUpper, monto]);
    
    console.log('✅ Movimiento de caja creado con ID:', result.insertId);
    
    // Obtener el movimiento creado con datos del empleado
    const [movimiento] = await pool.execute(`
      SELECT 
        mc.*,
        ac.id_empleado,
        e.nombre as empleado_nombre, 
        e.apellido as empleado_apellido
      FROM movimientos_caja mc
      JOIN arqueos_caja ac ON mc.id_arqueo = ac.id_arqueo
      LEFT JOIN empleados e ON ac.id_empleado = e.id_empleado
      WHERE mc.id_movimiento = ?
    `, [result.insertId]);
    
    res.status(201).json({
      ...movimiento[0],
      descripcion: descripcion || `Venta ${venta_id ? `#${venta_id}` : 'mostrador'}`
    });
    
  } catch (error) {
    console.error('Error agregando movimiento de caja:', error);
    res.status(500).json({ error: 'Error agregando movimiento de caja' });
  }
});

// GET /api/caja/estado - Obtener estado actual de caja
router.get('/estado', async (req, res) => {
  try {
    const { fecha } = req.query;
    
    let dateFilter = 'DATE(mc.fecha) = CURDATE()';
    const params = [];
    
    if (fecha) {
      dateFilter = 'DATE(mc.fecha) = ?';
      params.push(fecha);
    }
    
    // Obtener movimientos del día
    const [movimientos] = await pool.execute(`
      SELECT 
        SUM(CASE WHEN tipo = 'ingreso' THEN monto ELSE 0 END) as total_ingresos,
        SUM(CASE WHEN tipo = 'egreso' THEN monto ELSE 0 END) as total_egresos,
        SUM(CASE WHEN tipo = 'transferencia' THEN monto ELSE 0 END) as total_transferencias
      FROM movimientos_caja mc
      WHERE ${dateFilter}
    `, params);
    
    // Obtener monto inicial del último arqueo o usar valor por defecto
    const [ultimoArqueo] = await pool.execute(`
      SELECT monto_final as monto_inicial
      FROM argueos_caja 
      WHERE DATE(fecha) < ${fecha ? '?' : 'CURDATE()'}
      ORDER BY fecha DESC 
      LIMIT 1
    `, fecha ? [fecha] : []);
    
    const montoInicial = ultimoArqueo.length > 0 ? ultimoArqueo[0].monto_inicial : 1000; // valor por defecto
    const totalIngresos = movimientos[0].total_ingresos || 0;
    const totalEgresos = movimientos[0].total_egresos || 0;
    const totalTransferencias = movimientos[0].total_transferencias || 0;
    
    const montoActual = montoInicial + totalIngresos - totalEgresos - totalTransferencias;
    
    res.json({
      monto_inicial: montoInicial,
      total_ingresos: totalIngresos,
      total_egresos: totalEgresos,
      total_transferencias: totalTransferencias,
      monto_actual: montoActual
    });
    
  } catch (error) {
    console.error('Error obteniendo estado de caja:', error);
    res.status(500).json({ error: 'Error obteniendo estado de caja' });
  }
});

// POST /api/caja/arqueo - Iniciar arqueo de caja
router.post('/arqueo', async (req, res) => {
  try {
    const { empleado_id } = req.body;
    
    if (!empleado_id) {
      return res.status(400).json({ error: 'ID de empleado es obligatorio' });
    }
    
    // Obtener estado actual de caja
    const estadoCaja = await pool.execute(`
      SELECT 
        SUM(CASE WHEN tipo = 'ingreso' THEN monto ELSE 0 END) as total_ingresos,
        SUM(CASE WHEN tipo = 'egreso' THEN monto ELSE 0 END) as total_egresos,
        SUM(CASE WHEN tipo = 'transferencia' THEN monto ELSE 0 END) as total_transferencias
      FROM movimientos_caja mc
      WHERE DATE(mc.fecha) = CURDATE()
    `);
    
    // Obtener monto inicial
    const [ultimoArqueo] = await pool.execute(`
      SELECT monto_final as monto_inicial
      FROM argueos_caja 
      WHERE DATE(fecha) < CURDATE()
      ORDER BY fecha DESC 
      LIMIT 1
    `);
    
    const montoInicial = ultimoArqueo.length > 0 ? ultimoArqueo[0].monto_inicial : 1000;
    const ingresos = estadoCaja[0][0].total_ingresos || 0;
    const egresos = estadoCaja[0][0].total_egresos || 0;
    const transferencias = estadoCaja[0][0].total_transferencias || 0;
    const montoCalculado = montoInicial + ingresos - egresos - transferencias;
    
    // Crear registro de arqueo
    const [result] = await pool.execute(
      `INSERT INTO argueos_caja (fecha, empleado_id, monto_inicial, monto_final, ingresos, egresos, diferencia) 
       VALUES (NOW(), ?, ?, ?, ?, ?, ?)`,
      [empleado_id, montoInicial, montoCalculado, ingresos, egresos, 0] // diferencia se calculará al finalizar
    );
    
    // Obtener el arqueo creado
    const [arqueo] = await pool.execute(`
      SELECT ac.*, e.nombre as empleado_nombre, e.apellido as empleado_apellido
      FROM argueos_caja ac
      LEFT JOIN empleados e ON ac.empleado_id = e.id
      WHERE ac.id = ?
    `, [result.insertId]);
    
    res.status(201).json(arqueo[0]);
    
  } catch (error) {
    console.error('Error iniciando arqueo:', error);
    res.status(500).json({ error: 'Error iniciando arqueo' });
  }
});

// PATCH /api/caja/arqueo/:id - Finalizar arqueo
router.patch('/arqueo/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { monto_final } = req.body;
    
    if (monto_final === undefined) {
      return res.status(400).json({ error: 'Monto final es obligatorio' });
    }
    
    // Obtener el arqueo actual
    const [arqueoActual] = await pool.execute(
      'SELECT * FROM argueos_caja WHERE id = ?',
      [id]
    );
    
    if (arqueoActual.length === 0) {
      return res.status(404).json({ error: 'Arqueo no encontrado' });
    }
    
    const montoCalculado = arqueoActual[0].monto_inicial + arqueoActual[0].ingresos - arqueoActual[0].egresos;
    const diferencia = monto_final - montoCalculado;
    
    // Actualizar el arqueo
    await pool.execute(
      'UPDATE argueos_caja SET monto_final = ?, diferencia = ? WHERE id = ?',
      [monto_final, diferencia, id]
    );
    
    // Obtener el arqueo actualizado
    const [arqueoFinal] = await pool.execute(`
      SELECT ac.*, e.nombre as empleado_nombre, e.apellido as empleado_apellido
      FROM argueos_caja ac
      LEFT JOIN empleados e ON ac.empleado_id = e.id
      WHERE ac.id = ?
    `, [id]);
    
    res.json(arqueoFinal[0]);
    
  } catch (error) {
    console.error('Error finalizando arqueo:', error);
    res.status(500).json({ error: 'Error finalizando arqueo' });
  }
});

// GET /api/caja/arqueos - Obtener arqueos
router.get('/arqueos', async (req, res) => {
  try {
    const { fecha } = req.query;
    
    let query = `
      SELECT ac.*, e.nombre as empleado_nombre, e.apellido as empleado_apellido
      FROM argueos_caja ac
      LEFT JOIN empleados e ON ac.empleado_id = e.id
    `;
    
    const params = [];
    
    if (fecha) {
      query += ' WHERE DATE(ac.fecha) = ?';
      params.push(fecha);
    }
    
    query += ' ORDER BY ac.fecha DESC';
    
    const [rows] = await pool.execute(query, params);
    res.json(rows);
    
  } catch (error) {
    console.error('Error obteniendo arqueos:', error);
    res.status(500).json({ error: 'Error obteniendo arqueos' });
  }
});

// GET /api/caja/arqueo/ultimo - Obtener último arqueo
router.get('/arqueo/ultimo', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT ac.*, e.nombre as empleado_nombre, e.apellido as empleado_apellido
      FROM argueos_caja ac
      LEFT JOIN empleados e ON ac.empleado_id = e.id
      ORDER BY ac.fecha DESC
      LIMIT 1
    `);
    
    if (rows.length === 0) {
      return res.json(null);
    }
    
    res.json(rows[0]);
    
  } catch (error) {
    console.error('Error obteniendo último arqueo:', error);
    res.status(500).json({ error: 'Error obteniendo último arqueo' });
  }
});

module.exports = router;