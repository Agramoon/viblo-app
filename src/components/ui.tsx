import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch as SystemSwitch,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Animated, { Easing, interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type Glyph } from '@/components/icon';
import { Colors, Fonts, Gradient, Radius, SectionHeaderText, SITE_URL, Spacing, Studio, WebTabBarHeight } from '@/constants/theme';
import { haptic, type HapticKind } from '@/lib/haptics';

/** Opens a viblo.ai page in the in-app browser (Safari view controller on iOS). */
export function openSite(path = '') {
  haptic.light();
  return WebBrowser.openBrowserAsync(SITE_URL + path, {
    controlsColor: Colors.blueDeep,
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
  });
}

/* ---------- Switch: the iPhone switch everywhere ---------- */

const SWITCH_W = 51;
const SWITCH_H = 31;
const THUMB = 27;

/**
 * iPhone uses the system switch. Android and web draw the same iOS-style switch (pill track,
 * round white thumb with a soft shadow, brand blue when on) instead of the Material one.
 */
export function Switch({
  value,
  onValueChange,
  trackOff = 'rgba(120,120,128,0.32)',
  accessibilityLabel,
}: {
  value: boolean;
  onValueChange: (v: boolean) => void;
  trackOff?: string;
  accessibilityLabel?: string;
}) {
  if (Platform.OS === 'ios') {
    return (
      <SystemSwitch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: Colors.blueDeep, false: trackOff }}
        ios_backgroundColor={trackOff}
        accessibilityLabel={accessibilityLabel}
      />
    );
  }
  return <DrawnSwitch value={value} onValueChange={onValueChange} trackOff={trackOff} accessibilityLabel={accessibilityLabel} />;
}

function DrawnSwitch({ value, onValueChange, trackOff, accessibilityLabel }: { value: boolean; onValueChange: (v: boolean) => void; trackOff: string; accessibilityLabel?: string }) {
  const on = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    on.set(withTiming(value ? 1 : 0, { duration: 220, easing: Easing.out(Easing.cubic) }));
  }, [value, on]);
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(on.get(), [0, 1], [trackOff, Colors.blueDeep]) }));
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: on.get() * (SWITCH_W - THUMB - 4) }] }));
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      onPress={() => onValueChange(!value)}>
      <Animated.View style={[styles.switchTrack, track]}>
        <Animated.View style={[styles.switchThumb, thumb]} />
      </Animated.View>
    </Pressable>
  );
}

/* ---------- Text ---------- */

type Variant = 'display' | 'h2' | 'h3' | 'largeTitle' | 'cardTitle' | 'body' | 'small' | 'label';

const variantStyle: Record<Variant, TextStyle> = {
  display: { fontFamily: Fonts.bold, fontSize: 34, lineHeight: 39, letterSpacing: -0.5, color: Colors.ink, textTransform: 'uppercase' },
  h2: { fontFamily: Fonts.bold, fontSize: 28, lineHeight: 32, letterSpacing: -1.2, color: Colors.ink, textTransform: 'uppercase' },
  h3: { fontFamily: Fonts.bold, fontSize: 19, lineHeight: 23, letterSpacing: -0.6, color: Colors.ink, textTransform: 'uppercase' },
  largeTitle: { fontFamily: Fonts.bold, fontSize: 34, lineHeight: 41, letterSpacing: -0.6, color: Colors.ink },
  cardTitle: { fontFamily: Fonts.semibold, fontSize: 18, lineHeight: 23, color: Colors.ink },
  body: { fontFamily: Fonts.regular, fontSize: 15, lineHeight: 22, color: Colors.ink70 },
  small: { fontFamily: Fonts.regular, fontSize: 13, lineHeight: 18, color: Colors.ink70 },
  label: { fontFamily: Fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.5, color: Colors.ink, textTransform: 'uppercase' },
};

export function T({ variant = 'body', center, style, ...rest }: TextProps & { variant?: Variant; center?: boolean }) {
  return <Text {...rest} style={[variantStyle[variant], center && styles.center, style]} />;
}

/**
 * The heading above a group of things (a shelf of tools, a list of settings, a panel section).
 * Every section in the app uses this, so they all match. `tone` is the surface it sits on.
 */
export function SectionHeader({ children, tone = 'light', style }: { children: string; tone?: 'light' | 'dark'; style?: StyleProp<TextStyle> }) {
  return (
    <Text accessibilityRole="header" style={[SectionHeaderText, { color: tone === 'dark' ? '#fff' : Colors.ink }, style]}>
      {children}
    </Text>
  );
}

