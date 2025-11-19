const express = require('express');
const router = express.Router();
const { pool } = require('../database');

// Obtener insumos con stock bajo (debe estar ANTES de la ruta /:id)
router.get('/stock-bajo', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM insumos WHERE cantidad <= minimo_stock ORDER BY cantidad ASC'
    );
    
    const insumos = rows.map(row => ({
      id: row.id_insumo,
      nombre: row.nombre,
      descripcion: row.descripcion,
      cantidad: row.cantidad,
      minimo_stock: row.minimo_stock
    }));
    
    res.json(insumos);
  } catch (error) {
    console.error('Error al obtener insumos con stock bajo:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Obtener todos los insumos
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM insumos ORDER BY nombre');
    
    // Mapear los nombres de campos de la DB a los esperados por el frontend
    const insumos = rows.map(row => ({
      id: row.id_insumo,
      nombre: row.nombre,
      descripcion: row.descripcion,
      cantidad: row.cantidad,
      minimo_stock: row.minimo_stock
    }));
    
    res.json(insumos);
  } catch (error) {
    console.error('Error al obtener insumos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Obtener un insumo por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(
      'SELECT * FROM insumos WHERE id_insumo = ?',
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Insumo no encontrado' });
    }
    
    const insumo = {
      id: rows[0].id_insumo,
      nombre: rows[0].nombre,
      descripcion: rows[0].descripcion,
      cantidad: rows[0].cantidad,
      minimo_stock: rows[0].minimo_stock
    };
    
    res.json(insumo);
  } catch (error) {
    console.error('Error al obtener insumo:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;