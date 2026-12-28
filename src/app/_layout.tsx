import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import CartCountBadge from '@/components/CartCountBadge';
import KatanaIntro from '@/components/KatanaIntro';
import { K } from '@/constants/konbini';
import { CartProvider } from '@/context/CartContext';

SplashScreen.preventAutoHideAsync();

// Root Stack: the tab group sits at the bottom, category screens are pushed on top of it.
export default function RootLayout() {
  return (
    <CartProvider>
      <ThemeProvider value={DefaultTheme}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: K.sumi },
            headerTintColor: K.gold,
            headerTitleStyle: { color: K.paper, fontWeight: '800' },
            contentStyle: { backgroundColor: K.washi },
            headerRight: () => <CartCountBadge />,
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="category/[id]" options={{ title: 'Category' }} />
        </Stack>
        <KatanaIntro />
      </ThemeProvider>
    </CartProvider>
  );
}