/* ---------- Touch: haptic tick and a small squeeze, the same on every phone ---------- */

export function Tap({
  style,
  onPress,
  haptic: kind = 'light',
  ...rest
}: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; haptic?: HapticKind | false }) {
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      onPress={(e) => {
        if (kind) haptic[kind]();
        onPress?.(e);
      }}
      style={({ pressed }) => [style, pressed && styles.pressed]}
    />
  );
}

/* ---------- Buttons ---------- */

const buttonSizes = {
  lg: { height: 54, pad: 26, font: 17, icon: 18, gap: 8 },
  md: { height: 46, pad: 20, font: 15.5, icon: 16, gap: 7 },
  sm: { height: 38, pad: 16, font: 14.5, icon: 15, gap: 6 },
} as const;

/**
 * Every button in the app.
 *  - primary: the one main action on a screen. Brand gradient with a soft blue glow.
 *  - soft:    a quieter second action on light screens.
 *  - dark:    a second action on the dark editor.
 * Disabled buttons turn flat and pale instead of grey; `onDark` picks the right pale for dark screens.
 */
export function Button({
  label,
  onPress,
  glyph,
  variant = 'primary',
  size = 'lg',
  disabled,
  onDark,
  style,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  glyph?: Glyph;
  variant?: 'primary' | 'soft' | 'dark';
  size?: keyof typeof buttonSizes;
  disabled?: boolean;
  onDark?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const z = buttonSizes[size];
  const radius = z.height / 2;
  const gradient = variant === 'primary' && !disabled;
  const flat = disabled
    ? onDark || variant === 'dark'
      ? 'rgba(255,255,255,0.10)'
      : 'rgba(25,65,227,0.08)'
    : variant === 'dark'
      ? Studio.raised
      : 'rgba(25,65,227,0.09)';
  // Disabled labels stay readable (about 6:1 on their fill); the flat fill and missing glow are what say "not yet".
  const color = disabled
    ? onDark || variant === 'dark'
      ? 'rgba(255,255,255,0.72)'
      : '#4A5683'
    : variant === 'soft'
      ? Colors.blueDeep
      : '#fff';
  return (
    <Tap
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      style={[styles.button, { height: z.height, borderRadius: radius }, gradient && styles.buttonGlow, style]}>
      {gradient ? (
        <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[StyleSheet.absoluteFill, { borderRadius: radius }]} />
      ) : (
        <View style={[StyleSheet.absoluteFill, { borderRadius: radius, backgroundColor: flat }]} />
      )}
      <View style={[styles.buttonRow, { paddingHorizontal: z.pad, gap: z.gap }]}>
        {glyph ? <Icon glyph={glyph} size={z.icon} color={color} /> : null}
        <Text style={[styles.buttonLabel, { fontSize: z.font, color }]} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </Tap>
  );
}

/** A primary button centred in its row (onboarding, empty states). */
export function GradientButton({ label, onPress, size = 'lg', style }: { label: string; onPress: () => void; size?: 'sm' | 'lg'; style?: StyleProp<ViewStyle> }) {
  return <Button label={label} onPress={onPress} size={size} style={[styles.buttonCentered, style]} />;
}

/* ---------- Screens ---------- */

/**
 * Scrollable tab screen. The ScrollView is the screen's first child so iOS can collapse the
 * large title, adjust for the tab bar, and scroll to top when the tab is tapped again.
 * On iOS the native header shows the large title; elsewhere it is drawn in the content.
 */
