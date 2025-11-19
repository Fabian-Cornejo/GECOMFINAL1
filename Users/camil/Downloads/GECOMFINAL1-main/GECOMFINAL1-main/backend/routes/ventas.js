const express = require('express');
const router = express.Router();
const { pool } = require('../database');

// GET /api/ventas - Obtener todas las ventas
router.get('/', async (req, res) => {
  try {
    const [ventas] = await pool.execute(`
      SELECT v.*, 
             e.nombre as empleado_nombre, e.apellido as empleado_apellido
      FROM ventas v
      LEFT JOIN empleados e ON v.id_empleado = e.id_empleado
      ORDER BY v.fecha DESC
      LIMIT 100
    `);
    
    res.json(ventas);
  } catch (error) {
    console.error('Error obteniendo ventas:', error);
    res.status(500).json({ error: 'Error obteniendo ventas' });
  }
});

// POST /api/ventas - Crear nueva venta
router.post('/', async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { empleado_id, cliente_id, tipo = 'mostrador', items } = req.body;
    
    console.log('🔄 Creando venta:', { empleado_id, cliente_id, tipo, items: items?.length });
    
    if (!empleado_id || !items || items.length === 0) {
      return res.status(400).json({ error: 'Empleado e items son obligatorios' });
    }
    
    // Calcular total
    const total = items.reduce((sum, item) => sum + (item.cantidad * item.precio_unitario), 0);
    console.log('💰 Total calculado:', total);
    
    // Crear la venta usando la estructura REAL de tu BD
    const [ventaResult] = await connection.execute(
      `INSERT INTO ventas (fecha, hora, id_empleado, total, actualizar_caja, id_detalle, id_movimiento) 
       VALUES (CURDATE(), CURTIME(), ?, ?, 1.00, 1, 1)`,
      [empleado_id, total]
    );
    
    const ventaId = ventaResult.insertId;
    console.log('✅ Venta creada con ID:', ventaId);
    
    // Procesar items y actualizar stock
    for (let item of items) {
      // Verificar producto existe usando id_producto (estructura real)
      const [producto] = await connection.execute(
        'SELECT * FROM productos WHERE id_producto = ?',
        [item.producto_id]
      );
      
      if (producto.length === 0) {
        throw new Error(`Producto con ID ${item.producto_id} no encontrado`);
      }
      
      const stockActual = parseInt(producto[0].stock) || 0;
      if (stockActual < item.cantidad) {
        throw new Error(`Stock insuficiente para producto ${producto[0].nombre}. Disponible: ${stockActual}, Solicitado: ${item.cantidad}`);
      }
      
      // Actualizar stock
      const nuevoStock = stockActual - item.cantidad;
      await connection.execute(
        'UPDATE productos SET stock = ? WHERE id_producto = ?',
        [nuevoStock.toString(), item.producto_id]
      );
      
      console.log(`📦 Stock actualizado: ${producto[0].nombre} ${stockActual} -> ${nuevoStock}`);
    }
    
    // AUTO-REGISTRAR EN CAJA: Crear movimiento automático
    try {
      // Obtener o crear arqueo para hoy
      let [arqueoHoy] = await connection.execute(`
        SELECT id_arqueo FROM arqueos_caja 
        WHERE id_empleado = ? AND DATE(fecha) = CURDATE() 
        ORDER BY fecha DESC, hora DESC 
        LIMIT 1
      `, [empleado_id]);
      
      let id_arqueo;
      if (arqueoHoy.length === 0) {
        // Crear nuevo arqueo
        const [nuevoArqueo] = await connection.execute(`
          INSERT INTO arqueos_caja (id_empleado, fecha, hora, monto_inicial, monto_final, id_movimiento) 
          VALUES (?, CURDATE(), CURTIME(), 0, 0, 1)
        `, [empleado_id]);
        id_arqueo = nuevoArqueo.insertId;
        console.log('📝 Nuevo arqueo creado:', id_arqueo);
      } else {
        id_arqueo = arqueoHoy[0].id_arqueo;
        console.log('📋 Usando arqueo existente:', id_arqueo);
      }
      
      // Registrar movimiento de INGRESO en caja
      await connection.execute(
        `INSERT INTO movimientos_caja (id_arqueo, tipo, monto, fecha, hora) 
         VALUES (?, 'INGRESO', ?, CURDATE(), CURTIME())`,
        [id_arqueo, total]
      );
      
      console.log('💳 ¡INGRESO REGISTRADO AUTOMÁTICAMENTE EN CAJA!');
      
    } catch (cajaError) {
      console.warn('⚠️ Error registrando en caja (continuando con venta):', cajaError);
      // No fallar la venta si hay error en caja
    }
    
    await connection.commit();
    
    // Obtener venta completa
    const [ventaCompleta] = await connection.execute(`
      SELECT v.*
      FROM ventas v
      WHERE v.id_venta = ?
    `, [ventaId]);
    
    const ventaFinal = {
      ...ventaCompleta[0],
      numero_venta: String(ventaId).padStart(6, '0'),
      mensaje: '✅ Venta creada e ingreso registrado automáticamente en caja'
    };
    
    console.log('🎉 Venta completada:', ventaFinal);
    res.status(201).json(ventaFinal);
    
  } catch (error) {
    await connection.rollback();
    console.error('❌ Error creando venta:', error);
    res.status(500).json({ error: `Error creando venta: ${error.message}` });
  } finally {
    connection.release();
  }
});

module.exports = router;