import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { ProductosService } from '../../services/productosService';
import { Producto } from '../../services/types';

const formatMoney = (amount: number): string => {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
  }).format(amount);
};

export default function StockScreen() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const cargarProductos = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('📱 Cargando productos...');
      const data = await ProductosService.getAllProductos();
      console.log('📱 Productos recibidos:', data);
      
      // Para testing de alertas, agregar algunos productos con stock bajo
      const productosConAlertas = [
        ...data,
        // Insumos simulados para alertas de stock
        {
          id: 999,
          codigo: 'HIL001',
          nombre: 'Hilo de Coser Negro',
          descripcion: 'Hilo poliéster 100% para confección',
          precio: 45.00,
          stock: 3, // Crítico
          talle: 'Cono 1000m',
          color: 'Negro'
        },
        {
          id: 998,
          codigo: 'BTN002', 
          nombre: 'Botones Básicos Blancos',
          descripcion: 'Botones plásticos 4 agujeros',
          precio: 12.50,
          stock: 7, // Bajo
          talle: '12mm',
          color: 'Blanco'
        }
      ];
      
      setProductos(productosConAlertas);
    } catch (error) {
      console.error('❌ Error cargando productos:', error);
      setError('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const getStockStatus = (stock: number) => {
    if (stock <= 5) return 'critical';
    if (stock <= 10) return 'low';
    return 'normal';
  };

  const getStockColor = (stock: number) => {
    const status = getStockStatus(stock);
    switch (status) {
      case 'critical': return '#FF4444';
      case 'low': return '#FFA500';
      default: return '#333';
    }
  };

  const getCardStyle = (stock: number) => {
    const status = getStockStatus(stock);
    switch (status) {
      case 'critical': return [styles.productCard, styles.criticalCard];
      case 'low': return [styles.productCard, styles.lowCard];
      default: return styles.productCard;
    }
  };

  // Función de filtrado
  const filteredProductos = productos.filter(producto =>
    producto.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
    producto.codigo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderProducto = ({ item }: { item: Producto }) => (
    <View style={getCardStyle(item.stock)}>
      <View style={styles.productInfo}>
        <View style={styles.productHeader}>
          <Text style={styles.productCode}>{item.codigo}</Text>
          {item.stock <= 10 && (
            <Text style={styles.alertIcon}>⚠️</Text>
          )}
        </View>
        <Text style={styles.productName}>{item.nombre}</Text>
        <Text style={styles.productPrice}>{formatMoney(item.precio)}</Text>
        <Text style={[styles.stockText, { color: getStockColor(item.stock) }]}>
          Stock: {item.stock}
          {item.stock <= 5 && (
            <Text style={styles.criticalText}> - ¡CRÍTICO!</Text>
          )}
          {item.stock > 5 && item.stock <= 10 && (
            <Text style={styles.lowText}> - Bajo</Text>
          )}
        </Text>
        {item.descripcion && (
          <Text style={styles.detailValue}>{item.descripcion}</Text>
        )}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Cargando productos...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={cargarProductos}>
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getStockStats = () => {
    const critical = filteredProductos.filter(p => p.stock <= 5).length;
    const low = filteredProductos.filter(p => p.stock > 5 && p.stock <= 10).length;
    return { critical, low };
  };

  const { critical, low } = getStockStats();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Inventario</Text>
        <Text style={styles.headerSubtitle}>
          {searchQuery ? `${filteredProductos.length} de ${productos.length} productos` : `${productos.length} productos en stock`}
        </Text>
        {(critical > 0 || low > 0) && (
          <View style={styles.alertsContainer}>
            {critical > 0 && (
              <View style={styles.criticalAlert}>
                <Text style={styles.alertText}>
                  ⚠️ {critical} producto{critical !== 1 ? 's' : ''} crítico{critical !== 1 ? 's' : ''}
                </Text>
              </View>
            )}
            {low > 0 && (
              <View style={styles.lowAlert}>
                <Text style={styles.alertText}>
                  ⚠️ {low} producto{low !== 1 ? 's' : ''} con stock bajo
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* Campo de búsqueda */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nombre o código..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity 
            style={styles.clearButton}
            onPress={() => setSearchQuery('')}
          >
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredProductos}
        renderItem={renderProducto}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={filteredProductos.length === 0 ? styles.emptyContainer : undefined}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {searchQuery ? `No se encontraron productos para "${searchQuery}"` : 'No hay productos disponibles'}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    padding: 16,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  productCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productInfo: {
    flex: 1,
  },
  productCode: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
    marginBottom: 4,
  },
  productName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  productPrice: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
    marginBottom: 4,
  },
  stockText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#FF4444',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  // Estilos para alertas de stock
  criticalCard: {
    borderWidth: 2,
    borderColor: '#FF4444',
    backgroundColor: '#FFF5F5',
  },
  lowCard: {
    borderWidth: 1,
    borderColor: '#FFA500',
    backgroundColor: '#FFF9E6',
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  alertIcon: {
    fontSize: 20,
  },
  criticalText: {
    color: '#FF4444',
    fontWeight: 'bold',
    fontSize: 12,
  },
  lowText: {
    color: '#FFA500',
    fontWeight: 'bold',
    fontSize: 12,
  },
  // Estilos para alertas en header
  alertsContainer: {
    marginTop: 10,
    gap: 5,
  },
  criticalAlert: {
    backgroundColor: '#FF4444',
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  lowAlert: {
    backgroundColor: '#FFA500',
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  alertText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  // Estilos para el buscador
  searchContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  searchInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    paddingRight: 45, // Espacio para el botón de limpiar
  },
  clearButton: {
    position: 'absolute',
    right: 12,
    top: '50%',
    marginTop: -10,
    width: 20,
    height: 20,
    backgroundColor: '#ccc',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButtonText: {
    color: '#666',
    fontSize: 12,
    fontWeight: 'bold',
  },
});