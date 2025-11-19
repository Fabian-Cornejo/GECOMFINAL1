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
import { Insumo, PedidoCarrito } from '../../services/types';
import { useAuth } from '../auth/AuthContext';

export default function PedidosScreen() {
  const { user } = useAuth();
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [carrito, setCarrito] = useState<PedidoCarrito[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCarritoModal, setShowCarritoModal] = useState(false);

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
    Alert.prompt(
      'Cantidad a solicitar',
      `¿Cuántas unidades de "${insumo.nombre}" desea solicitar?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Agregar',
          onPress: (cantidad?: string) => {
            const cantidadNum = parseInt(cantidad || '0');
            if (isNaN(cantidadNum) || cantidadNum <= 0) {
              Alert.alert('Error', 'Por favor ingrese una cantidad válida');
              return;
            }

            // Verificar si ya está en el carrito
            const existeIndex = carrito.findIndex(item => item.insumo.id === insumo.id);
            
            if (existeIndex >= 0) {
              const nuevoCarrito = [...carrito];
              nuevoCarrito[existeIndex].cantidad += cantidadNum;
              setCarrito(nuevoCarrito);
            } else {
              setCarrito([...carrito, { insumo, cantidad: cantidadNum }]);
            }

            Alert.alert('Éxito', `${cantidadNum} unidades de "${insumo.nombre}" agregadas al carrito`);
          }
        }
      ],
      'plain-text',
      '',
      'numeric'
    );
  };

  const eliminarDelCarrito = (insumoId: number) => {
    setCarrito(carrito.filter(item => item.insumo.id !== insumoId));
  };

  const modificarCantidadCarrito = (insumoId: number, nuevaCantidad: number) => {
    if (nuevaCantidad <= 0) {
      eliminarDelCarrito(insumoId);
      return;
    }

    setCarrito(carrito.map(item => 
      item.insumo.id === insumoId 
        ? { ...item, cantidad: nuevaCantidad }
        : item
    ));
  };

  const generarPedido = async () => {
    if (carrito.length === 0) {
      Alert.alert('Error', 'El carrito está vacío');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'Usuario no identificado');
      return;
    }

    Alert.alert(
      'Confirmar Pedido',
      `¿Desea generar el pedido con ${carrito.length} productos?\n\nVendedor: ${user.name}\nFecha: ${new Date().toLocaleDateString()}\nHora: ${new Date().toLocaleTimeString()}`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            setLoading(true);
            try {
              const resultado = await InsumosService.createPedido(1, carrito); // Usar ID 1 temporalmente
              
              Alert.alert(
                'Pedido Generado',
                `Pedido generado exitosamente\n\nIDs generados: ${resultado.pedidos.map((p: any) => p.id_pedido).join(', ')}\nVendedor: ${resultado.empleado}\n\nEl pedido ha sido guardado en la base de datos.`,
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      setCarrito([]);
                      setShowCarritoModal(false);
                    }
                  }
                ]
              );
            } catch (error) {
              console.error('Error al generar pedido:', error);
              Alert.alert('Error', 'No se pudo generar el pedido');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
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
        <View style={styles.addButton}>
          <Ionicons name="add-circle" size={24} color={Colors.light.tint} />
          <Text style={styles.addButtonText}>Agregar al pedido</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderCarritoItem = ({ item }: { item: PedidoCarrito }) => (
    <View style={styles.carritoItem}>
      <View style={styles.carritoItemInfo}>
        <Text style={styles.carritoItemNombre}>{item.insumo.nombre}</Text>
        <Text style={styles.carritoItemDescripcion}>{item.insumo.descripcion}</Text>
      </View>
      <View style={styles.carritoItemCantidad}>
        <TouchableOpacity 
          onPress={() => modificarCantidadCarrito(item.insumo.id, item.cantidad - 1)}
          style={styles.cantidadBtn}
        >
          <Ionicons name="remove" size={20} color="#666" />
        </TouchableOpacity>
        <Text style={styles.cantidadText}>{item.cantidad}</Text>
        <TouchableOpacity 
          onPress={() => modificarCantidadCarrito(item.insumo.id, item.cantidad + 1)}
          style={styles.cantidadBtn}
        >
          <Ionicons name="add" size={20} color="#666" />
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => eliminarDelCarrito(item.insumo.id)}
          style={styles.eliminarBtn}
        >
          <Ionicons name="trash" size={20} color="#ff4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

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
        <Text style={styles.title}>Pedidos de Insumos</Text>
        <Text style={styles.vendedorInfo}>Vendedor: {user?.name || 'Usuario'}</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{insumos.length}</Text>
            <Text style={styles.statLabel}>Total Insumos</Text>
          </View>
          <View style={[styles.statCard, styles.alertCard]}>
            <Text style={styles.statNumber}>{insumosBajoStock.length}</Text>
            <Text style={styles.statLabel}>Stock Bajo</Text>
          </View>
          <View style={[styles.statCard, styles.carritoCard]}>
            <Text style={styles.statNumber}>{carrito.length}</Text>
            <Text style={styles.statLabel}>En Carrito</Text>
          </View>
        </View>
      </View>

      {/* Barra de búsqueda y carrito */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar insumos..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity
          style={[styles.carritoBtn, carrito.length > 0 && styles.carritoBtnActive]}
          onPress={() => setShowCarritoModal(true)}
        >
          <Ionicons name="cart" size={20} color="white" />
          {carrito.length > 0 && (
            <View style={styles.carritoBadge}>
              <Text style={styles.carritoBadgeText}>{carrito.length}</Text>
            </View>
          )}
        </TouchableOpacity>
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

            <ScrollView style={styles.modalBody}>
              {/* Info del vendedor y fecha */}
              <View style={styles.pedidoInfo}>
                <Text style={styles.pedidoInfoTitle}>Información del Pedido</Text>
                <Text style={styles.pedidoInfoText}>Vendedor: {user?.name || 'Usuario'}</Text>
                <Text style={styles.pedidoInfoText}>Fecha: {new Date().toLocaleDateString()}</Text>
                <Text style={styles.pedidoInfoText}>Hora: {new Date().toLocaleTimeString()}</Text>
                <Text style={styles.pedidoInfoText}>Total productos: {carrito.length}</Text>
              </View>

              {/* Lista del carrito */}
              {carrito.length === 0 ? (
                <Text style={styles.carritoVacio}>El carrito está vacío</Text>
              ) : (
                <FlatList
                  data={carrito}
                  keyExtractor={(item) => item.insumo.id.toString()}
                  renderItem={renderCarritoItem}
                  style={styles.carritoList}
                  scrollEnabled={false}
                />
              )}

              {/* Botones de acción */}
              <View style={styles.botonesCarrito}>
                <TouchableOpacity
                  style={[styles.botonCarrito, styles.limpiarBtn]}
                  onPress={() => setCarrito([])}
                  disabled={carrito.length === 0}
                >
                  <Text style={styles.limpiarBtnText}>Limpiar Carrito</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.botonCarrito, styles.generarBtn, carrito.length === 0 && styles.disabledBtn]}
                  onPress={generarPedido}
                  disabled={carrito.length === 0 || loading}
                >
                  {loading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text style={styles.generarBtnText}>Generar Pedido</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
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
    marginBottom: 5,
  },
  vendedorInfo: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 10,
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
    backgroundColor: '#28a745',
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
    backgroundColor: '#666',
    padding: 12,
    borderRadius: 8,
    position: 'relative',
  },
  carritoBtnActive: {
    backgroundColor: Colors.light.tint,
  },
  carritoBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#ff4444',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  carritoBadgeText: {
    color: 'white',
    fontSize: 10,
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
    marginBottom: 10,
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.light.tint,
  },
  addButtonText: {
    color: Colors.light.tint,
    marginLeft: 8,
    fontWeight: 'bold',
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
    width: '95%',
    maxHeight: '90%',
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
  modalBody: {
    maxHeight: 500,
  },
  pedidoInfo: {
    backgroundColor: '#f0f8ff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  pedidoInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  pedidoInfoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  carritoVacio: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginVertical: 30,
  },
  carritoList: {
    maxHeight: 300,
  },
  carritoItem: {
    backgroundColor: '#f8f8f8',
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  carritoItemInfo: {
    marginBottom: 10,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cantidadBtn: {
    backgroundColor: '#e0e0e0',
    padding: 8,
    borderRadius: 5,
  },
  cantidadText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 15,
    minWidth: 30,
    textAlign: 'center',
  },
  eliminarBtn: {
    backgroundColor: '#ffe6e6',
    padding: 8,
    borderRadius: 5,
    marginLeft: 10,
  },
  botonesCarrito: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  botonCarrito: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  limpiarBtn: {
    backgroundColor: '#f8f8f8',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  limpiarBtnText: {
    color: '#666',
    fontWeight: 'bold',
  },
  generarBtn: {
    backgroundColor: Colors.light.tint,
  },
  generarBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  disabledBtn: {
    backgroundColor: '#ccc',
  },
});