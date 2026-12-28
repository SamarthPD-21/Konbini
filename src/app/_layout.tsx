import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import KatanaIntro from '@/components/KatanaIntro';
import { K } from '@/constants/konbini';
import { CartProvider } from '@/context/CartContext';
import { supabase } from '../../utils/supabase';

SplashScreen.preventAutoHideAsync();

// Root Stack: the tab group sits at the bottom, category screens are pushed on top of it.
export default function RootLayout() {
  // Native only: refresh the auth token while the app is in the foreground and pause it in the background.
  // (On web the SDK manages refresh itself.) The listener is removed on cleanup.
  useEffect(() => {
    const client = supabase;
    if (!client || Platform.OS === 'web') return;
    if (AppState.currentState === 'active') client.auth.startAutoRefresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') client.auth.startAutoRefresh();
      else client.auth.stopAutoRefresh();
    });
    return () => {
      subscription.remove();
      client.auth.stopAutoRefresh();
    };
  }, []);

  return (
    <CartProvider>
      <ThemeProvider value={DefaultTheme}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: K.sumi },
            headerTintColor: K.gold,
            headerTitleStyle: { color: K.paper, fontWeight: '800' },
            contentStyle: { backgroundColor: K.washi },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="category/[id]" options={{ title: 'Category' }} />
          <Stack.Screen name="cart" options={{ title: 'カート · Cart' }} />
          <Stack.Screen name="signup" options={{ title: '会員 · Account' }} />
          <Stack.Screen name="profile" options={{ title: 'プロフィール · Profile' }} />
        </Stack>
        <KatanaIntro />
      </ThemeProvider>
    </CartProvider>
  );
}
