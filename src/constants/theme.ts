/**
 * The palette of the new viblo.ai: deep navy pages, slate surfaces, white type, and one blue glow.
 * `blueDeep` fills the main action; `accent` is the lighter blue for small text and icons, which
 * stays readable on dark. Greys are the site's slate tones.
 */
export const Colors = {
  bg: '#0D121E',
  heroTop: '#0D121E',
  card: '#151C2B',
  ink: '#FFFFFF',
  ink70: 'rgba(255,255,255,0.72)',
  ink45: 'rgba(255,255,255,0.45)',
  secondary: 'rgba(203,213,225,0.82)',
  tertiary: 'rgba(203,213,225,0.5)',
  separator: 'rgba(255,255,255,0.09)',
  fill: 'rgba(255,255,255,0.07)',
  blue: '#3B5BDB',
  blueDeep: '#1941E3',
  blueLight: '#5669FF',
  accent: '#7C93FF',
  sky: '#4BB5FF',
  link: '#7C93FF',
  tint: 'rgba(86,105,255,0.16)',
  pill: '#1E293B',
  line: '#1E293B',
  dash: 'rgba(255,255,255,0.22)',
  star: '#FFB800',
  bad: '#FF6B6B',
} as const;

/**
 * The site's blue glow, as three solid stops down the top of a screen (sky blue laid over the
 * page colour at 34%, 10% and 0%). Used once, behind the idea box on Create.
 */
export const Glow = ['#093D6B', '#093D6B', '#0C1F35', '#0D121E'] as const;
export const GlowStops = [0, 0.18, 0.6, 1] as const;

/** The editor sits one step deeper than the pages, so the video is the brightest thing on screen. */
export const Studio = {
  bg: '#0A0E18',
  surface: '#131A29',
  raised: '#1E293B',
  line: 'rgba(255,255,255,0.10)',
  dim: 'rgba(255,255,255,0.6)',
  faint: 'rgba(255,255,255,0.4)',
} as const;

export const Gradient = {
  button: [Colors.blueDeep, Colors.blueLight] as const,
  sky: [Colors.sky, Colors.blueLight] as const,
  hero: [Colors.heroTop, Colors.bg] as const,
};

/** Bricolage Grotesque: large titles and hero text only. Everything else is the system font. */
export const Fonts = {
  regular: 'BricolageGrotesque_400Regular',
  medium: 'BricolageGrotesque_500Medium',
  semibold: 'BricolageGrotesque_600SemiBold',
  bold: 'BricolageGrotesque_700Bold',
} as const;

/** System font weights (SF Pro on iPhone, Roboto on Android). Spread into a style: `...Font.semibold`. */
export const Font = {
  regular: { fontWeight: '400' },
  medium: { fontWeight: '500' },
  semibold: { fontWeight: '600' },
  bold: { fontWeight: '700' },
} as const;

/**
 * The type scale. Two display roles in Bricolage, the rest in the system font.
 * Colour is not part of a role; add it where the text is used.
 */
export const Type = {
  largeTitle: { fontFamily: Fonts.bold, fontSize: 34, lineHeight: 41, letterSpacing: -0.6 },
  hero: { fontFamily: Fonts.semibold, fontSize: 28, lineHeight: 33, letterSpacing: -0.5 },
  title: { ...Font.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  section: { ...Font.semibold, fontSize: 20, lineHeight: 25, letterSpacing: -0.3 },
  headline: { ...Font.semibold, fontSize: 17, lineHeight: 22, letterSpacing: -0.2 },
  body: { ...Font.regular, fontSize: 16, lineHeight: 22 },
  subhead: { ...Font.regular, fontSize: 15, lineHeight: 20 },
  footnote: { ...Font.regular, fontSize: 13, lineHeight: 18 },
  caption: { ...Font.medium, fontSize: 12, lineHeight: 16 },
} as const;

/** The one section-header style for the whole app: sentence case, system semibold. */
export const SectionHeaderText = Type.section;

export const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 56 } as const;

/** Corners: small tiles 12, cards 20, the hero box 28, buttons fully round. */
export const Radius = { tile: 12, card: 20, hero: 28, pill: 50 } as const;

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
