const axios = require('axios');

async function testCajaEndpoint() {
  try {
    console.log('🧪 Probando endpoint de caja...');
    
    const testData = {
      tipo: 'INGRESO',
      monto: 250.75,
      descripcion: 'Venta de prueba',
      empleado_id: 1,
      venta_id: null
    };
    
    console.log('📤 Enviando:', testData);
    
    const response = await axios.post('http://localhost:3001/api/caja/movimientos', testData);
    
    console.log('✅ Respuesta exitosa:', response.data);
    console.log('📊 Status:', response.status);
    
  } catch (error) {
    console.error('❌ Error completo:', error);
    if (error.response) {
      console.error('📊 Status:', error.response.status);
      console.error('📄 Data:', error.response.data);
      console.error('📋 Headers:', error.response.headers);
    } else if (error.request) {
      console.error('📤 Request hecho pero sin respuesta:', error.request);
    } else {
      console.error('⚙️ Error configurando request:', error.message);
    }
  }
}

testCajaEndpoint();