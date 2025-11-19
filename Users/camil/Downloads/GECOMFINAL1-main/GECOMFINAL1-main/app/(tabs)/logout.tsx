import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';

export default function LogoutScreen() {
  const { signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // perform sign out then redirect to login
    signOut();
    router.replace('/login' as any);
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator />
      <Text>Cerrando sesión...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
