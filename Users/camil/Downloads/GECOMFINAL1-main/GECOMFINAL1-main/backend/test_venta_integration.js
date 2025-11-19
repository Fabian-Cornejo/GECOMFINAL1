const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testVentaIntegration() {
  try {
    console.log('🧪 Testing Venta Integration - Registro automático en caja');
    
    // 1. Ver estado inicial de caja
    console.log('\n1️⃣ Estado inicial de caja:');
    try {
      const resumenInicial = await axios.get(`${API_BASE}/caja/resumen`);
      console.log('💰 Resumen inicial:', resumenInicial.data);
    } catch (e) {
      console.log('⚠️ No se pudo obtener resumen inicial:', e.message);
    }
    
    // 2. Ver movimientos actuales
    console.log('\n2️⃣ Movimientos actuales:');
    try {
      const movimientosIniciales = await axios.get(`${API_BASE}/caja/movimientos`);
      console.log(`📋 Movimientos hoy: ${movimientosIniciales.data.length}`);
      if (movimientosIniciales.data.length > 0) {
        console.table(movimientosIniciales.data.map(m => ({
          id: m.id_movimiento,
          tipo: m.tipo,
          monto: m.monto,
          empleado: `${m.empleado_nombre || 'N/A'} ${m.empleado_apellido || ''}`,
          fecha: m.fecha,
          hora: m.hora
        })));
      }
    } catch (e) {
      console.log('⚠️ No se pudieron obtener movimientos:', e.message);
    }
    
    // 3. Crear una venta de prueba
    console.log('\n3️⃣ Creando venta de prueba...');
    const ventaData = {
      empleado_id: 1,
      tipo: 'mostrador',
      items: [
        { producto_id: 4, cantidad: 1, precio_unitario: 12.00 }, // Bufanda
        { producto_id: 7, cantidad: 1, precio_unitario: 45.99 }  // Otro producto
      ]
    };
    
    console.log('📤 Datos de venta:', ventaData);
    console.log('💰 Total esperado: $', ventaData.items.reduce((sum, item) => sum + (item.cantidad * item.precio_unitario), 0));
    
    const ventaResponse = await axios.post(`${API_BASE}/ventas`, ventaData);
    console.log('✅ Venta creada exitosamente!');
    console.log('🧾 ID Venta:', ventaResponse.data.id_venta);
    
    // 4. Verificar que se registró en caja
    console.log('\n4️⃣ Verificando registro en caja...');
    await new Promise(resolve => setTimeout(resolve, 1000)); // Esperar un segundo
    
    const movimientosDespues = await axios.get(`${API_BASE}/caja/movimientos`);
    console.log(`📋 Movimientos después: ${movimientosDespues.data.length}`);
    
    // Buscar el movimiento recién creado
    const nuevoMovimiento = movimientosDespues.data.find(m => 
      m.tipo === 'INGRESO' && parseFloat(m.monto) === 57.99
    );
    
    if (nuevoMovimiento) {
      console.log('🎉 ¡ÉXITO! Movimiento de caja registrado automáticamente:');
      console.table({
        ID: nuevoMovimiento.id_movimiento,
        Tipo: nuevoMovimiento.tipo,
        Monto: `$${nuevoMovimiento.monto}`,
        Empleado: `${nuevoMovimiento.empleado_nombre || 'N/A'} ${nuevoMovimiento.empleado_apellido || ''}`,
        Fecha: nuevoMovimiento.fecha,
        Hora: nuevoMovimiento.hora
      });
    } else {
      console.log('❌ No se encontró el movimiento de caja correspondiente');
      console.log('Movimientos actuales:');
      console.table(movimientosDespues.data.map(m => ({
        id: m.id_movimiento,
        tipo: m.tipo,
        monto: m.monto,
        empleado: `${m.empleado_nombre || 'N/A'} ${m.empleado_apellido || ''}`,
        fecha: m.fecha,
        hora: m.hora
      })));
    }
    
    // 5. Ver resumen final
    console.log('\n5️⃣ Resumen final de caja:');
    try {
      const resumenFinal = await axios.get(`${API_BASE}/caja/resumen`);
      console.log('💰 Resumen final:', resumenFinal.data);
    } catch (e) {
      console.log('⚠️ No se pudo obtener resumen final:', e.message);
    }
    
    console.log('\n✅ Test completado!');
    
  } catch (error) {
    console.error('❌ Error en test:', error.response?.data || error.message);
  }
}

testVentaIntegration();