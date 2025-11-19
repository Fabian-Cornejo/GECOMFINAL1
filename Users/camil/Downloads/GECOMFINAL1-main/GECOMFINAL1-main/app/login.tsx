import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Button, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from './auth/AuthContext';

export default function LoginScreen() {
  const [name, setName] = useState('');
  const [role, setRole] = useState<'seller' | 'admin'>('seller');
  const router = useRouter();
  const { signIn } = useAuth();

  function submit() {
    if (!name) return;
    signIn({ name, role });
    // Redirect to the seller dashboard (vendedor). '/' no longer exists.
    router.replace('/vendedor' as any);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.appTitle}>GECOM</Text>
      <Text style={styles.subtitle}>Sistema de Gestión</Text>
      <TextInput
        placeholder="Nombre"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />

              <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.button, styles.vendedorButton]}
            onPress={() => handleLogin('vendedor')}
          >
            <Text style={styles.buttonText}>Vendedor</Text>
          </TouchableOpacity>
        </View>

      <Button title="Entrar" onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
  },
  appTitle: {
    fontSize: 48,
    fontWeight: '300',
    marginBottom: 16,
    textAlign: 'center',
    color: '#2c3e50',
    letterSpacing: 4,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 40,
    textAlign: 'center',
    fontWeight: '400',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 6,
    marginBottom: 12,
  },
  roleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  roleButton: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    marginHorizontal: 6,
  },
  roleActive: {
    backgroundColor: '#e6f7ff',
    borderColor: '#66c2ff',
  },
});
