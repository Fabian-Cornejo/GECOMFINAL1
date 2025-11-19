require('dotenv').config();
const { pool } = require('./database');

async function checkAllTables() {
  try {
    console.log('🔍 Verificando TODAS las estructuras de tablas...');
    
    // Productos
    console.log('\n📦 Estructura de productos:');
    const [productosStruct] = await pool.execute('DESCRIBE productos');
    console.table(productosStruct);
    
    // Clientes
    console.log('\n👥 Estructura de clientes:');
    const [clientesStruct] = await pool.execute('DESCRIBE clientes');
    console.table(clientesStruct);
    
    // Ventas
    console.log('\n💰 Estructura de ventas:');
    const [ventasStruct] = await pool.execute('DESCRIBE ventas');
    console.table(ventasStruct);
    
    // Empleados
    console.log('\n👤 Estructura de empleados:');
    const [empleadosStruct] = await pool.execute('DESCRIBE empleados');
    console.table(empleadosStruct);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await pool.end();
  }
}

checkAllTables();