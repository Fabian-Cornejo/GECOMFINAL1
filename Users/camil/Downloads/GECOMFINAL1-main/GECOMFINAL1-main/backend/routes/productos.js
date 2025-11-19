const express = require('express');
const router = express.Router();
const { pool } = require('../database');

// GET /api/productos - Obtener todos los productos
router.get('/', async (req, res) => {
  try {
    console.log('🔍 Consultando productos...');
    
    // Verificar conexión a base de datos
    console.log('📋 Pool status:', pool.config);
    
    const [rows] = await pool.execute(
      `SELECT 
         id_producto as id,
         codigo,
         nombre,
         descripción as descripcion,
         precio,
         stock,
         talle,
         color
       FROM productos 
       ORDER BY nombre`
    );
    
    console.log('✅ Productos encontrados:', rows.length);
    if (rows.length > 0) {
      console.log('📦 Primer producto:', rows[0]);
    } else {
      console.log('🚨 No se encontraron productos en la tabla');
    }
    
    res.json(rows);
  } catch (error) {
    console.error('❌ Error obteniendo productos:');
    console.error('- Message:', error.message);
    console.error('- Code:', error.code);
    console.error('- SQL:', error.sql);
    console.error('- Full error:', error);
    res.status(500).json({ 
      error: 'Error obteniendo productos', 
      details: error.message,
      code: error.code 
    });
  }
});

// GET /api/productos/search - Buscar productos
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.json([]);
    }
    
    const searchTerm = `%${q}%`;
    const [rows] = await pool.execute(
      `SELECT * FROM productos 
       WHERE (codigo LIKE ? OR nombre LIKE ? OR descripcion LIKE ?) 
       AND activo = 1 
       ORDER BY nombre 
       LIMIT 20`,
      [searchTerm, searchTerm, searchTerm]
    );
    
    res.json(rows);
  } catch (error) {
    console.error('Error buscando productos:', error);
    res.status(500).json({ error: 'Error buscando productos' });
  }
});

// GET /api/productos/:id - Obtener producto por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute('SELECT * FROM productos WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error obteniendo producto:', error);
    res.status(500).json({ error: 'Error obteniendo producto' });
  }
});

// GET /api/productos/codigo/:codigo - Obtener producto por código
router.get('/codigo/:codigo', async (req, res) => {
  try {
    const { codigo } = req.params;
    const [rows] = await pool.execute('SELECT * FROM productos WHERE codigo = ?', [codigo]);
    
    if (rows.length === 0) {
      return res.json(null);
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error obteniendo producto por código:', error);
    res.status(500).json({ error: 'Error obteniendo producto' });
  }
});

// GET /api/productos/bajo-stock - Obtener productos con bajo stock
router.get('/bajo-stock', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT * FROM productos 
       WHERE stock <= stock_minimo 
       AND activo = 1 
       ORDER BY (stock - stock_minimo), nombre`
    );
    
    res.json(rows);
  } catch (error) {
    console.error('Error obteniendo productos con bajo stock:', error);
    res.status(500).json({ error: 'Error obteniendo productos con bajo stock' });
  }
});

// GET /api/productos/categoria/:categoria - Obtener productos por categoría
router.get('/categoria/:categoria', async (req, res) => {
  try {
    const { categoria } = req.params;
    const [rows] = await pool.execute(
      'SELECT * FROM productos WHERE categoria = ? AND activo = 1 ORDER BY nombre',
      [categoria]
    );
    
    res.json(rows);
  } catch (error) {
    console.error('Error obteniendo productos por categoría:', error);
    res.status(500).json({ error: 'Error obteniendo productos' });
  }
});

// POST /api/productos - Crear nuevo producto
router.post('/', async (req, res) => {
  try {
    const { codigo, nombre, descripcion, precio, stock, categoria, proveedor, stock_minimo } = req.body;
    
    if (!codigo || !nombre || precio === undefined || stock === undefined) {
      return res.status(400).json({ error: 'Código, nombre, precio y stock son obligatorios' });
    }
    
    // Verificar si el código ya existe
    const [existing] = await pool.execute('SELECT id FROM productos WHERE codigo = ?', [codigo]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Ya existe un producto con este código' });
    }
    
    const [result] = await pool.execute(
      `INSERT INTO productos (codigo, nombre, descripcion, precio, stock, categoria, proveedor, stock_minimo, activo) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [codigo, nombre, descripcion, precio, stock, categoria, proveedor, stock_minimo || 5]
    );
    
    // Obtener el producto creado
    const [newProduct] = await pool.execute('SELECT * FROM productos WHERE id = ?', [result.insertId]);
    res.status(201).json(newProduct[0]);
    
  } catch (error) {
    console.error('Error creando producto:', error);
    res.status(500).json({ error: 'Error creando producto' });
  }
});

