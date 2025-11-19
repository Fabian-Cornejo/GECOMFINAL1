// ...existing code...
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Drawer } from 'expo-router/drawer';
import React, { useEffect } from 'react';
import { Text } from 'react-native';
// import { Button } from 'react-native'; // removed - logout is in the drawer menu
import { useAuth } from '../auth/AuthContext';

const _Text: any = Text;
_Text.defaultProps = _Text.defaultProps || {};
if (Array.isArray(_Text.defaultProps.style)) {
  _Text.defaultProps.style = [..._Text.defaultProps.style, { fontSize: 17 }];
} else {
  _Text.defaultProps.style = [_Text.defaultProps.style, { fontSize: 17 }];
}

function InnerDrawer() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      // Defer navigation to the next tick to avoid "attempted to navigate before mounting"
      const t = setTimeout(() => {
        try {
          router.replace('/login' as any);
        } catch (e) {
          // ignore navigation errors during mount
        }
      }, 50);
      return () => clearTimeout(t);
    }
  }, [user]);

  // headerRight removed because logout exists in the drawer (avoid duplicate)
  return (
     <Drawer
      screenOptions={{
        headerShown: true,
        drawerActiveTintColor: '#10b981',
        // light mint background for active item to match Figma
        drawerActiveBackgroundColor: '#e6fbf3',
        // label style (reducido desde 18 -> 16)
        drawerLabelStyle: { fontSize: 16, marginLeft: -8 },
        drawerStyle: { paddingTop: 8 },
        headerTitleStyle: { fontSize: 20 }, // headers más grandes en toda la app
      }}
    >
      {/* Perfil del vendedor */}
      <Drawer.Screen
        name="vendedor"
        options={{
          title: 'Perfil del Vendedor',
          drawerIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="person-outline" color={color} size={size} />
          ),
        }}
      />

      {/* Módulo de ventas */}
      <Drawer.Screen
        name="ventas"
        options={{
          title: 'Módulo de Ventas',
          drawerIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="cart-outline" color={color} size={size} />
          ),
        }}
      />
      {/* Arqueo de caja */}
      <Drawer.Screen
        name="arqueo"
        options={{
          title: 'Arqueo de Caja',
          drawerIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="cash-outline" color={color} size={size} />
          ),
        }}
      />

      {/* Clientes */}
      <Drawer.Screen
        name="clientes"
        options={{
          title: 'Módulo de Clientes',
          drawerIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="people-outline" color={color} size={size} />
          ),
        }}
      />

      {/* Stock / Insumos */}
      <Drawer.Screen
        name="stock"
        options={{
          title: 'Consulta de Stock',
          drawerIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="cube-outline" color={color} size={size} />
          ),
        }}
      />

      {/* Pedidos de Insumos */}
      <Drawer.Screen
        name="pedidos"
        options={{
          title: 'Pedidos de Insumos',
          drawerIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="clipboard-outline" color={color} size={size} />
          ),
        }}
      />

      {/* Hide duplicate and unwanted files */}
      <Drawer.Screen
        name="pedidos_nuevo"
        options={{
          drawerItemStyle: { display: 'none' },
        }}
      />
      <Drawer.Screen
        name="pedidos_new"
        options={{
          drawerItemStyle: { display: 'none' },
        }}
      />
      <Drawer.Screen
        name="ventas/nueva"
        options={{
          drawerItemStyle: { display: 'none' },
        }}
      />
      <Drawer.Screen
        name="ventas/listado"
        options={{
          drawerItemStyle: { display: 'none' },
        }}
      />
      <Drawer.Screen
        name="ventas/pedidos"
        options={{
          drawerItemStyle: { display: 'none' },
        }}
      />
      <Drawer.Screen
        name="index"
        options={{
          drawerItemStyle: { display: 'none' },
        }}
      />
      <Drawer.Screen
        name="explore"
        options={{
          drawerItemStyle: { display: 'none' },
        }}
      />

      {/* Logout debe ir al final */}
      <Drawer.Screen
        name="logout"
        options={{
          title: 'Cerrar Sesión',
          drawerIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="log-out-outline" color={color} size={size} />
          ),
        }}
      />
    </Drawer>
  );
}

export default function RootLayout() {
  return <InnerDrawer />;
}
// ...existing code...