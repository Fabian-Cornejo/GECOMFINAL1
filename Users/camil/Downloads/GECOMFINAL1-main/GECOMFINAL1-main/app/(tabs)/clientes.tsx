import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/theme';
import { ClientesService } from '../../services';
import { Cliente } from '../../services/types';

type Venta = {
  id: string;
  fecha: string; // ISO
  monto: number;
  detalle?: string;
};

function fmtMoney(n: number) {
  return '$' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function ClientesScreen() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Cliente | null>(null);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(false);
  const [ventas, setVentas] = useState<any[]>([]);

  // Cargar todos los clientes al iniciar
  useEffect(() => {
    loadClientes();
  }, []);

  async function loadClientes() {
    try {
      setLoading(true);
      const result = await ClientesService.getAllClientes();
      console.log('Clientes cargados:', result); // Debug: ver estructura de datos
      setClientes(result);
    } catch (error) {
      console.error('Error cargando clientes:', error);
      // Fallback a datos de ejemplo si falla la conexión
      setClientes([]);
    } finally {
      setLoading(false);
    }
  }

  // Buscar clientes
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return clientes.filter(
      c => (c.id?.toString() || '').includes(q) || 
           (c.dni || '').toLowerCase().includes(q) || 
           `${c.nombre || ''} ${c.apellido || ''}`.toLowerCase().includes(q)
    );
  }, [query, clientes]);

  async function onSelectCliente(c: Cliente) {
    console.log('Cliente seleccionado:', c); // Debug: ver qué datos llegan
    setSelected(c);
    setQuery(`${c.dni || 'Sin DNI'}`); // show dni in search, o mostrar 'Sin DNI' si está vacío
    
    // Cargar ventas del cliente
    try {
      const ventasCliente = await ClientesService.getVentasCliente(c.id);
      setVentas(ventasCliente);
    } catch (error) {
      console.error('Error cargando ventas:', error);
      setVentas([]);
    }
  }

  function clearSelection() {
    setSelected(null);
    setQuery('');
    setVentas([]);
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.title}>Módulo de Clientes</Text>
      <Text style={styles.subtitle}>Buscar cliente por ID o DNI y ver sus ventas {loading ? '(Cargando...)' : ''}</Text>

      <View style={styles.card}>
        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={18} color="#9AA4A8" />
          <TextInput
            placeholder="Buscar por ID, DNI o nombre"
            placeholderTextColor="#9AA4A8"
            style={styles.input}
            value={query}
            onChangeText={t => {
              setQuery(t);
              setSelected(null);
            }}
            returnKeyType="search"
          />
          {query ? (
            <TouchableOpacity onPress={() => { clearSelection(); }} style={styles.iconBtnOutline}>
              <Ionicons name="close" size={16} color="#374151" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* suggestions */}
        {suggestions.length > 0 && !selected ? (
          <View style={styles.suggestions}>
            {suggestions.slice(0, 6).map(s => (
              <TouchableOpacity key={s.id} style={styles.suggestionRow} onPress={() => onSelectCliente(s)}>
                <View>
                  <Text style={styles.suggestionTitle}>{s.nombre} {s.apellido}</Text>
                  <Text style={styles.suggestionMeta}>DNI: {s.dni} • ID: {s.id}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#9AA4A8" />
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {/* selected client card */}
        {selected ? (
          <View style={{ marginTop: 12 }}>
            <View style={styles.cardHeader}>
              <Ionicons name="person-outline" size={20} color="#111827" />
              <Text style={styles.cardTitle}>{selected.nombre} {selected.apellido}</Text>
              <TouchableOpacity onPress={clearSelection} style={{ marginLeft: 8 }}>
                <Text style={{ color: '#9AA4A8' }}>Cambiar</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.infoGrid}>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>DNI</Text><Text style={styles.infoValue}>{selected.dni}</Text></View>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>Email</Text><Text style={styles.infoValue}>{selected.email ?? '-'}</Text></View>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>Teléfono</Text><Text style={styles.infoValue}>{selected.telefono ?? '-'}</Text></View>
            </View>

            <Text style={[styles.cardTitle, { marginTop: 16 }]}>Ventas del cliente</Text>
            {ventas.length === 0 ? (
              <View style={styles.placeholder}>
                <Text style={styles.placeholderText}>No se registraron ventas para este cliente.</Text>
              </View>
            ) : (
              <FlatList
                data={ventas.slice(0, 10)} // Limitar a 10 ventas
                keyExtractor={(item, index) => `${item.id || index}`}
                style={{ marginTop: 8 }}
                renderItem={({ item }) => (
                  <View style={styles.movementRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.movementTitle}>Venta #{item.id} • {item.detalle || 'Sin descripción'}</Text>
                      <Text style={styles.movementTime}>{new Date(item.fecha).toLocaleDateString()}</Text>
                    </View>
                    <Text style={styles.movementAmount}>{fmtMoney(item.total || item.monto || 0)}</Text>
                  </View>
                )}
              />
            )}
          </View>
        ) : (
          // no selection & no suggestions
          query && suggestions.length === 0 ? (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>No se encontraron clientes con ese criterio.</Text>
            </View>
          ) : clientes.length === 0 && !loading ? (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>No se pudieron cargar los clientes. Verifica la conexión a la base de datos.</Text>
            </View>
          ) : null
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.light.background },
  title: { fontSize: 22, fontWeight: '700', color: Colors.light.text },
  subtitle: { color: '#687076', marginBottom: 14 },

  card: { backgroundColor: '#fff', borderRadius: 10, padding: 16, elevation: 2 },

  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  input: { flex: 1, backgroundColor: '#fbfcfd', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, color: Colors.light.text },
  iconBtnOutline: { padding: 8, borderRadius: 8, backgroundColor: '#f3f4f6' },

  suggestions: { borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 10 },
  suggestionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f8fafc' },
  suggestionTitle: { fontSize: 15, fontWeight: '600' },
  suggestionMeta: { color: '#9AA4A8', marginTop: 4 },

  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#111827' },

  infoGrid: { backgroundColor: '#fbfcfd', padding: 12, borderRadius: 8 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  infoLabel: { color: '#6B7280' },
  infoValue: { fontWeight: '600' },

  placeholder: { minHeight: 120, borderRadius: 8, borderWidth: 1, borderColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center', padding: 12 },
  placeholderText: { color: '#9AA4A8' },

  movementRow: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 8, borderRadius: 8, borderWidth: 1, borderColor: '#f1f5f9', backgroundColor: '#fff', marginBottom: 10, alignItems: 'center' },
  movementTitle: { fontSize: 15, fontWeight: '600' },
  movementTime: { color: '#9AA4A8', marginTop: 4 },
  movementAmount: { fontSize: 16, fontWeight: '700' },
});