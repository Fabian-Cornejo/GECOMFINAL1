require('dotenv').config();
const { pool } = require('./database');

async function verifyVentasTable() {
  try {
    console.log('🔍 Verificando estructura de tabla ventas...');
    
    // Verificar estructura de ventas
    console.log('\n📊 Estructura de ventas:');
    const [ventasStructure] = await pool.execute('DESCRIBE ventas');
    console.table(ventasStructure);
    
    // Ver algunos registros de ventas
    console.log('\n📋 Últimas ventas:');
    const [ventas] = await pool.execute('SELECT * FROM ventas ORDER BY fecha DESC LIMIT 5');
    if (ventas.length > 0) {
      console.table(ventas);
    } else {
      console.log('No hay ventas registradas');
    }
    
  } catch (error) {
    console.error('❌ Error verificando tabla ventas:', error);
  } finally {
    await pool.end();
  }
}

verifyVentasTable();