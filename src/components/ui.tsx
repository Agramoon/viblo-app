import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import type { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Fonts, Gradient, Radius, SITE_URL, Spacing, WebTabBarHeight } from '@/constants/theme';
import { haptic, type HapticKind } from '@/lib/haptics';

/** Opens a viblo.ai page in the in-app browser (Safari view controller on iOS). */
export function openSite(path = '') {
  haptic.light();
  return WebBrowser.openBrowserAsync(SITE_URL + path, {
    controlsColor: Colors.blueDeep,
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
  });
}

/** react-native-web paints the "on" Switch thumb teal unless told otherwise. */
export const webSwitch = (Platform.OS === 'web' ? { activeThumbColor: '#fff' } : {}) as object;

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

/* ---------- Touch: haptic tick, ripple on Android, dim elsewhere ---------- */

export function Tap({
  style,
  onPress,
  haptic: kind = 'light',
  rippleColor = 'rgba(15,15,17,0.10)',
  ...rest
}: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; rippleColor?: string; haptic?: HapticKind | false }) {
  return (
    <Pressable
      accessibilityRole="button"
      android_ripple={{ color: rippleColor, foreground: true }}
      {...rest}
      onPress={(e) => {
        if (kind) haptic[kind]();
        onPress?.(e);
      }}
      style={({ pressed }) => [style, Platform.OS !== 'android' && pressed && styles.pressed]}
    />
  );
}

/* ---------- Buttons ---------- */

export function GradientButton({
  label,
  onPress,
  size = 'lg',
  style,
}: {
  label: string;
  onPress: () => void;
  size?: 'sm' | 'lg';
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Tap onPress={onPress} rippleColor="rgba(255,255,255,0.3)" style={[styles.btnWrap, style]}>
      <LinearGradient
        colors={Gradient.button}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={size === 'lg' ? styles.btnLg : styles.btnSm}>
        <Text style={[styles.btnLabel, size === 'sm' && styles.btnLabelSm]}>{label}</Text>
      </LinearGradient>
    </Tap>
  );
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
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  background?: string;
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

/**
 * The look of the viblo.ai hero, behind the top of every light screen: a soft lavender wash
 * with thin dashed arcs and two blue dots where they would cross. It scrolls with the page.
 */
export function SiteBackdrop() {
  return (
    <View pointerEvents="none" style={styles.backdrop}>
      <LinearGradient colors={Gradient.hero} style={StyleSheet.absoluteFill} />
      <View style={[styles.arc, styles.arcA]} />
      <View style={[styles.arc, styles.arcB]} />
      <Dot style={styles.dotA} />
      <Dot style={styles.dotB} />
    </View>
  );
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

/** Wordmark drawn in code — the site's logo file is not used. */
export function Logo({ size = 22 }: { size?: number }) {
  return (
    <View style={styles.logoRow} accessibilityRole="header" accessibilityLabel="Viblo">
      <View style={[styles.logoMark, { width: size, height: size, borderRadius: size * 0.32 }]}>
        <View
          style={{
            borderLeftWidth: size * 0.36,
            borderTopWidth: size * 0.22,
            borderBottomWidth: size * 0.22,
            borderLeftColor: '#fff',
            borderTopColor: 'transparent',
            borderBottomColor: 'transparent',
            marginLeft: size * 0.08,
          }}
        />
      </View>
      <Text style={{ fontFamily: Fonts.bold, fontSize: size, color: Colors.ink, letterSpacing: -0.5 }}>Viblo</Text>
    </View>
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

export function Dot({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.dot, style]} />;
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  pressed: { opacity: 0.6 },
  largeTitle: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 4 },
  statusFade: { position: 'absolute', top: 0, left: 0, right: 0 },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, height: 340, overflow: 'hidden' },
  arc: { position: 'absolute', borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(25,65,227,0.16)' },
  // Two big circles, mostly off screen, so only their curves cross the page.
  arcA: { width: 560, height: 560, borderRadius: 280, left: -220, top: -370 },
  arcB: { width: 420, height: 420, borderRadius: 210, left: 210, top: -60 },
  dotA: { left: 195, top: 147 },
  dotB: { left: 233, top: 250 },
  subtitle: { paddingHorizontal: 16, marginTop: 2, marginBottom: Spacing.sm },
  sectionHeading: { marginTop: Spacing.xxl, marginBottom: Spacing.lg, paddingHorizontal: Spacing.lg },
  kicker: { color: Colors.link, fontSize: 11, marginBottom: Spacing.sm },
  card: { backgroundColor: Colors.card, borderRadius: Radius.card, padding: 18, overflow: 'hidden' },
  btnWrap: { borderRadius: Radius.pill, overflow: 'hidden', alignSelf: 'center' },
  btnLg: { paddingVertical: 15, paddingHorizontal: 34, alignItems: 'center' },
  btnSm: { paddingVertical: 8, paddingHorizontal: 18, alignItems: 'center' },
  btnLabel: { fontFamily: Fonts.medium, fontSize: 16, color: '#fff' },
  btnLabelSm: { fontSize: 14 },
  chevron: { width: 9, height: 9, borderTopWidth: 2, borderRightWidth: 2, transform: [{ rotate: '45deg' }], marginRight: 4 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  logoMark: { backgroundColor: Colors.ink, alignItems: 'center', justifyContent: 'center' },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.blueDeep,
    borderWidth: 2,
    borderColor: '#C9D4FF',
    position: 'absolute',
  },
});
