import { BricolageGrotesque_400Regular } from '@expo-google-fonts/bricolage-grotesque/400Regular';
import { BricolageGrotesque_500Medium } from '@expo-google-fonts/bricolage-grotesque/500Medium';
import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { DeviceFrame } from '@/components/device-frame';
import { Colors, Studio } from '@/constants/theme';
import { OnboardingProvider, useOnboarding } from '@/lib/onboarding';
import { ProjectsProvider } from '@/lib/projects';
import { SettingsProvider } from '@/lib/settings';

SplashScreen.preventAutoHideAsync();

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: Colors.bg, card: Colors.card, primary: Colors.blueDeep, text: Colors.ink },
};

export default function RootLayout() {
  return (
    <OnboardingProvider>
      <SettingsProvider>
        <ProjectsProvider>
          <Root />
        </ProjectsProvider>
      </SettingsProvider>
    </OnboardingProvider>
  );
}

function Root() {
  const [fontsLoaded, fontError] = useFonts({
    BricolageGrotesque_400Regular,
    BricolageGrotesque_500Medium,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
  });
  const { done } = useOnboarding();
  const ready = (fontsLoaded || !!fontError) && done !== null;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // The splash screen stays up until fonts and the saved onboarding flag are loaded,
  // so the wrong first screen never flashes.
  if (!ready) return null;

  return (
    <ThemeProvider value={theme}>
      <DeviceFrame>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.bg } }}>
          {/* First launch: onboarding only. Once finished it is remembered and never shown again. */}
          <Stack.Protected guard={!done}>
            <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
          </Stack.Protected>
          <Stack.Protected guard={!!done}>
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
            {/* New project: tool input → simulated AI → editor. Slides up over the tabs. */}
            <Stack.Screen name="new/[tool]" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
            {/* The editor: full screen, dark, no tab bar. */}
            <Stack.Screen name="project/[id]" options={{ animation: 'slide_from_right', contentStyle: { backgroundColor: Studio.bg } }} />
          </Stack.Protected>
        </Stack>
      </DeviceFrame>
    </ThemeProvider>
  );
}
