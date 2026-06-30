import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../contexts/authContexts';
import { Colors } from '../constants/colors';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.background,
          },
          headerTitleStyle: {
            color: Colors.text,
            fontSize: 17,
            fontWeight: '600',
          },
          headerBackTitle: 'Kembali',
          headerBackTitleStyle: {
            fontSize: 17,
          },
          headerTintColor: Colors.primary,
          contentStyle: {
            backgroundColor: Colors.groupedBackground,
          },
        }}
      >
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen 
          name="detail/[id]" 
          options={{ 
            title: 'Detail Laporan',
            headerBackTitle: 'Kembali',
          }} 
        />
      </Stack>
    </AuthProvider>
  );
}