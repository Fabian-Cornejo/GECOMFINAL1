const axios = require('axios');

async function testProductosEndpoint() {
  try {
    console.log('🧪 Probando endpoint de productos...');
    console.log('📡 Conectando a: http://localhost:3001/api/productos');
    
    const response = await axios.get('http://localhost:3001/api/productos');
    
    console.log('✅ Respuesta exitosa:', response.status);
    console.log('📊 Productos encontrados:', response.data.length);
    
    if (response.data.length > 0) {
      console.log('📦 Primer producto:', response.data[0]);
    }
    
  } catch (error) {
    console.error('❌ Error completo:', error);
    if (error.response) {
      console.error('📊 Status:', error.response.status);
      console.error('📄 Data:', error.response.data);
    } else if (error.request) {
      console.error('📡 Sin respuesta del servidor');
      console.error('🔗 Request:', error.request);
    } else {
      console.error('⚙️ Error configurando request:', error.message);
    }
  }
}

testProductosEndpoint();