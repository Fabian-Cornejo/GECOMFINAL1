require('dotenv').config();
const { pool } = require('./database');

async function verifyTables() {
  try {
    console.log('🔍 Verificando estructura de tablas...');
    
    // Verificar tabla movimientos_caja
    console.log('\n📊 Estructura de movimientos_caja:');
    const [movimientosStructure] = await pool.execute('DESCRIBE movimientos_caja');
    console.table(movimientosStructure);
    
    // Ver algunos registros
    console.log('\n📋 Últimos movimientos en movimientos_caja:');
    const [movimientos] = await pool.execute('SELECT * FROM movimientos_caja ORDER BY fecha DESC, hora DESC LIMIT 5');
    if (movimientos.length > 0) {
      console.table(movimientos);
    } else {
      console.log('No hay movimientos registrados');
    }
    
    // Verificar tabla arqueos_caja si existe
    try {
      console.log('\n📊 Estructura de arqueos_caja:');
      const [arqueosStructure] = await pool.execute('DESCRIBE arqueos_caja');
      console.table(arqueosStructure);
      
      console.log('\n📋 Últimos arqueos:');
      const [arqueos] = await pool.execute('SELECT * FROM arqueos_caja ORDER BY fecha DESC LIMIT 3');
      if (arqueos.length > 0) {
        console.table(arqueos);
      } else {
        console.log('No hay arqueos registrados');
      }
    } catch (e) {
      console.log('⚠️ Tabla arqueos_caja no existe');
    }
    
    // Verificar empleados
    console.log('\n👥 Empleados disponibles:');
    const [empleados] = await pool.execute('SELECT id_empleado, nombre, apellido FROM empleados LIMIT 5');
    if (empleados.length > 0) {
      console.table(empleados);
    } else {
      console.log('No hay empleados registrados');
    }
    
  } catch (error) {
    console.error('❌ Error verificando tablas:', error);
  } finally {
    await pool.end();
  }
}

verifyTables();