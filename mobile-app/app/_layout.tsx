import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '../src/store/authStore';

export default function RootLayout() {
  const { loadStoredAuth } = useAuthStore();

  useEffect(() => {
    loadStoredAuth();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor="#1E3A5F" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="product/[id]"
            options={{
              headerShown: true,
              headerTitle: 'Product Details',
              headerStyle: { backgroundColor: '#1E3A5F' },
              headerTintColor: '#fff',
            }}
          />
          <Stack.Screen
            name="product/add"
            options={{
              headerShown: true,
              headerTitle: 'Add Product',
              headerStyle: { backgroundColor: '#1E3A5F' },
              headerTintColor: '#fff',
            }}
          />
          <Stack.Screen
            name="product/edit"
            options={{
              headerShown: true,
              headerTitle: 'Edit Product',
              headerStyle: { backgroundColor: '#1E3A5F' },
              headerTintColor: '#fff',
            }}
          />
          <Stack.Screen
            name="stock/entry"
            options={{
              headerShown: true,
              headerTitle: 'Stock Entry (IN)',
              headerStyle: { backgroundColor: '#10B981' },
              headerTintColor: '#fff',
            }}
          />
          <Stack.Screen
            name="stock/exit"
            options={{
              headerShown: true,
              headerTitle: 'Stock Exit (OUT)',
              headerStyle: { backgroundColor: '#EF4444' },
              headerTintColor: '#fff',
            }}
          />
          <Stack.Screen
            name="scanner"
            options={{
              headerShown: true,
              headerTitle: 'Scan Product',
              headerStyle: { backgroundColor: '#1E3A5F' },
              headerTintColor: '#fff',
              presentation: 'modal',
            }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
