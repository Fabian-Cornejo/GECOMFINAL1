const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { testConnection } = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Middleware de logging
app.use((req, res, next) => {
  console.log(`🔗 ${new Date().toISOString()} - ${req.method} ${req.path}`);
  console.log(`🔗 Headers:`, req.headers);
  console.log(`🔗 Body:`, req.body);
  next();
});

// Rutas de API
app.use('/api/clientes', require('./routes/clientes'));
app.use('/api/productos', require('./routes/productos'));
app.use('/api/ventas', require('./routes/ventas'));
app.use('/api/caja', require('./routes/caja'));
app.use('/api/empleados', require('./routes/empleados'));
app.use('/api/insumos', require('./routes/insumos'));
app.use('/api/pedidos', require('./routes/pedidos'));

// Ruta de salud
app.get('/api/health', async (req, res) => {
  const dbConnected = await testConnection();
  res.json({
    status: 'ok',
    database: dbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    message: 'API GECOM Backend',
    version: '1.0.0',
    endpoints: [
      'GET /api/health - Estado del servidor',
      'GET /api/clientes - Gestión de clientes',
      'GET /api/productos - Gestión de productos',
      'GET /api/ventas - Gestión de ventas',
      'GET /api/caja - Gestión de caja',
      'GET /api/empleados - Gestión de empleados',
      'GET /api/insumos - Gestión de insumos',
      'GET /api/pedidos - Gestión de pedidos'
    ]
  });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Error interno del servidor',
    message: err.message
  });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    path: req.originalUrl
  });
});

// Iniciar servidor
async function startServer() {
  try {
    const dbConnected = await testConnection();
    if (!dbConnected) {
      console.warn('⚠️ Iniciando servidor sin conexión a BD');
    }
    
    app.listen(PORT, () => {
      console.log(`🚀 Servidor iniciado en http://localhost:${PORT}`);
      console.log(`📊 API disponible en http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    process.exit(1);
  }
}

startServer();