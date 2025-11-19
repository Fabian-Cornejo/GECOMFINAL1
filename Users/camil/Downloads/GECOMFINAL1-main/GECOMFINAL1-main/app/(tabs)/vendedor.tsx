// ...existing code...
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import StatCard from '../../components/StatCard';
import { ThemedText } from '../../components/ui/themed-text';
import { ThemedView } from '../../components/ui/themed-view';
import { Colors } from '../../constants/theme';
import { Empleado, EmpleadosService } from '../../services/empleadosService';

export default function VendedorScreen() {
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [loading, setLoading] = useState(true);
  const [empleadoActual, setEmpleadoActual] = useState<Empleado | null>(null);

  useEffect(() => {
    cargarEmpleados();
  }, []);

  const cargarEmpleados = async () => {
    try {
      setLoading(true);
      console.log('🔄 Cargando empleados desde backend...');
      const data = await EmpleadosService.getAll();
      console.log('✅ Empleados cargados desde BD:', data.length);
      setEmpleados(data);
      
      // Para demo, usar el primer empleado como "empleado actual"
      // En una app real, esto vendría del contexto de autenticación
      if (data.length > 0) {
        setEmpleadoActual(data[0]);
      }
    } catch (error) {
      console.error('❌ Error cargando empleados desde BD:', error);
      console.log('👤 Usando empleado de fallback...');
      
      // Datos de fallback cuando el servidor no responde
      const empleadoFallback = {
        id_empleado: 1,
        nombre: 'María',
        apellido: 'González',
        DNI: '12345678',
        correo: 'maria@fridaindumentaria.com',
        direccion: 'Av. Mitre 123, Capital',
        sucursal: 'Principal',
        rol: 'Vendedora',
        login_usuario: 'maria.gonzalez'
      };
      
      setEmpleados([empleadoFallback]);
      setEmpleadoActual(empleadoFallback);
      
      Alert.alert('Modo Offline', 'Mostrando perfil básico. Conectando al servidor...');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={Colors.light.tint} />
        <ThemedText style={{ marginTop: 10 }}>Cargando datos del empleado...</ThemedText>
      </ThemedView>
    );
  }

  if (!empleadoActual) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ThemedText>No se encontraron datos del empleado</ThemedText>
      </ThemedView>
    );
  }
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={styles.title}>Perfil del Vendedor</ThemedText>

        <View style={styles.card}>
          <Text style={styles.infoText}><Text style={styles.bold}>Nombre Completo:</Text> {empleadoActual.nombre} {empleadoActual.apellido}</Text>
          <Text style={styles.infoText}><Text style={styles.bold}>DNI:</Text> {empleadoActual.DNI}</Text>
          <Text style={styles.infoText}><Text style={styles.bold}>ID Empleado:</Text> {empleadoActual.id_empleado}</Text>
          <Text style={styles.infoText}><Text style={styles.bold}>Email:</Text> {empleadoActual.correo}</Text>
          <Text style={styles.infoText}><Text style={styles.bold}>Sucursal:</Text> {empleadoActual.sucursal}</Text>
                      <Text style={styles.userRole}>Vendedora</Text>
          <Text style={styles.infoText}><Text style={styles.bold}>Usuario:</Text> {empleadoActual.login_usuario}</Text>
          <Text style={styles.infoText}><Text style={styles.bold}>Dirección:</Text> {empleadoActual.direccion}</Text>
        </View>

        <ThemedText type="subtitle" style={styles.subtitle}>Estadísticas del Mes</ThemedText>

        <View style={styles.statsRow}>
          <StatCard title="Ventas Realizadas" value={47} backgroundColor="#ecfdf5" />
          <StatCard title="Total Vendido" value="$125.680" backgroundColor="#eff6ff" />
          <StatCard title="Comisión Ganada" value="$6.284" backgroundColor="#ecfdf5" />
        </View>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: Colors.light.background,
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontWeight: '700',
    fontSize: 26,
    marginBottom: 14,
    color: Colors.light.text,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 18,
    elevation: 3,
    marginBottom: 18,
  },
  bold: {
    fontWeight: '700',
    fontSize: 16,
  },
  infoText: {
    fontSize: 16,
    marginBottom: 6,
    color: '#111827',
  },
  userRole: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
    color: '#059669',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    color: Colors.light.text,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
// ...existing code...