const axios = require('axios');

async function testSimple() {
  try {
    console.log('🧪 Test simple de endpoints...');
    
    // Test movimientos
    console.log('\n1️⃣ Obteniendo movimientos...');
    const movimientos = await axios.get('http://localhost:3001/api/caja/movimientos');
    console.log('✅ Movimientos obtenidos:', movimientos.data.length);
    if (movimientos.data.length > 0) {
      console.log('📋 Último movimiento:', movimientos.data[0]);
    }
    
    // Test crear movimiento manual
    console.log('\n2️⃣ Creando movimiento manual...');
    const nuevoMovimiento = {
      tipo: 'ingreso',
      monto: 100.50,
      descripcion: 'Test de venta manual',
      empleado_id: 1
    };
    
    const result = await axios.post('http://localhost:3001/api/caja/movimientos', nuevoMovimiento);
    console.log('✅ Movimiento creado:', result.data);
    
    console.log('\n3️⃣ Verificando movimientos actualizados...');
    const movimientosActualizados = await axios.get('http://localhost:3001/api/caja/movimientos');
    console.log('📋 Total movimientos ahora:', movimientosActualizados.data.length);
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testSimple();