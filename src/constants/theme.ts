import { Platform } from 'react-native';

/** Palette and type taken from the landing page's computed styles. */
export const Colors = {
  bg: '#F3F3F5',
  card: '#FFFFFF',
  ink: '#0F0F11',
  ink70: 'rgba(15,15,17,0.7)',
  ink45: 'rgba(15,15,17,0.45)',
  blue: '#3B5BDB',
  blueDeep: '#1941E3',
  blueLight: '#5669FF',
  sky: '#4BB5FF',
  link: '#2B4DEB',
  tint: 'rgba(25,65,227,0.06)',
  pill: '#DCE6F6',
  line: '#E5E7EB',
  dash: 'rgba(15,15,17,0.22)',
  star: '#FFB800',
  bad: '#E5484D',
  good: '#1E9E5A',
} as const;

export const Gradient = {
  button: [Colors.blueDeep, Colors.blueLight] as const,
  sky: [Colors.sky, Colors.blueLight] as const,
  hero: ['#E9EEFF', Colors.bg] as const,
};

export const Fonts = {
  regular: 'BricolageGrotesque_400Regular',
  medium: 'BricolageGrotesque_500Medium',
  semibold: 'BricolageGrotesque_600SemiBold',
  bold: 'BricolageGrotesque_700Bold',
} as const;

export const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 56 } as const;

export const Radius = { card: 16, tile: 12, pill: 50 } as const;

export const MaxContentWidth = 520;

/** Space the tab bar covers at the bottom of a scroll view on each platform. */
export const TabBarInset = Platform.select({ ios: 96, android: 24, default: 112 });

export const SITE_URL = 'https://viblo.ai';
