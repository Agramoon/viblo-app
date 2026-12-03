import { BricolageGrotesque_400Regular } from '@expo-google-fonts/bricolage-grotesque/400Regular';
import { BricolageGrotesque_500Medium } from '@expo-google-fonts/bricolage-grotesque/500Medium';
import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import * as Font from 'expo-font';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { DeviceFrame } from '@/components/device-frame';
import { Colors, Studio } from '@/constants/theme';
import { OnboardingProvider, useOnboarding } from '@/lib/onboarding';
import { ProjectsProvider } from '@/lib/projects';
import { SettingsProvider } from '@/lib/settings';

SplashScreen.preventAutoHideAsync();

/** The brand typeface. Icons don't need a font: they ship as vector shapes (see icon.tsx). */
const fonts = {
  BricolageGrotesque_400Regular,
  BricolageGrotesque_500Medium,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
};

/**
 * Loads each font on its own and tries a failed one once more, so one bad download can't
 * take the others down with it. A font that still fails is reported as an error (it shows in
 * the dev server log and the red box) instead of quietly falling back to the system font.
 */
function useAppFonts() {
  const [done, setDone] = useState(() => Object.keys(fonts).every((name) => Font.isLoaded(name)));
  useEffect(() => {
    if (done) return;
    let alive = true;
    const load = (name: string, source: number) =>
      Font.loadAsync({ [name]: source }).catch(() => Font.loadAsync({ [name]: source }));
    Promise.allSettled(Object.entries(fonts).map(([name, source]) => load(name, source))).then((results) => {
      results.forEach((r, i) => {
        if (r.status === 'rejected') console.error(`Font ${Object.keys(fonts)[i]} failed to load:`, r.reason);
      });
      if (alive) setDone(true);
    });
    return () => {
      alive = false;
    };
  }, [done]);
  return done;
}

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: Colors.bg, card: Colors.card, primary: Colors.accent, text: Colors.ink, border: Colors.line },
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
  const fontsReady = useAppFonts();
  const { done } = useOnboarding();
  const ready = fontsReady && done !== null;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // The splash screen stays up until fonts and the saved onboarding flag are loaded,
  // so the wrong first screen never flashes.
  if (!ready) return null;

  return (
    <ThemeProvider value={theme}>
      <DeviceFrame>
        <StatusBar style="light" />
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
