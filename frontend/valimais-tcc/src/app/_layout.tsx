import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useFonts, Roboto_400Regular, Roboto_700Bold } from '@expo-google-fonts/roboto';
import { configurarNotificacoes } from '@/services/notificacoes';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Roboto_400Regular,
    Roboto_700Bold,
  });

  useEffect(() => {
    configurarNotificacoes().catch(() => {});
  }, []);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="bem-vindo" />
      <Stack.Screen name="index" />
      <Stack.Screen name="cadastro" />
      <Stack.Screen name="login" />
      <Stack.Screen name="home" />
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="receitas" />
      <Stack.Screen name="receita-gerada" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="lista" />
      <Stack.Screen name="despensa" />
      <Stack.Screen name="produto-detalhe" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="produto-form" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="scanner" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