// PUT /api/productos/:id - Actualizar producto
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { codigo, nombre, descripcion, precio, stock, categoria, proveedor, stock_minimo } = req.body;
    
    if (!codigo || !nombre || precio === undefined || stock === undefined) {
      return res.status(400).json({ error: 'Código, nombre, precio y stock son obligatorios' });
    }
    
    // Verificar si el producto existe
    const [existing] = await pool.execute('SELECT id FROM productos WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    await pool.execute(
      `UPDATE productos 
       SET codigo = ?, nombre = ?, descripcion = ?, precio = ?, stock = ?, categoria = ?, proveedor = ?, stock_minimo = ?
       WHERE id = ?`,
      [codigo, nombre, descripcion, precio, stock, categoria, proveedor, stock_minimo || 5, id]
    );
    
    // Obtener el producto actualizado
    const [updated] = await pool.execute('SELECT * FROM productos WHERE id = ?', [id]);
    res.json(updated[0]);
    
  } catch (error) {
    console.error('Error actualizando producto:', error);
    res.status(500).json({ error: 'Error actualizando producto' });
  }
});

// PATCH /api/productos/:id/stock - Actualizar solo el stock
router.patch('/:id/stock', async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;
    
    if (stock === undefined || stock < 0) {
      return res.status(400).json({ error: 'Stock debe ser un número mayor o igual a 0' });
    }
    
    // Verificar si el producto existe
    const [existing] = await pool.execute('SELECT id FROM productos WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    await pool.execute('UPDATE productos SET stock = ? WHERE id = ?', [stock, id]);
    
    // Obtener el producto actualizado
    const [updated] = await pool.execute('SELECT * FROM productos WHERE id = ?', [id]);
    res.json(updated[0]);
    
  } catch (error) {
    console.error('Error actualizando stock:', error);
    res.status(500).json({ error: 'Error actualizando stock' });
  }
});

// DELETE /api/productos/:id - Eliminar producto (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [existing] = await pool.execute('SELECT id FROM productos WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    await pool.execute('UPDATE productos SET activo = 0 WHERE id = ?', [id]);
    res.json({ message: 'Producto eliminado correctamente' });
    
  } catch (error) {
    console.error('Error eliminando producto:', error);
    res.status(500).json({ error: 'Error eliminando producto' });
  }
});

// POST /api/productos/test-stock - Endpoint temporal para testing de alertas
router.post('/test-stock', async (req, res) => {
  try {
    console.log('🧪 Configurando stocks de prueba para alertas...');
    
    // Configurar algunos productos con stock bajo para testing
    await pool.execute('UPDATE productos SET stock = 3 WHERE id_producto = 4'); // Crítico
    await pool.execute('UPDATE productos SET stock = 1 WHERE id_producto = 5'); // Crítico
    await pool.execute('UPDATE productos SET stock = 8 WHERE id_producto = 6'); // Bajo
    await pool.execute('UPDATE productos SET stock = 7 WHERE id_producto = 7'); // Bajo
    
    console.log('✅ Stocks de prueba configurados');
    res.json({ message: 'Stocks de prueba configurados para alertas' });
  } catch (error) {
    console.error('❌ Error configurando stocks de prueba:', error);
    res.status(500).json({ error: 'Error configurando stocks de prueba' });
  }
});

module.exports = router;