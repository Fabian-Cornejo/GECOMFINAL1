const express = require('express');
const router = express.Router();
const { pool } = require('../database');

// GET /api/empleados - Obtener todos los empleados
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT 
        id_empleado,
        nombre,
        apellido,
        DNI,
        correo,
        direccion,
        sucursal,
        rol,
        login_usuario
      FROM empleados 
      ORDER BY nombre, apellido
    `;
    
    const [rows] = await pool.execute(query);
    
    // Devolver directamente el array como espera el frontend
    res.json(rows);
  } catch (error) {
    console.error('Error al obtener empleados:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener empleados',
      error: error.message
    });
  }
});

// GET /api/empleados/:id - Obtener un empleado específico
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT 
        id_empleado,
        nombre,
        apellido,
        DNI,
        correo,
        direccion,
        sucursal,
        rol,
        login_usuario
      FROM empleados 
      WHERE id_empleado = ?
    `;
    
    const [rows] = await pool.execute(query, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Empleado no encontrado'
      });
    }
    
    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error al obtener empleado:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener empleado',
      error: error.message
    });
  }
});

// GET /api/empleados/sucursal/:sucursal - Obtener empleados por sucursal
router.get('/sucursal/:sucursal', async (req, res) => {
  try {
    const { sucursal } = req.params;
    const query = `
      SELECT 
        id_empleado,
        nombre,
        apellido,
        DNI,
        correo,
        direccion,
        sucursal,
        rol,
        login_usuario
      FROM empleados 
      WHERE sucursal LIKE ?
      ORDER BY nombre, apellido
    `;
    
    const [rows] = await pool.execute(query, [`%${sucursal}%`]);
    res.json({
      success: true,
      data: rows,
      total: rows.length
    });
  } catch (error) {
    console.error('Error al obtener empleados por sucursal:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener empleados por sucursal',
      error: error.message
    });
  }
});

module.exports = router;