export function TabScreen({
  title,
  subtitle,
  children,
  background = Colors.bg,
  decoration,
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  background?: string;
  /** Dashed curves and dots beside the title. Only where the title is drawn in the page (not under the iOS title bar). */
  decoration?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const ios = Platform.OS === 'ios';
  return (
    <>
    <ScrollView
      style={{ flex: 1, backgroundColor: background }}
      // The backdrop is drawn from the very top of the content, behind everything else.
      contentInsetAdjustmentBehavior={ios ? 'automatic' : 'never'}
      showsVerticalScrollIndicator={false}
      // A tap on a button while the keyboard is up should press it, not just close the keyboard.
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={{
        paddingTop: ios ? 0 : insets.top,
        paddingBottom: ios ? Spacing.lg : insets.bottom + WebTabBarHeight + Spacing.lg,
      }}>
      <SiteBackdrop />
      {decoration && title && !ios ? <TitleDecoration top={insets.top} /> : null}
      {title && !ios ? (
        <T variant="largeTitle" style={styles.largeTitle} accessibilityRole="header">
          {title}
        </T>
      ) : null}
      {subtitle ? <T style={styles.subtitle}>{subtitle}</T> : null}
      {children}
    </ScrollView>
    {/* Without a native header (Android, web), fade content out under the status bar.
        A sibling after the ScrollView, so the ScrollView stays the screen's first child. */}
    {title && !ios ? (
      <LinearGradient
        pointerEvents="none"
        // Solid behind the clock and island, then a short fade, so scrolled text never shows through them.
        colors={[Colors.heroTop, Colors.heroTop, 'rgba(233,238,255,0)']}
        locations={[0, 0.72, 1]}
        style={[styles.statusFade, { height: insets.top + 16 }]}
      />
    ) : null}
    </>
  );
}

/* Line and dot styles measured on viblo.ai (a 1.5 px grey-blue line in 10-on / 13-off dashes,
   16 px blue dots with a soft 6 px halo), drawn a little smaller at phone scale. */
const TRACK = '#ACBDC7';
const LINE = 1.25;
const DASH = 7;
const GAP = 8;
const DOT = 11;
const HALO = 4;
const DOT_BOX = DOT + 2 * HALO;

/**
 * The decoration lives in one small box: the empty space to the right of a page's large title,
 * below the status bar and above the first card. Nothing is drawn outside it, so a line can
 * never cross a title, a control, a step bar or a card.
 */
const DECOR_WIDTH = 240;
const DECOR_HEIGHT = 61;

/**
 * Two big circles, mostly outside the box, so only two crossing curves show (box coordinates).
 * Both come in through the top, where the status-bar fade softens them, and leave through the
 * bottom (under the first card) or the screen edge. Neither touches the left side, by the title.
 */
const RING_A = { size: 300, left: 100, top: -220 };
const RING_B = { size: 580, left: -30, top: -530 };

type Dash = { left: number; top: number; rotate: string };

/**
 * A border with `borderStyle: 'dashed'` gives tiny, faint dashes that differ per platform. So
 * each dash is its own small bar, placed on the circle and turned to follow it: same length,
 * gap and sharpness everywhere. Only the dashes inside the box are kept.
 */
function ringDashes({ size, left, top }: { size: number; left: number; top: number }): Dash[] {
  const r = size / 2;
  const cx = left + r;
  const cy = top + r;
  const count = Math.round((2 * Math.PI * r) / (DASH + GAP));
  const dashes: Dash[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * 2 * Math.PI;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    if (x < -DASH || x > DECOR_WIDTH + DASH || y < -DASH || y > DECOR_HEIGHT + DASH) continue;
    dashes.push({ left: x - DASH / 2, top: y - LINE / 2, rotate: `${(angle * 180) / Math.PI + 90}deg` });
  }
  return dashes;
}

const DASHES = [...ringDashes(RING_A), ...ringDashes(RING_B)];

/** One full trip of a dot around its circle, as on viblo.ai (its "rotator" rings spin once every 40 s). */
const ORBIT_MS = 40000;

/**
 * Blue dots travelling along one of the dashed circles. The dots sit on an invisible ring the
 * same size as the circle, and the ring turns slowly, so each dot follows the dashed line.
 * Several dots are spread around the ring so one is usually inside the box.
 */
function Orbit({ size, left, top, count, phase, reverse }: { size: number; left: number; top: number; count: number; phase: number; reverse?: boolean }) {
  const turn = useSharedValue(0);
  const still = useReducedMotion();

  useEffect(() => {
    if (still) return;
    turn.set(withRepeat(withTiming(1, { duration: ORBIT_MS, easing: Easing.linear }), -1, false));
  }, [still, turn]);

  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${(reverse ? -360 : 360) * turn.get()}deg` }] }));
  const r = size / 2;

  return (
    <Animated.View style={[styles.orbit, { left, top, width: size, height: size }, spin]}>
      {Array.from({ length: count }, (_, i) => {
        const angle = phase + (i / count) * 2 * Math.PI;
        return <Dot key={i} style={{ left: r + r * Math.cos(angle) - DOT_BOX / 2, top: r + r * Math.sin(angle) - DOT_BOX / 2 }} />;
      })}
    </Animated.View>
  );
}

/**
 * The dashed curves and travelling dots from the viblo.ai hero, in the free corner beside the
 * page title. `top` is where the title row starts (just under the status bar). With "reduce
 * motion" on, the dots stay still.
 */
export function TitleDecoration({ top }: { top: number }) {
  return (
    <View pointerEvents="none" style={[styles.decor, { top }]}>
      {DASHES.map((d, i) => (
        <View key={i} style={[styles.dash, { left: d.left, top: d.top, transform: [{ rotate: d.rotate }] }]} />
      ))}
      <Orbit {...RING_A} count={8} phase={0.4} />
      <Orbit {...RING_B} count={12} phase={1.1} reverse />
    </View>
  );
}

/** The soft lavender wash from the top of viblo.ai, behind the top of every light screen. It scrolls with the page. */
export function SiteBackdrop() {
  return <LinearGradient pointerEvents="none" colors={Gradient.hero} style={styles.backdrop} />;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionHeading({ title, subtitle, kicker }: { title: string; subtitle?: string; kicker?: string }) {
  return (
    <View style={styles.sectionHeading}>
      {kicker ? (
        <T variant="label" center style={styles.kicker}>
          {kicker}
        </T>
      ) : null}
      <T variant="h2" center accessibilityRole="header">
        {title}
      </T>
      {subtitle ? (
        <T center style={{ marginTop: Spacing.sm }}>
          {subtitle}
        </T>
      ) : null}
    </View>
  );
}

/* ---------- Small pieces ---------- */

/**
 * The Viblo logo (mark and wordmark), as on viblo.ai. The image is made from
 * assets/images/viblo-logo.svg by scripts/make-icons.py. `size` is the height in points.
 */
export function Logo({ size = 22 }: { size?: number }) {
  const height = size * 1.2;
  return (
    <Image
      source={require('@/assets/images/logo.png')}
      style={{ height, width: (height * 900) / 212 }}
      contentFit="contain"
      accessibilityRole="header"
      accessibilityLabel="Viblo"
    />
  );
}

export function Stars({ size = 14 }: { size?: number }) {
  return (
    <Text style={{ color: Colors.star, fontSize: size, letterSpacing: 1 }} accessibilityLabel="5 out of 5 stars">
      ★★★★★
    </Text>
  );
}

/** Disclosure arrow drawn with borders so it looks the same in every font. */
export function Chevron({ color = 'rgba(60,60,67,0.3)' }: { color?: string }) {
  return <View style={[styles.chevron, { borderColor: color }]} />;
}

/** A blue dot inside a soft halo, as on viblo.ai. `style` places the halo's top-left corner. */
export function Dot({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.dotHalo, style]}>
      <View style={styles.dot} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  // A small squeeze, so every tap feels like pressing something.
  pressed: { opacity: 0.88, transform: [{ scale: 0.97 }] },
  switchTrack: { width: SWITCH_W, height: SWITCH_H, borderRadius: SWITCH_H / 2, padding: 2, justifyContent: 'center' },
  switchThumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: '#fff',
    boxShadow: '0 3px 8px rgba(0,0,0,0.15), 0 1px 1px rgba(0,0,0,0.16)',
  },
  largeTitle: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 4 },
  statusFade: { position: 'absolute', top: 0, left: 0, right: 0 },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, height: 340 },
  decor: { position: 'absolute', right: 0, width: DECOR_WIDTH, height: DECOR_HEIGHT, overflow: 'hidden' },
  dash: { position: 'absolute', width: DASH, height: LINE, borderRadius: 1, backgroundColor: TRACK },
  orbit: { position: 'absolute' },
  subtitle: { paddingHorizontal: 16, marginTop: 2, marginBottom: Spacing.sm },
  sectionHeading: { marginTop: Spacing.xxl, marginBottom: Spacing.lg, paddingHorizontal: Spacing.lg },
  kicker: { color: Colors.link, fontSize: 11, marginBottom: Spacing.sm },
  card: { backgroundColor: Colors.card, borderRadius: Radius.card, padding: 18, overflow: 'hidden' },
  button: { alignItems: 'center', justifyContent: 'center' },
  buttonGlow: { boxShadow: '0 6px 16px rgba(25,65,227,0.30)' },
  buttonRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  buttonLabel: { fontFamily: Fonts.semibold, letterSpacing: -0.2 },
  buttonCentered: { alignSelf: 'center', minWidth: 180 },
  chevron: { width: 9, height: 9, borderTopWidth: 2, borderRightWidth: 2, transform: [{ rotate: '45deg' }], marginRight: 4 },
  dotHalo: {
    position: 'absolute',
    width: DOT_BOX,
    height: DOT_BOX,
    borderRadius: DOT_BOX / 2,
    backgroundColor: 'rgba(59,91,219,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: Colors.blue },
});
