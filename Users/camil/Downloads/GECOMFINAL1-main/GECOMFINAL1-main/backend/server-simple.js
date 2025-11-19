const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware básico
app.use(cors());
app.use(express.json());

// Logging de requests
app.use((req, res, next) => {
  console.log(`📡 ${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Test de salud básico
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// Test de productos básico
app.get('/api/productos', (req, res) => {
  res.json([
    {
      id: 1,
      codigo: 'PROD001',
      nombre: 'Producto Test 1',
      descripcion: 'Descripción test',
      precio: 100.00,
      stock: 10,
      talle: 'M',
      color: 'Azul'
    },
    {
      id: 2,
      codigo: 'PROD002',
      nombre: 'Producto Test 2',
      descripcion: 'Descripción test 2',
      precio: 150.00,
      stock: 5,
      talle: 'L',
      color: 'Rojo'
    }
  ]);
});

// Test de empleados básico
app.get('/api/empleados', (req, res) => {
  res.json([
    {
      id_empleado: 1,
      nombre: 'Juan',
      apellido: 'Pérez',
      DNI: '12345678',
      correo: 'juan@test.com',
      sucursal: 'Principal',
      login_usuario: 'jperez',
      direccion: 'Test 123'
    }
  ]);
});

// Manejador de errores
app.use((err, req, res, next) => {
  console.error('❌ Error en servidor:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log('🚀 Servidor de prueba iniciado en http://localhost:3001');
  console.log('📊 API disponible en http://localhost:3001/api');
});

// Manejador de errores no capturados
process.on('uncaughtException', (err) => {
  console.error('💥 Error no capturado:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('🚨 Promesa rechazada no manejada:', reason);
  process.exit(1);
});