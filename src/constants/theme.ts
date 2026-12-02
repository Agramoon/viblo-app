/** Palette and type taken from the viblo.ai landing page's computed styles. */
export const Colors = {
  bg: '#F3F3F5',
  heroTop: '#E9EEFF',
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
} as const;

/**
 * The editor ("studio") is dark so the video is the brightest thing on screen. These are the
 * site's blue pushed almost to black, so the dark screens still belong to the same brand.
 */
export const Studio = {
  bg: '#080A18',
  surface: '#0F1330',
  raised: '#1A2046',
  line: 'rgba(255,255,255,0.10)',
  dim: 'rgba(255,255,255,0.6)',
  faint: 'rgba(255,255,255,0.4)',
} as const;

export const Gradient = {
  button: [Colors.blueDeep, Colors.blueLight] as const,
  sky: [Colors.sky, Colors.blueLight] as const,
  hero: [Colors.heroTop, Colors.bg] as const,
};

export const Fonts = {
  regular: 'BricolageGrotesque_400Regular',
  medium: 'BricolageGrotesque_500Medium',
  semibold: 'BricolageGrotesque_600SemiBold',
  bold: 'BricolageGrotesque_700Bold',
} as const;

/**
 * The one section-header style for the whole app: heavy, tight and upper case, like the
 * headings on viblo.ai. Use it through <SectionHeader> in components/ui, which adds the colour.
 */
export const SectionHeaderText = {
  fontFamily: Fonts.bold,
  fontSize: 16,
  lineHeight: 20,
  letterSpacing: -0.4,
  textTransform: 'uppercase',
} as const;

export const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 56 } as const;

export const Radius = { card: 18, tile: 12, pill: 50 } as const;

/**
 * Design target: iPhone 18 Pro, portrait.
 * 402 × 874 pt @3x (2622 × 1206 px, Apple spec page). Safe areas 62 / 34 pt are third-party
 * figures (screens.guide) and match the iPhone 17 Pro. Island width is an estimate from a
 * pre-launch measurement (13.49 mm at 460 ppi); its height is assumed unchanged from the 17 Pro.
 * Used only to draw the web preview frame — native builds read the real values from the device.
 */
export const Device = {
  name: 'iPhone 18 Pro',
  width: 402,
  height: 874,
  insetTop: 62,
  insetBottom: 34,
  islandWidth: 81,
  islandHeight: 37,
  islandTop: 11,
  cornerRadius: 55,
} as const;

/** Height of the floating tab bar drawn in the web preview (iOS draws its own). */
export const WebTabBarHeight = 64;

export const SITE_URL = 'https://viblo.ai';
