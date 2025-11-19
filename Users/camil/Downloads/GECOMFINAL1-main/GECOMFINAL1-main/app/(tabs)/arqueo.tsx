import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../../constants/theme';
import { CajaService } from '../../services/cajaService';

type Movimiento = {
  id: string;
  tipo: 'ingreso' | 'egreso' | 'transferencia';
  descripcion: string;
  monto: number;
  hora: string;
  fecha?: string;
  empleado_nombre?: string;
  empleado_apellido?: string;
};

function fmtMoney(n: number) {
  return '$' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function ArqueoScreen() {
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [resumenCaja, setResumenCaja] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tipo, setTipo] = useState<Movimiento['tipo']>('ingreso');
  const [descripcion, setDescripcion] = useState('');
  const [montoText, setMontoText] = useState('0.00');

  useEffect(() => {
    cargarDatosCaja();
  }, []);

  async function cargarDatosCaja() {
    try {
      setLoading(true);
      const [resumen, movimientosCaja] = await Promise.all([
        CajaService.getResumenCaja(),
        CajaService.getMovimientosCaja()
      ]);
      
      console.log('Resumen caja:', resumen);
      console.log('Movimientos caja:', movimientosCaja);
      
      setResumenCaja(resumen);
      
      const movimientosMapeados = movimientosCaja.map(m => ({
        id: m.id?.toString() || Math.random().toString(),
        tipo: m.tipo || 'ingreso',
        descripcion: m.descripcion || 'Sin descripción',
        monto: Number(m.monto) || 0,
        hora: m.fecha ? new Date(m.fecha).toLocaleTimeString('es-ES', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }) : '00:00',
        empleado_nombre: (m as any).empleado_nombre,
        empleado_apellido: (m as any).empleado_apellido
      }));
      
      setMovimientos(movimientosMapeados);
    } catch (error) {
      console.error('Error cargando datos de caja:', error);
      Alert.alert('Error', 'No se pudieron cargar los datos de caja');
    } finally {
      setLoading(false);
    }
  }

  // Calcular totales dinámicamente basado en movimientos actuales
  const ingresosDinamicos = movimientos.filter(m => m.tipo === 'ingreso').reduce((sum, m) => sum + m.monto, 0);
  const egresosDinamicos = movimientos.filter(m => m.tipo === 'egreso').reduce((sum, m) => sum + m.monto, 0);
  const transferenciasDinamicas = movimientos.filter(m => m.tipo === 'transferencia').reduce((sum, m) => sum + m.monto, 0);
  
  // Usar valores iniciales de la BD + movimientos locales nuevos
  const ingresosIniciales = resumenCaja?.ingresos || 0;
  const egresosIniciales = resumenCaja?.egresos || 0;
  const transferenciasIniciales = resumenCaja?.transferencias || 0;
  const montoInicialCaja = resumenCaja?.monto_inicial || 0;

  // Totales finales que se mostrarán
  const ingresosTotales = ingresosIniciales + ingresosDinamicos;
  const egresosTotales = egresosIniciales + egresosDinamicos;
  const transferenciasTotales = transferenciasIniciales + transferenciasDinamicas;
  const montoActual = montoInicialCaja + ingresosTotales - egresosTotales - transferenciasTotales;

  function addMovimiento() {
    const value = Number(montoText.replace(/,/g, '.')) || 0;
    if (!descripcion.trim() || value === 0) return;
    const now = new Date();
    const h = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    const nuevo: Movimiento = { id: `${tipo} ${movimientos.length + 1}`, tipo, descripcion, monto: value, hora: h };
    setMovimientos(prev => [nuevo, ...prev]);
    setDescripcion('');
    setMontoText('0.00');
  }

  function iniciarArqueo() {
    const mensaje = 'Arqueo iniciado. Totales:' +
      '\nMonto Actual: ' + fmtMoney(montoActual) +
      '\nIngresos: ' + fmtMoney(ingresosTotales) +
      '\nEgresos: ' + fmtMoney(egresosTotales);
    alert(mensaje);
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.title}>Arqueo de Caja</Text>
      <Text style={styles.subtitle}>Control detallado de movimientos de caja</Text>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.light.tint} />
          <Text style={styles.loadingText}>Cargando datos de caja...</Text>
        </View>
      ) : (
        <>
          <View style={styles.kpiGrid}>
            <View style={styles.kpiCard}>
              <View style={[styles.kpiIcon, { backgroundColor: '#12B886' }]}>
                <Ionicons name="cash" size={20} color="#fff" />
              </View>
              <View style={styles.kpiContent}>
                <Text style={styles.kpiLabel}>Monto Actual</Text>
                <Text style={styles.kpiValue}>{fmtMoney(montoActual)}</Text>
                <Text style={styles.kpiSmall}>En caja</Text>
              </View>
            </View>

            <View style={styles.kpiCard}>
              <View style={[styles.kpiIcon, { backgroundColor: '#10B981' }]}>
                <Ionicons name="trending-up" size={20} color="#fff" />
              </View>
              <View style={styles.kpiContent}>
                <Text style={styles.kpiLabel}>Ingresos</Text>
                <Text style={[styles.kpiValue, { color: '#10B981' }]}>{fmtMoney(ingresosTotales)}</Text>
                <Text style={styles.kpiSmall}>Total del día</Text>
              </View>
            </View>

            <View style={styles.kpiCard}>
              <View style={[styles.kpiIcon, { backgroundColor: '#FF4D4F' }]}>
                <Ionicons name="cash-outline" size={20} color="#fff" />
              </View>
              <View style={styles.kpiContent}>
                <Text style={styles.kpiLabel}>Egresos</Text>
                <Text style={[styles.kpiValue, { color: '#E53935' }]}>{fmtMoney(egresosTotales)}</Text>
                <Text style={styles.kpiSmall}>Total del día</Text>
              </View>
            </View>

            <View style={styles.kpiCard}>
              <View style={[styles.kpiIcon, { backgroundColor: '#8A2BE2' }]}>
                <Ionicons name="swap-vertical" size={20} color="#fff" />
              </View>
              <View style={styles.kpiContent}>
                <Text style={styles.kpiLabel}>Transferencias</Text>
                <Text style={[styles.kpiValue, { color: '#8A2BE2' }]}>{fmtMoney(transferenciasTotales)}</Text>
                <Text style={styles.kpiSmall}>A caja fuerte</Text>
              </View>
            </View>
          </View>

          <View style={styles.columns}>
            <View style={styles.leftCol}>
              <View style={styles.formCard}>
                <Text style={styles.cardTitle}>Agregar Movimiento</Text>

                <Text style={styles.inputLabel}>Tipo de movimiento</Text>
                <View style={styles.selectRow}>
                  <TouchableOpacity 
                    style={[styles.selectOption, tipo === 'ingreso' && styles.selectActive]} 
                    onPress={() => setTipo('ingreso')}>
                    <Text style={tipo === 'ingreso' ? styles.selectTextActive : styles.selectText}>
                      Ingreso
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.selectOption, tipo === 'egreso' && styles.selectActive]} 
                    onPress={() => setTipo('egreso')}>
                    <Text style={tipo === 'egreso' ? styles.selectTextActive : styles.selectText}>
                      Egreso
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.selectOption, tipo === 'transferencia' && styles.selectActive]} 
                    onPress={() => setTipo('transferencia')}>
                    <Text style={tipo === 'transferencia' ? styles.selectTextActive : styles.selectText}>
                      Transferencia
                    </Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.inputLabel}>Descripción</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ingrese descripción del movimiento"
                  value={descripcion}
                  onChangeText={setDescripcion}
                />

                <Text style={styles.inputLabel}>Monto</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0.00"
                  value={montoText}
                  onChangeText={setMontoText}
                  keyboardType="numeric"
                />

                <TouchableOpacity style={styles.primaryButton} onPress={addMovimiento}>
                  <Text style={styles.primaryButtonText}>Agregar Movimiento</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.rightCol}>
              <View style={styles.listCard}>
                <Text style={styles.cardTitle}>Movimientos de Hoy</Text>
                <ScrollView style={styles.movementsList} showsVerticalScrollIndicator={false}>
                  {movimientos.map(m => (
                    <View key={m.id} style={styles.movementRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.movementTitle}>{m.descripcion}</Text>
                        <Text style={styles.movementTime}>{m.hora}</Text>
                        {(m.empleado_nombre || m.empleado_apellido) && (
                          <Text style={styles.movementEmployee}>
                            {m.empleado_nombre} {m.empleado_apellido}
                          </Text>
                        )}
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={[
                          styles.movementAmount, 
                          m.tipo === 'egreso' ? { color: '#E53935' } : { color: '#10B981' }
                        ]}>
                          {m.tipo === 'egreso' ? `-${fmtMoney(m.monto)}` : `+${fmtMoney(m.monto)}`}
                        </Text>
                        <View style={[
                          styles.movementBadge, 
                          m.tipo === 'egreso' ? styles.badgeEgreso : styles.badgeIngreso
                        ]}>
                          <Text style={styles.movementBadgeText}>{m.tipo.toUpperCase()}</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </ScrollView>
                <TouchableOpacity style={styles.primaryButton} onPress={iniciarArqueo}>
                  <Text style={styles.primaryButtonText}>Iniciar Arqueo</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.light.background },
  title: { fontSize: 22, fontWeight: '700', color: Colors.light.text },
  subtitle: { color: '#687076', marginBottom: 14 },
  loadingContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    paddingVertical: 50 
  },
  loadingText: { 
    marginTop: 10, 
    color: '#687076', 
    fontSize: 16 
  },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 18 },
  kpiCard: { 
    flexBasis: '48%', 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    borderRadius: 10, 
    padding: 16, 
    marginBottom: 12, 
    elevation: 2 
  },
  kpiIcon: { 
    width: 44, 
    height: 44, 
    borderRadius: 10, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 12 
  },
  kpiContent: { flex: 1 },
  kpiLabel: { color: '#374151', fontSize: 14 },
  kpiValue: { fontSize: 20, fontWeight: '700', marginTop: 8 },
  kpiSmall: { color: '#9AA4A8', marginTop: 6 },
  columns: { flexDirection: 'row', gap: 16 },
  leftCol: { flex: 1, paddingRight: 8 },
  rightCol: { flex: 1, paddingLeft: 8 },
  formCard: { 
    backgroundColor: '#fff', 
    borderRadius: 10, 
    padding: 16, 
    minHeight: 360, 
    elevation: 2 
  },
  listCard: { 
    backgroundColor: '#fff', 
    borderRadius: 10, 
    padding: 16, 
    minHeight: 360, 
    elevation: 2, 
    justifyContent: 'space-between' 
  },
  cardTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12, color: '#111827' },
  inputLabel: { color: '#374151', marginBottom: 6 },
  input: { 
    backgroundColor: '#fbfcfd', 
    paddingHorizontal: 12, 
    paddingVertical: 10, 
    borderRadius: 8, 
    marginBottom: 12, 
    color: Colors.light.text 
  },
  selectRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  selectOption: { 
    paddingVertical: 8, 
    paddingHorizontal: 12, 
    borderRadius: 8, 
    backgroundColor: '#fff', 
    borderWidth: 1, 
    borderColor: '#eef2f6' 
  },
  selectActive: { backgroundColor: '#12B886' },
  selectText: { color: Colors.light.text },
  selectTextActive: { color: '#fff', fontWeight: '700' },
  primaryButton: { 
    backgroundColor: '#12B886', 
    paddingVertical: 12, 
    borderRadius: 10, 
    alignItems: 'center', 
    marginTop: 8 
  },
  primaryButtonText: { color: '#fff', fontWeight: '700' },
  movementsList: { maxHeight: 300 },
  movementRow: { 
    flexDirection: 'row', 
    paddingVertical: 12, 
    paddingHorizontal: 8, 
    borderRadius: 8, 
    borderWidth: 1, 
    borderColor: '#f1f5f9', 
    backgroundColor: '#fff', 
    marginBottom: 10, 
    alignItems: 'center' 
  },
  movementTitle: { fontSize: 15, fontWeight: '600' },
  movementTime: { color: '#9AA4A8', marginTop: 4 },
  movementEmployee: { color: '#687076', marginTop: 2, fontSize: 12 },
  movementAmount: { fontSize: 16, fontWeight: '700', textAlign: 'right' },
  movementBadge: { marginTop: 6, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  movementBadgeText: { fontSize: 12, fontWeight: '700', color: '#fff' },
  badgeIngreso: { backgroundColor: '#10B981' },
  badgeEgreso: { backgroundColor: '#E53935' },
});