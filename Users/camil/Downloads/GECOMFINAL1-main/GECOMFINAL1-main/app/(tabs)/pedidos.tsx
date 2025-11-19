import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../../constants/theme';
import { InsumosService } from '../../services/insumosService';
import { Insumo } from '../../services/types';
import { useAuth } from '../auth/AuthContext';

interface CarritoItem {
  insumo: Insumo;
  cantidad: number;
}

export default function PedidosScreen() {
  const { user } = useAuth();
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [carrito, setCarrito] = useState<CarritoItem[]>([]);
  const [showCarritoModal, setShowCarritoModal] = useState(false);
  const [showCantidadModal, setShowCantidadModal] = useState(false);
  const [showConfirmPedido, setShowConfirmPedido] = useState(false);
  const [insumoSeleccionado, setInsumoSeleccionado] = useState<Insumo | null>(null);
  const [cantidad, setCantidad] = useState('');

  useEffect(() => {
    cargarInsumos();
  }, []);

  const cargarInsumos = async () => {
    setLoading(true);
    try {
      const insumosData = await InsumosService.getAllInsumos();
      setInsumos(insumosData);
    } catch (error) {
      console.error('Error al cargar insumos:', error);
      Alert.alert('Error', 'No se pudieron cargar los insumos');
    } finally {
      setLoading(false);
    }
  };

  const filteredInsumos = useMemo(() => {
    return insumos.filter(insumo =>
      insumo.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      insumo.descripcion.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [insumos, searchQuery]);

  const insumosBajoStock = useMemo(() => {
    return insumos.filter(insumo => insumo.cantidad <= insumo.minimo_stock);
  }, [insumos]);

  const getStockStatus = (insumo: Insumo) => {
    if (insumo.cantidad <= 0) return 'crítico';
    if (insumo.cantidad <= insumo.minimo_stock) return 'bajo';
    return 'normal';
  };

  const getStockColor = (status: string) => {
    switch (status) {
      case 'crítico': return '#ff4444';
      case 'bajo': return '#ff8800';
      default: return '#44ff44';
    }
  };

  const agregarAlCarrito = (insumo: Insumo) => {
    const existeEnCarrito = carrito.find(item => item.insumo.id === insumo.id);
    
    if (existeEnCarrito) {
      Alert.alert('Info', 'Este insumo ya está en el carrito');
      return;
    }

    // Mostrar modal personalizado para cantidad
    setInsumoSeleccionado(insumo);
    setCantidad('1');
    setShowCantidadModal(true);
  };

  const confirmarAgregarAlCarrito = () => {
    if (!insumoSeleccionado) return;
    
    const cantidadNum = parseInt(cantidad);
    if (isNaN(cantidadNum) || cantidadNum <= 0) {
      Alert.alert('Error', 'Por favor ingresa una cantidad válida');
      return;
    }

    setCarrito(prev => [...prev, { insumo: insumoSeleccionado, cantidad: cantidadNum }]);
    Alert.alert('Éxito', `${cantidadNum} ${insumoSeleccionado.nombre} agregado al carrito`);
    
    setShowCantidadModal(false);
    setInsumoSeleccionado(null);
    setCantidad('');
  };

  const removerDelCarrito = (insumoId: number) => {
    setCarrito(prev => prev.filter(item => item.insumo.id !== insumoId));
  };

  // Función para mostrar confirmación de pedido
  const mostrarConfirmacionPedido = () => {
    if (carrito.length === 0) {
      Alert.alert('Error', 'El carrito está vacío');
      return;
    }
    setShowConfirmPedido(true);
  };

  const generarPedido = async () => {
    if (!user) {
      Alert.alert('Error', 'Usuario no identificado');
      return;
    }

    setLoading(true);
    try {
      // Usar ID temporal hasta que se implemente auth completa
      const empleadoId = 1; // ID temporal
      await InsumosService.createPedido(empleadoId, carrito);
      
      Alert.alert(
        '🎉 Pedido Generado', 
        'El pedido de insumos se ha generado correctamente y ha sido enviado para su procesamiento.',
        [
          {
            text: 'OK',
            onPress: () => {
              setCarrito([]);
              setShowCarritoModal(false);
              setShowConfirmPedido(false);
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error al generar pedidos:', error);
      Alert.alert('Error', 'No se pudo generar el pedido');
    } finally {
      setLoading(false);
    }
  };

  const renderInsumoItem = ({ item }: { item: Insumo }) => {
    const status = getStockStatus(item);
    return (
      <TouchableOpacity
        style={[
          styles.insumoCard,
          { borderLeftColor: getStockColor(status) }
        ]}
        onPress={() => agregarAlCarrito(item)}
      >
        <View style={styles.insumoHeader}>
          <Text style={styles.insumoNombre}>{item.nombre}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStockColor(status) }]}>
            <Text style={styles.statusText}>{status.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.insumoDescripcion}>{item.descripcion}</Text>
        <View style={styles.stockInfo}>
          <Text style={styles.stockText}>Stock actual: {item.cantidad}</Text>
          <Text style={styles.stockMinimo}>Mínimo: {item.minimo_stock}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && insumos.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.tint} />
        <Text>Cargando insumos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header con estadísticas */}
      <View style={styles.header}>
        <Text style={styles.title}>Gestión de Pedidos</Text>
        <View style={styles.statsContainer}>
          <TouchableOpacity 
            style={[styles.statCard, styles.carritoCard]}
            onPress={() => setShowCarritoModal(true)}
          >
            <Text style={styles.statNumber}>{carrito.length}</Text>
            <Text style={styles.statLabel}>Items en Carrito</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Barra de búsqueda */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar insumos..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {carrito.length > 0 && (
          <TouchableOpacity
            style={styles.carritoBtn}
            onPress={() => setShowCarritoModal(true)}
          >
            <Ionicons name="cart" size={20} color="white" />
            <Text style={styles.carritoBtnText}>({carrito.length})</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Lista de insumos */}
      <FlatList
        data={filteredInsumos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderInsumoItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {searchQuery ? 'No se encontraron insumos' : 'No hay insumos disponibles'}
          </Text>
        }
      />

      {/* Modal del carrito */}
      <Modal
        visible={showCarritoModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCarritoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Carrito de Pedidos</Text>
              <TouchableOpacity onPress={() => setShowCarritoModal(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.empleadoInfo}>
              <Text style={styles.empleadoLabel}>Solicitado por:</Text>
              <Text style={styles.empleadoNombre}>
                {user?.name || 'Vendedor'} - {new Date().toLocaleString()}
              </Text>
            </View>

            <ScrollView style={styles.carritoList}>
              {carrito.length === 0 ? (
                <Text style={styles.carritoVacio}>El carrito está vacío</Text>
              ) : (
                carrito.map((item, index) => (
                  <View key={index} style={styles.carritoItem}>
                    <View style={styles.carritoItemInfo}>
                      <Text style={styles.carritoItemNombre}>{item.insumo.nombre}</Text>
                      <Text style={styles.carritoItemDescripcion}>{item.insumo.descripcion}</Text>
                      <Text style={styles.carritoItemCantidad}>Cantidad: {item.cantidad}</Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.removeBtn}
                      onPress={() => removerDelCarrito(item.insumo.id)}
                    >
                      <Ionicons name="trash-outline" size={20} color="#ff4444" />
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </ScrollView>

            {carrito.length > 0 && (
              <TouchableOpacity
                style={[styles.generarPedidoBtn, loading && styles.disabledBtn]}
                onPress={mostrarConfirmacionPedido}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={20} color="white" />
                    <Text style={styles.generarPedidoBtnText}>Generar Pedido</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {/* Modal para cantidad */}
      <Modal
        visible={showCantidadModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowCantidadModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.cantidadModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Agregar al Carrito</Text>
              <TouchableOpacity onPress={() => setShowCantidadModal(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {insumoSeleccionado && (
              <>
                <Text style={styles.insumoSeleccionadoNombre}>{insumoSeleccionado.nombre}</Text>
                <Text style={styles.insumoSeleccionadoDescripcion}>{insumoSeleccionado.descripcion}</Text>
                
                <Text style={styles.cantidadLabel}>Cantidad a solicitar:</Text>
                <TextInput
                  style={styles.cantidadInput}
                  value={cantidad}
                  onChangeText={setCantidad}
                  placeholder="Ingrese cantidad"
                  keyboardType="numeric"
                  autoFocus={true}
                />

                <View style={styles.cantidadBotones}>
                  <TouchableOpacity
                    style={styles.cancelarBtn}
                    onPress={() => setShowCantidadModal(false)}
                  >
                    <Text style={styles.cancelarBtnText}>Cancelar</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.confirmarBtn, (!cantidad || parseInt(cantidad) <= 0) && styles.disabledBtn]}
                    onPress={confirmarAgregarAlCarrito}
                    disabled={!cantidad || parseInt(cantidad) <= 0}
                  >
                    <Text style={styles.confirmarBtnText}>Agregar</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Modal de Confirmación de Pedido */}
      <Modal
        visible={showConfirmPedido}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowConfirmPedido(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>📦 Confirmar Pedido de Insumos</Text>
              <TouchableOpacity onPress={() => setShowConfirmPedido(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <Text style={styles.confirmText}>¿Estás seguro que deseas generar este pedido?</Text>
            
            {/* Detalles del pedido */}
            <View style={styles.pedidoDetails}>
              <Text style={styles.detailsTitle}>📋 Detalles del pedido:</Text>
              
              <FlatList
                data={carrito}
                keyExtractor={item => item.insumo.id.toString()}
                style={styles.itemsList}
                renderItem={({ item }) => {
                  const statusIcon = item.insumo.cantidad <= item.insumo.minimo_stock ? '🔴' : '🟢';
                  return (
                    <View style={styles.confirmItem}>
                      <View style={styles.itemInfo}>
                        <Text style={styles.itemName}>{statusIcon} {item.insumo.nombre}</Text>
                        <Text style={styles.itemCode}>{item.insumo.descripcion}</Text>
                        <Text style={styles.itemStock}>Stock actual: {item.insumo.cantidad}</Text>
                      </View>
                      <View style={styles.cantidadInfo}>
                        <Text style={styles.cantidadPedida}>Cantidad: {item.cantidad}</Text>
                      </View>
                    </View>
                  );
                }}
              />
              
              <View style={styles.totalItems}>
                <Text style={styles.totalItemsText}>📊 Total de insumos: {carrito.length}</Text>
                <Text style={styles.totalCantidad}>
                  📦 Cantidad total: {carrito.reduce((sum, item) => sum + item.cantidad, 0)} unidades
                </Text>
              </View>
            </View>

            <View style={styles.confirmButtons}>
              <TouchableOpacity 
                style={styles.cancelBtn} 
                onPress={() => setShowConfirmPedido(false)}
              >
                <Text style={styles.cancelBtnText}>❌ Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.confirmBtn, loading && { opacity: 0.7 }]} 
                onPress={generarPedido}
                disabled={loading}
              >
                <Text style={styles.confirmBtnText}>
                  {loading ? '⏳ Generando...' : '✅ Confirmar Pedido'}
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
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 15,
  },
  statCard: {
    backgroundColor: Colors.light.tint,
    padding: 15,
    borderRadius: 10,
    flex: 1,
    alignItems: 'center',
  },
  alertCard: {
    backgroundColor: '#ff8800',
  },
  carritoCard: {
    backgroundColor: '#4CAF50',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  statLabel: {
    fontSize: 12,
    color: 'white',
    marginTop: 5,
  },
  searchContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 15,
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInput: {
    flex: 1,
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    fontSize: 16,
  },
  carritoBtn: {
    flexDirection: 'row',
    backgroundColor: Colors.light.tint,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    gap: 5,
  },
  carritoBtnText: {
    color: 'white',
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 15,
  },
  insumoCard: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    borderLeftWidth: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  insumoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  insumoNombre: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  insumoDescripcion: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  stockInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stockText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  stockMinimo: {
    fontSize: 14,
    color: '#888',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
    marginTop: 50,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  empleadoInfo: {
    backgroundColor: '#f0f8ff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  empleadoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  empleadoNombre: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  carritoList: {
    maxHeight: 300,
    marginBottom: 20,
  },
  carritoVacio: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
    padding: 20,
  },
  carritoItem: {
    flexDirection: 'row',
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  carritoItemInfo: {
    flex: 1,
  },
  carritoItemNombre: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  carritoItemDescripcion: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  carritoItemCantidad: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.light.tint,
    marginTop: 5,
  },
  removeBtn: {
    padding: 10,
    backgroundColor: '#ffebee',
    borderRadius: 20,
  },
  generarPedidoBtn: {
    flexDirection: 'row',
    backgroundColor: Colors.light.tint,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  generarPedidoBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledBtn: {
    backgroundColor: '#ccc',
  },
  cantidadModalContent: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 10,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  insumoSeleccionadoNombre: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  insumoSeleccionadoDescripcion: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  cantidadLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  cantidadInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: '#f9f9f9',
  },
  cantidadBotones: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  cancelarBtn: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelarBtnText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmarBtn: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmarBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Estilos para modal de confirmación de pedido
  closeBtn: { fontSize: 24, color: '#666', padding: 4 },
  confirmText: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 16, textAlign: 'center' },
  pedidoDetails: { backgroundColor: '#f9f9f9', borderRadius: 8, padding: 16, marginBottom: 20 },
  detailsTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 12 },
  itemsList: { maxHeight: 300, marginBottom: 12 },
  confirmItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#e0e0e0', flexDirection: 'row', justifyContent: 'space-between' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: '600', color: '#333' },
  itemCode: { fontSize: 12, color: '#666', marginTop: 2 },
  itemStock: { fontSize: 12, color: '#666', marginTop: 2 },
  cantidadInfo: { alignItems: 'flex-end', justifyContent: 'center' },
  cantidadPedida: { fontSize: 14, fontWeight: '600', color: '#007AFF' },
  totalItems: { borderTopWidth: 2, borderTopColor: '#007AFF', paddingTop: 12, marginTop: 8 },
  totalItemsText: { fontSize: 16, fontWeight: '700', color: '#007AFF', textAlign: 'center' },
  totalCantidad: { fontSize: 14, color: '#666', textAlign: 'center', marginTop: 4 },
  confirmButtons: { flexDirection: 'row', gap: 12, justifyContent: 'space-between' },
  cancelBtn: { flex: 1, backgroundColor: '#ef4444', padding: 14, borderRadius: 8, alignItems: 'center' },
  cancelBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  confirmBtn: { flex: 1, backgroundColor: '#007AFF', padding: 14, borderRadius: 8, alignItems: 'center' },
  confirmBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});