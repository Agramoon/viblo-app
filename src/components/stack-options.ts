import type { Stack } from 'expo-router';
import type { ComponentProps } from 'react';
import { Platform } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

type Options = NonNullable<ComponentProps<typeof Stack.Screen>['options']>;

/** Shared header style for every per-tab Stack. */
export const stackScreenOptions: Options = {
  contentStyle: { backgroundColor: Colors.bg },
  headerTintColor: Colors.blueDeep,
  headerTitleStyle: { fontFamily: Fonts.semibold, color: Colors.ink },
  headerLargeTitleStyle: { fontFamily: Fonts.bold, color: Colors.ink },
  headerBackButtonDisplayMode: 'minimal',
};

/**
 * A tab's first screen. iOS: native large title that collapses as you scroll.
 * Android and web: no bar; the screen draws the large title in its content (see TabScreen).
 */
export function tabRootOptions(title: string): Options {
  return Platform.OS === 'ios'
    ? {
        title,
        headerLargeTitleEnabled: true,
        headerLargeTitleShadowVisible: false,
        headerShadowVisible: false,
        // Same colour as the top of the page backdrop (SiteBackdrop), so there is no seam under the title.
        headerStyle: { backgroundColor: Colors.heroTop },
        headerLargeStyle: { backgroundColor: Colors.heroTop },
      }
    : { title, headerShown: false };
}
