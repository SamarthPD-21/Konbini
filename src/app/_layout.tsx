import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { K } from '@/constants/konbini';

SplashScreen.preventAutoHideAsync();

// Root Stack: the tab group sits at the bottom, category screens are pushed on top of it.
export default function RootLayout() {
  return (
    <ThemeProvider value={DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: K.sumi },
          headerTintColor: K.gold,
          headerTitleStyle: { color: K.paper, fontWeight: '800' },
          contentStyle: { backgroundColor: K.washi },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="category/[id]" options={{ title: 'Category' }} />
      </Stack>
    </ThemeProvider>
  );
}
