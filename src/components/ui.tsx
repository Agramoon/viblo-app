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
import Animated, { Easing, interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type Glyph } from '@/components/icon';
import { Colors, Font, Glow, GlowStops, Gradient, Radius, SectionHeaderText, SITE_URL, Spacing, Studio, Type, WebTabBarHeight } from '@/constants/theme';
import { haptic, type HapticKind } from '@/lib/haptics';

/** Opens a viblo.ai page in the in-app browser (Safari view controller on iOS). */
export function openSite(path = '') {
  haptic.light();
  return WebBrowser.openBrowserAsync(SITE_URL + path, {
    controlsColor: Colors.accent,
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
  trackOff = 'rgba(120,120,128,0.4)',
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
  display: { ...Type.hero, color: Colors.ink },
  h2: { ...Type.hero, color: Colors.ink },
  h3: { ...Type.title, color: Colors.ink },
  largeTitle: { ...Type.largeTitle, color: Colors.ink },
  cardTitle: { ...Type.headline, color: Colors.ink },
  body: { ...Type.body, color: Colors.secondary },
  small: { ...Type.footnote, color: Colors.secondary },
  label: { ...Type.footnote, ...Font.semibold, color: Colors.secondary },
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
  md: { height: 46, pad: 20, font: 16, icon: 16, gap: 7 },
  sm: { height: 38, pad: 16, font: 15, icon: 15, gap: 6 },
} as const;

/**
 * Every button in the app.
 *  - primary: the one main action on a screen. The site's blue-to-indigo fill.
 *  - soft:    a quieter second action on light screens.
 *  - dark:    a second action on the dark editor.
 * Disabled buttons turn flat and pale. (`onDark` is kept for callers; every screen is dark now.)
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
  // Quiet buttons are glass: a faint white fill with a hairline edge, as on viblo.ai.
  const flat = disabled ? 'rgba(255,255,255,0.08)' : variant === 'dark' ? Studio.raised : 'rgba(255,255,255,0.06)';
  // Disabled labels stay readable; the flat fill and missing glow are what say "not yet".
  const color = disabled ? 'rgba(255,255,255,0.6)' : '#fff';
  const glass = variant === 'soft' && !disabled;
  return (
    <Tap
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      // Small buttons are 38 pt tall; the extra touch area brings them past 44.
      hitSlop={size === 'sm' ? 4 : undefined}
      style={[styles.button, { height: z.height, borderRadius: radius }, gradient && size === 'lg' && styles.buttonGlow, style]}>
      {gradient ? (
        <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[StyleSheet.absoluteFill, { borderRadius: radius }]} />
      ) : (
        <View style={[StyleSheet.absoluteFill, { borderRadius: radius, backgroundColor: flat }, glass && styles.buttonGlass]} />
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
  glow,
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  background?: string;
  /** The site's blue glow down the top of the screen. It stays put while the content scrolls over it. */
  glow?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const ios = Platform.OS === 'ios';
  const glowLayer = glow ? <LinearGradient pointerEvents="none" colors={Glow} locations={GlowStops} style={styles.glow} /> : null;
  const scroll = (
    <ScrollView
      // With a glow on Android and web, the page colour and glow sit behind a see-through list.
      style={[styles.flex, (ios || !glow) && { backgroundColor: background }]}
      contentInsetAdjustmentBehavior={ios ? 'automatic' : 'never'}
      showsVerticalScrollIndicator={false}
      // A tap on a button while the keyboard is up should press it, not just close the keyboard.
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={{
        paddingTop: ios ? 0 : insets.top,
        paddingBottom: ios ? Spacing.lg : insets.bottom + WebTabBarHeight + Spacing.lg,
      }}>
      {/* iPhone: the glow starts under the system title bar (same colour) and scrolls with the page. */}
      {ios ? glowLayer : null}
      {title && !ios ? (
        <T variant="largeTitle" style={styles.largeTitle} accessibilityRole="header">
          {title}
        </T>
      ) : null}
      {subtitle ? <T style={styles.subtitle}>{subtitle}</T> : null}
      {children}
    </ScrollView>
  );
  // iPhone: the ScrollView must be the screen's first child (large title, tab bar, scroll to top).
  if (ios) return scroll;
  return (
    <View style={{ flex: 1, backgroundColor: background }}>
      {/* The glow stays put while the content scrolls over it. */}
      {glowLayer}
      {scroll}
      {/* No system title bar here, so fade content out under the status bar. */}
      {title ? (
        <LinearGradient
          pointerEvents="none"
          // Solid behind the clock and island, then a short fade, so scrolled text never shows through them.
          colors={glow ? [Glow[0], Glow[0], 'rgba(9,61,107,0)'] : [Colors.bg, Colors.bg, 'rgba(13,18,30,0)']}
          locations={[0, 0.72, 1]}
          style={[styles.statusFade, { height: insets.top + 16 }]}
        />
      ) : null}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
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
      tintColor="#fff"
      accessibilityRole="header"
      accessibilityLabel="Viblo"
    />
  );
}

/** Disclosure arrow drawn with borders so it looks the same in every font. */
export function Chevron({ color = 'rgba(203,213,225,0.4)' }: { color?: string }) {
  return <View style={[styles.chevron, { borderColor: color }]} />;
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
  largeTitle: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 },
  statusFade: { position: 'absolute', top: 0, left: 0, right: 0 },
  flex: { flex: 1 },
  glow: { position: 'absolute', top: 0, left: 0, right: 0, height: 460 },
  subtitle: { paddingHorizontal: 16, marginTop: 2, marginBottom: Spacing.sm },
  card: { backgroundColor: Colors.card, borderRadius: Radius.card, padding: 16, overflow: 'hidden' },
  button: { alignItems: 'center', justifyContent: 'center' },
  buttonGlow: { boxShadow: '0 8px 24px rgba(40,80,255,0.35)' },
  buttonGlass: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  buttonRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  buttonLabel: { ...Font.semibold, letterSpacing: -0.2 },
  buttonCentered: { alignSelf: 'center', minWidth: 180 },
  chevron: { width: 9, height: 9, borderTopWidth: 2, borderRightWidth: 2, transform: [{ rotate: '45deg' }], marginRight: 4 },
});
