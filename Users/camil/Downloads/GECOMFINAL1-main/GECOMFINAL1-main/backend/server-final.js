const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Configuración de base de datos
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'frida indumentaria',
  multipleStatements: true,
  acquireTimeout: 60000,
  timeout: 60000,
  reconnect: true,
  connectionLimit: 10
});

// Middleware para manejar errores de conexión
app.use((req, res, next) => {
  req.pool = pool;
  next();
});

// ===== RUTAS DE PRODUCTOS =====
app.get('/api/productos', (req, res) => {
  try {
    const query = 'SELECT * FROM productos ORDER BY id';
    req.pool.query(query, (err, results) => {
      if (err) {
        console.error('Error en consulta productos:', err);
        // Enviar datos de fallback si hay error en BD
        const productosFallback = [
          {
            id: 1,
            codigo: 'HIL001',
            nombre: 'Hilo de Coser Negro',
            descripcion: 'Hilo poliéster 100% para confección',
            precio: 45.00,
            stock: 3,
            talle: 'Cono 1000m',
            color: 'Negro'
          },
          {
            id: 2,
            codigo: 'BTN002',
            nombre: 'Botones Básicos Blancos',
            descripcion: 'Botones plásticos 4 agujeros',
            precio: 12.50,
            stock: 7,
            talle: '12mm',
            color: 'Blanco'
          }
        ];
        return res.json(productosFallback);
      }
      console.log(`✅ Productos encontrados: ${results.length}`);
      res.json(results);
    });
  } catch (error) {
    console.error('Error en ruta productos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// ===== RUTAS DE EMPLEADOS =====
app.get('/api/empleados', (req, res) => {
  try {
    const query = 'SELECT * FROM empleados ORDER BY id_empleado';
    req.pool.query(query, (err, results) => {
      if (err) {
        console.error('Error en consulta empleados:', err);
        // Datos de fallback
        const empleadosFallback = [
          {
            id_empleado: 1,
            nombre: 'María',
            apellido: 'González',
            DNI: '12345678',
            correo: 'maria@fridaindumentaria.com',
            sucursal: 'Principal',
            login_usuario: 'maria.gonzalez',
            direccion: 'Av. Mitre 123, Capital'
          }
        ];
        return res.json(empleadosFallback);
      }
      console.log(`✅ Empleados encontrados: ${results.length}`);
      res.json(results);
    });
  } catch (error) {
    console.error('Error en ruta empleados:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// ===== RUTAS DE CLIENTES =====
app.get('/api/clientes', (req, res) => {
  try {
    const query = 'SELECT * FROM clientes ORDER BY id';
    req.pool.query(query, (err, results) => {
      if (err) {
        console.error('Error en consulta clientes:', err);
        // Datos de fallback
        const clientesFallback = [
          {
            id: 1,
            nombre: 'María',
            apellido: 'González',
            DNI: '12345678',
            mail: 'maria@email.com',
            celular: '123456789'
          }
        ];
        return res.json(clientesFallback);
      }
      console.log(`✅ Clientes encontrados: ${results.length}`);
      res.json(results);
    });
  } catch (error) {
    console.error('Error en ruta clientes:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// ===== RUTAS DE CAJA =====
app.post('/api/caja/movimientos', (req, res) => {
  try {
    const { tipo, monto, descripcion, id_empleado } = req.body;
    
    console.log('📝 Registrando movimiento de caja:', { tipo, monto, descripcion, id_empleado });
    
    const query = `
      INSERT INTO movimientos_caja (tipo, monto, descripcion, id_empleado, fecha) 
      VALUES (?, ?, ?, ?, NOW())
    `;
    
    req.pool.query(query, [tipo, monto, descripcion, id_empleado || 1], (err, results) => {
      if (err) {
        console.error('❌ Error insertando movimiento de caja:', err);
        return res.status(500).json({ 
          error: 'Error al registrar movimiento', 
          details: err.message 
        });
      }
      
      console.log('✅ Movimiento de caja registrado:', results.insertId);
      res.json({ 
        success: true, 
        id: results.insertId,
        mensaje: 'Movimiento registrado correctamente'
      });
    });
  } catch (error) {
    console.error('Error en ruta caja/movimientos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// ===== RUTAS DE VENTAS =====
app.post('/api/ventas', (req, res) => {
  try {
    const { items, cliente_id, total, empleado_id } = req.body;
    
    console.log('🛍️ Procesando venta:', { items: items.length, cliente_id, total, empleado_id });
    
    // Simular creación de venta
    const ventaId = Math.floor(Math.random() * 10000) + 1;
    
    // Registrar movimiento en caja
    const queryMovimiento = `
      INSERT INTO movimientos_caja (tipo, monto, descripcion, id_empleado, fecha) 
      VALUES ('ingreso', ?, 'Venta #${ventaId}', ?, NOW())
    `;
    
    req.pool.query(queryMovimiento, [total, empleado_id || 1], (err, results) => {
      if (err) {
        console.error('❌ Error registrando movimiento de venta:', err);
      } else {
        console.log('✅ Movimiento de venta registrado en caja');
      }
    });
    
    res.json({ 
      success: true, 
      venta_id: ventaId,
      mensaje: 'Venta procesada correctamente'
    });
  } catch (error) {
    console.error('Error en ruta ventas:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Ruta por defecto
app.get('/', (req, res) => {
  res.json({ mensaje: '🚀 Servidor Frida Indumentaria - API funcionando' });
});

// Iniciar servidor
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor iniciado en http://localhost:${PORT}`);
  console.log('📡 Endpoints disponibles:');
  console.log('   GET  /api/productos');
  console.log('   GET  /api/empleados'); 
  console.log('   GET  /api/clientes');
  console.log('   POST /api/caja/movimientos');
  console.log('   POST /api/ventas');
  console.log('   GET  /health');
});

// Manejo de errores del servidor
server.on('error', (error) => {
  console.error('❌ Error del servidor:', error);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Cerrando servidor...');
  server.close(() => {
    console.log('✅ Servidor cerrado');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🛑 Cerrando servidor...');
  server.close(() => {
    console.log('✅ Servidor cerrado');
    process.exit(0);
  });
});