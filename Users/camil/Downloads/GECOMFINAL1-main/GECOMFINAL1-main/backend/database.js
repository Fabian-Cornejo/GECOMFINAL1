const mysql = require('mysql2');
require('dotenv').config();

// Configuración de conexión a MySQL
const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'frida indumentaria'
};

console.log('🔧 Configuración DB:', {
  host: dbConfig.host,
  port: dbConfig.port,
  user: dbConfig.user,
  database: dbConfig.database,
  password: dbConfig.password ? '[HIDDEN]' : '[EMPTY]'
});

// Crear pool de conexiones para mejor rendimiento
const pool = mysql.createPool(dbConfig);

// Promisificar el pool para usar async/await
const promisePool = pool.promise();

// Función para probar la conexión
async function testConnection() {
  try {
    const [rows] = await promisePool.execute('SELECT 1 as connected');
    console.log('✅ Conexión a MySQL exitosa');
    return true;
  } catch (error) {
    console.error('❌ Error conectando a MySQL:', error.message);
    return false;
  }
}

module.exports = {
  pool: promisePool,
  testConnection
};