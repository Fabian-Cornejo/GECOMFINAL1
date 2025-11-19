import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CajaService } from '../../services/cajaService';
import { ClientesService } from '../../services/clientesService';
import { ProductosService } from '../../services/productosService';
import { Cliente, Producto } from '../../services/types';
import { VentasService } from '../../services/ventasService';
import { useAuth } from '../auth/AuthContext';

export default function VentasScreen() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Producto[]>([]);
  const [cart, setCart] = useState<Record<string, { product: Producto; qty: number }>>({});
  const [loading, setLoading] = useState(true);
  const [processingVenta, setProcessingVenta] = useState(false);
  
  // Estados para clientes
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState<Cliente | null>(null);
  const [showClienteModal, setShowClienteModal] = useState(false);
  const [clienteQuery, setClienteQuery] = useState('');
  
  // Estado para confirmación de venta
  const [showConfirmVenta, setShowConfirmVenta] = useState(false);

  useEffect(() => {
    cargarProductos();
    cargarClientes();
  }, []);

  async function cargarProductos() {
    try {
      setLoading(true);
      console.log('🔄 Cargando productos desde backend...');
      const productosData = await ProductosService.getAllProductos();
      console.log('✅ Productos cargados desde BD:', productosData.length);
      setProducts(productosData);
    } catch (error) {
      console.error('❌ Error cargando productos desde BD:', error);
      console.log('📦 Usando productos de fallback...');
      
      // Datos de fallback cuando el servidor no responde
      const productosFallback = [
        {
          id: 1,
          codigo: 'HIL001',
          nombre: 'Hilo de Coser Negro',
          descripcion: 'Hilo poliéster 100% para confección',
          precio: 45.00,
          stock: 3,
          talle: 'Cono 1000m',
          color: 'Negro'
        },
        {
          id: 2,
          codigo: 'BTN002',
          nombre: 'Botones Básicos Blancos',
          descripcion: 'Botones plásticos 4 agujeros',
          precio: 12.50,
          stock: 7,
          talle: '12mm',
          color: 'Blanco'
        },
        {
          id: 3,
          codigo: 'TEL001',
          nombre: 'Tela Algodón Lisa',
          descripcion: 'Tela 100% algodón para confección',
          precio: 89.90,
          stock: 15,
          talle: 'Metro',
          color: 'Beige'
        },
        {
          id: 4,
          codigo: 'CIE001',
          nombre: 'Cierre Metálico',
          descripcion: 'Cierre de metal para pantalones',
          precio: 25.00,
          stock: 20,
          talle: '20cm',
          color: 'Plateado'
        }
      ];
      
      setProducts(productosFallback);
      Alert.alert('Modo Offline', 'Conectando al servidor... Usando datos locales temporalmente.');
    } finally {
      setLoading(false);
    }
  }

  async function cargarClientes() {
    try {
      console.log('🔄 Cargando clientes desde backend...');
      const clientesData = await ClientesService.getAllClientes();
      console.log('✅ Clientes cargados desde BD:', clientesData.length);
      setClientes(clientesData);
    } catch (error) {
      console.error('❌ Error cargando clientes desde BD:', error);
      console.log('👥 Usando clientes de fallback...');
      
      // Datos de fallback cuando el servidor no responde
      const clientesFallback = [
        {
          id: 1,
          nombre: 'Juan',
          apellido: 'Pérez',
          dni: '12345678',
          email: 'juan@email.com',
          telefono: '123-456-789'
        },
        {
          id: 2,
          nombre: 'María',
          apellido: 'González',
          dni: '87654321',
          email: 'maria@email.com',
          telefono: '987-654-321'
        }
      ];      setClientes(clientesFallback);
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(p => `${p.codigo} ${p.nombre}`.toLowerCase().includes(q));
  }, [query, products]);

  const filteredClientes = useMemo(() => {
    const q = clienteQuery.trim().toLowerCase();
    if (!q) return clientes;
    return clientes.filter(c => 
      `${c.nombre} ${c.apellido} ${c.dni} ${c.email}`.toLowerCase().includes(q)
    );
  }, [clienteQuery, clientes]);

  function addToCart(p: Producto) {
    setCart(prev => {
      const existing = prev[p.codigo];
      const qty = existing ? existing.qty + 1 : 1;
      return { ...prev, [p.codigo]: { product: p, qty } };
    });
  }

  function setQty(codigo: string, qty: number) {
    setCart(prev => {
      if (!prev[codigo]) return prev;
      if (qty <= 0) {
        const copy = { ...prev };
        delete copy[codigo];
        return copy;
      }
      return { ...prev, [codigo]: { ...prev[codigo], qty } };
    });
  }

  function remove(codigo: string) {
    setCart(prev => {
      const copy = { ...prev };
      delete copy[codigo];
      return copy;
    });
  }

  function selectCliente(cliente: Cliente) {
    setClienteSeleccionado(cliente);
    setShowClienteModal(false);
    setClienteQuery('');
  }

  function clearCliente() {
    setClienteSeleccionado(null);
  }

  const items = Object.values(cart);
  const total = items.reduce((s, it) => s + it.product.precio * it.qty, 0);

  // Función para mostrar confirmación de venta
  function mostrarConfirmacionVenta() {
    if (items.length === 0) {
      Alert.alert('Error', 'El carrito está vacío');
      return;
    }
    setShowConfirmVenta(true);
  }

  async function procesarVenta() {
    try {
      setProcessingVenta(true);
      
      console.log('🔄 Iniciando proceso de venta...');
      console.log('🛒 Items en carrito:', items);
      console.log('💰 Total de la venta:', total);
      
      const ventaData = {
        empleado_id: 1, // ID fijo por ahora
        cliente_id: clienteSeleccionado?.id,
        tipo: 'mostrador' as const,
        items: items.map(item => ({
          producto_id: item.product.id,
          cantidad: item.qty,
          precio_unitario: item.product.precio
        }))
      };

      console.log('📤 Enviando venta a backend:', ventaData);
      const ventaCreada = await VentasService.createVenta(ventaData);
      console.log('✅ Venta creada exitosamente:', ventaCreada);
      
      // 🆕 Registrar venta en caja
      let cajaRegistrada = false;
      try {
        console.log('💳 Intentando registrar en caja...');
        await CajaService.registrarVenta(total, 1);
        cajaRegistrada = true;
        console.log('✅ Venta registrada en caja exitosamente');
      } catch (cajaError) {
        console.warn('⚠️ Error registrando venta en caja (continuando):', cajaError);
        // Continuar aunque falle el registro de caja
      }
      
      const clienteInfo = clienteSeleccionado ? 
        `\nCliente: ${clienteSeleccionado.nombre} ${clienteSeleccionado.apellido}` : 
        '\nVenta sin cliente';
      
      const cajaStatus = cajaRegistrada ? 
        '\n\n✅ Ingreso registrado en caja' : 
        '\n\n⚠️ Error registrando en caja (verificar manualmente)';
      
      Alert.alert(
        '🎉 Venta Procesada', 
        `Venta #${ventaCreada.numero_venta || 'N/A'} procesada exitosamente${clienteInfo}\nTotal: $${total.toLocaleString()}${cajaStatus}`,
        [{ 
          text: 'OK', 
          onPress: () => {
            setCart({});
            setClienteSeleccionado(null);
            setShowConfirmVenta(false);
          }
        }]
      );
      
    } catch (error) {
      console.error('❌ Error procesando venta:', error);
      
      // Mostrar siempre un mensaje al usuario, incluso si hay error
      Alert.alert(
        '❌ Error en la Venta', 
        'Hubo un problema procesando la venta. Por favor verifica la conexión e intenta nuevamente.',
        [{ 
          text: 'OK', 
          onPress: () => setShowConfirmVenta(false)
        }]
      );
    } finally {
      setProcessingVenta(false);
    }
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Módulo de Ventas</Text>
        <Text>Debes iniciar sesión para acceder.</Text>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <Text style={styles.header}>Módulo de Ventas</Text>
      <Text style={styles.sub}>Gestión de ventas y facturación</Text>
      <View style={styles.row}>
        <View style={styles.left}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Buscar Productos</Text>
            <TextInput
              placeholder="Código o nombre del producto..."
              value={query}
              onChangeText={setQuery}
              style={styles.search}
            />

            {loading ? (
              <ActivityIndicator size="large" color="#10b981" style={{ marginTop: 20 }} />
            ) : (
              <FlatList
                data={filtered}
                keyExtractor={p => p.codigo}
                style={{ marginTop: 12 }}
                renderItem={({ item }) => (
                  <View style={styles.productItem}>
                    <View>
                      <Text style={styles.prodTitle}>{item.codigo} - {item.nombre}</Text>
                      <Text style={styles.prodMeta}>${item.precio.toLocaleString()} - Stock: {item.stock}</Text>
                    </View>
                    <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(item)}>
                      <Text style={{ color: '#fff', fontSize: 18 }}>+</Text>
                    </TouchableOpacity>
                  </View>
                )}
              />
            )}
          </View>
        </View>

        <View style={styles.right}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Carrito de Compras</Text>
            
            {/* Sección de Cliente */}
            <View style={styles.clientSection}>
              <Text style={styles.clientLabel}>Cliente:</Text>
              {clienteSeleccionado ? (
                <View style={styles.clientSelected}>
                  <Text style={styles.clientName}>
                    {clienteSeleccionado.nombre} {clienteSeleccionado.apellido}
                  </Text>
                  <Text style={styles.clientDni}>DNI: {clienteSeleccionado.dni}</Text>
                  <TouchableOpacity style={styles.clearClientBtn} onPress={clearCliente}>
                    <Text style={styles.clearClientText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity 
                  style={styles.selectClientBtn}
                  onPress={() => setShowClienteModal(true)}
                >
                  <Text style={styles.selectClientText}>+ Seleccionar Cliente</Text>
                </TouchableOpacity>
              )}
            </View>

            {items.length === 0 ? (
              <Text style={{ marginTop: 12 }}>Carrito vacío</Text>
            ) : (
              items.map(it => (
                <View key={it.product.codigo} style={styles.cartRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.prodTitle}>{it.product.codigo} - {it.product.nombre}</Text>
                    <Text style={styles.prodMeta}>${it.product.precio.toLocaleString()}</Text>
                  </View>
                  <View style={styles.qtyWrap}>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => setQty(it.product.codigo, it.qty - 1)}>
                      <Text>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{it.qty}</Text>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => setQty(it.product.codigo, it.qty + 1)}>
                      <Text>+</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.delBtn} onPress={() => remove(it.product.codigo)}>
                      <Text style={{ color: '#fff' }}>🗑</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}

            <View style={{ height: 1, backgroundColor: '#eee', marginVertical: 12 }} />
            <View style={styles.totalRow}>
              <Text style={{ fontSize: 16 }}>Total:</Text>
              <Text style={{ fontSize: 20, fontWeight: '700' }}>${total.toLocaleString()}</Text>
            </View>

            <TouchableOpacity 
              style={[styles.primaryBtn, processingVenta && { opacity: 0.7 }]} 
              onPress={mostrarConfirmacionVenta}
              disabled={processingVenta}
            >
              <Text style={{ color: '#fff', fontWeight: '700' }}>
                {processingVenta ? 'Procesando...' : 'Procesar Venta (Mostrador)'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => Alert.alert('Presupuesto guardado')}>
              <Text>Guardar Presupuesto</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Modal de Selección de Cliente */}
      <Modal
        visible={showClienteModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowClienteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Seleccionar Cliente</Text>
              <TouchableOpacity onPress={() => setShowClienteModal(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <TextInput
              style={styles.modalSearch}
              placeholder="Buscar por nombre, apellido, DNI o email..."
              value={clienteQuery}
              onChangeText={setClienteQuery}
            />
            
            <FlatList
              data={filteredClientes}
              keyExtractor={c => c.id.toString()}
              style={styles.clientesList}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.clienteItem}
                  onPress={() => selectCliente(item)}
                >
                  <Text style={styles.clienteItemName}>
                    {item.nombre} {item.apellido}
                  </Text>
                  <Text style={styles.clienteItemDetails}>
                    DNI: {item.dni} | Email: {item.email}
                  </Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={styles.emptyText}>
                  {clienteQuery ? 'No se encontraron clientes' : 'No hay clientes disponibles'}
                </Text>
              }
            />
          </View>
        </View>
      </Modal>

      {/* Modal de Confirmación de Venta */}
      <Modal
        visible={showConfirmVenta}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowConfirmVenta(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>🛒 Confirmar Venta</Text>
              <TouchableOpacity onPress={() => setShowConfirmVenta(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <Text style={styles.confirmText}>¿Estás seguro que deseas generar esta venta?</Text>
            
            {/* Detalles de la venta */}
            <View style={styles.ventaDetails}>
              <Text style={styles.detailsTitle}>📋 Detalles de la venta:</Text>
              
              {clienteSeleccionado && (
                <Text style={styles.clienteInfo}>
                  👤 Cliente: {clienteSeleccionado.nombre} {clienteSeleccionado.apellido}
                </Text>
              )}
              
              <FlatList
                data={items}
                keyExtractor={item => item.product.codigo}
                style={styles.itemsList}
                renderItem={({ item }) => (
                  <View style={styles.confirmItem}>
                    <Text style={styles.itemName}>{item.product.nombre}</Text>
                    <Text style={styles.itemDetails}>
                      {item.qty} x ${item.product.precio.toLocaleString()} = ${(item.qty * item.product.precio).toLocaleString()}
                    </Text>
                  </View>
                )}
              />
              
              <View style={styles.totalConfirm}>
                <Text style={styles.totalConfirmText}>💰 Total: ${total.toLocaleString()}</Text>
                <Text style={styles.cajaNote}>✅ Se registrará como ingreso en caja</Text>
              </View>
            </View>

            <View style={styles.confirmButtons}>
              <TouchableOpacity 
                style={styles.cancelBtn} 
                onPress={() => setShowConfirmVenta(false)}
              >
                <Text style={styles.cancelBtnText}>❌ Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.confirmBtn, processingVenta && { opacity: 0.7 }]} 
                onPress={procesarVenta}
                disabled={processingVenta}
              >
                <Text style={styles.confirmBtnText}>
                  {processingVenta ? '⏳ Procesando...' : '✅ Confirmar Venta'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: 20, backgroundColor: '#fafafa' },
  header: { fontSize: 20, fontWeight: '700', marginBottom: 4 },
  sub: { color: '#666', marginBottom: 12 },
  row: { flexDirection: 'row', gap: 16 },
  left: { flex: 1 },
  right: { width: 420 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 16, shadowColor: '#000', shadowOpacity: 0.03, elevation: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  search: { borderWidth: 1, borderColor: '#eee', padding: 10, borderRadius: 8 },
  productItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderWidth: 1, borderColor: '#f0f0f0', borderRadius: 8, marginBottom: 10 },
  prodTitle: { fontWeight: '600' },
  prodMeta: { color: '#666' },
  addBtn: { backgroundColor: '#07bfa3', width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  clientBox: { backgroundColor: '#f7faf9', padding: 12, borderRadius: 8, marginBottom: 12 },
  cartRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  qtyWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: { borderWidth: 1, borderColor: '#ddd', padding: 6, borderRadius: 4 },
  qtyText: { marginHorizontal: 8, minWidth: 24, textAlign: 'center' },
  delBtn: { backgroundColor: '#ff4d4f', padding: 8, borderRadius: 20, marginLeft: 8 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  primaryBtn: { backgroundColor: '#10b981', padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 8 },
  secondaryBtn: { borderWidth: 1, borderColor: '#eee', padding: 12, borderRadius: 8, alignItems: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '700' },
  // Estilos para la selección de clientes
  clientSection: { backgroundColor: '#f7faf9', padding: 12, borderRadius: 8, marginBottom: 12 },
  clientLabel: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#333' },
  clientSelected: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#e8f5f3', padding: 10, borderRadius: 6 },
  clientName: { fontWeight: '600', color: '#10b981', fontSize: 16 },
  clientDni: { color: '#666', fontSize: 14, marginTop: 2 },
  clearClientBtn: { backgroundColor: '#ff4d4f', padding: 4, borderRadius: 12, width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  clearClientText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  selectClientBtn: { backgroundColor: '#10b981', padding: 12, borderRadius: 8, alignItems: 'center' },
  selectClientText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  // Estilos para el modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', margin: 20, borderRadius: 12, padding: 16, maxHeight: '80%', minWidth: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#333' },
  closeBtn: { fontSize: 24, color: '#666', padding: 4 },
  modalSearch: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: 16 },
  clientesList: { maxHeight: 300 },
  clienteItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  clienteItemName: { fontSize: 16, fontWeight: '600', color: '#333' },
  clienteItemDetails: { fontSize: 14, color: '#666', marginTop: 4 },
  emptyText: { textAlign: 'center', color: '#666', fontSize: 16, padding: 20, fontStyle: 'italic' },
  
  // Estilos para modal de confirmación de venta
  confirmText: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 16, textAlign: 'center' },
  ventaDetails: { backgroundColor: '#f9f9f9', borderRadius: 8, padding: 16, marginBottom: 20 },
  detailsTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 12 },
  clienteInfo: { fontSize: 14, color: '#10b981', fontWeight: '600', marginBottom: 8 },
  itemsList: { maxHeight: 200, marginBottom: 12 },
  confirmItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  itemName: { fontSize: 14, fontWeight: '600', flex: 1 },
  itemDetails: { fontSize: 13, color: '#666', textAlign: 'right' },
  totalConfirm: { borderTopWidth: 2, borderTopColor: '#10b981', paddingTop: 12, marginTop: 8 },
  totalConfirmText: { fontSize: 18, fontWeight: '700', color: '#10b981', textAlign: 'center' },
  cajaNote: { fontSize: 12, color: '#059669', fontStyle: 'italic', textAlign: 'center', marginTop: 4 },
  confirmButtons: { flexDirection: 'row', gap: 12, justifyContent: 'space-between' },
  cancelBtn: { flex: 1, backgroundColor: '#ef4444', padding: 14, borderRadius: 8, alignItems: 'center' },
  cancelBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  confirmBtn: { flex: 1, backgroundColor: '#10b981', padding: 14, borderRadius: 8, alignItems: 'center' },
  confirmBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
