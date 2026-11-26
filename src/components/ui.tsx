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

import { Colors, Fonts, Gradient, MaxContentWidth, Radius, SITE_URL, Spacing, TabBarInset } from '@/constants/theme';

export function openSite(path = '') {
  return WebBrowser.openBrowserAsync(SITE_URL + path);
}

/* ---------- Text ---------- */

type Variant = 'display' | 'h2' | 'h3' | 'cardTitle' | 'body' | 'small' | 'label';

const variantStyle: Record<Variant, TextStyle> = {
  display: { fontFamily: Fonts.bold, fontSize: 34, lineHeight: 40, color: Colors.ink, textTransform: 'uppercase' },
  h2: { fontFamily: Fonts.bold, fontSize: 30, lineHeight: 36, letterSpacing: -1.2, color: Colors.ink, textTransform: 'uppercase' },
  h3: { fontFamily: Fonts.bold, fontSize: 20, lineHeight: 25, letterSpacing: -0.8, color: Colors.ink, textTransform: 'uppercase' },
  cardTitle: { fontFamily: Fonts.semibold, fontSize: 19, lineHeight: 24, color: Colors.ink },
  body: { fontFamily: Fonts.regular, fontSize: 15, lineHeight: 23, color: Colors.ink70 },
  small: { fontFamily: Fonts.regular, fontSize: 13, lineHeight: 19, color: Colors.ink70 },
  label: { fontFamily: Fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.4, color: Colors.ink, textTransform: 'uppercase' },
};

export function T({ variant = 'body', center, style, ...rest }: TextProps & { variant?: Variant; center?: boolean }) {
  return <Text {...rest} style={[variantStyle[variant], center && styles.center, style]} />;
}

/* ---------- Touch feedback: ripple on Android, fade elsewhere ---------- */

export function Tap({
  style,
  rippleColor = 'rgba(15,15,17,0.10)',
  ...rest
}: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; rippleColor?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      android_ripple={{ color: rippleColor, foreground: true }}
      {...rest}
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
  onPress?: () => void;
  size?: 'sm' | 'lg';
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Tap onPress={onPress ?? (() => openSite())} rippleColor="rgba(255,255,255,0.3)" style={[styles.btnWrap, style]}>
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

export function OutlineButton({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Tap onPress={onPress ?? (() => openSite())} rippleColor="rgba(43,77,235,0.15)" style={styles.outlineBtn}>
      <Text style={[styles.btnLabel, { color: Colors.link }]}>{label}</Text>
    </Tap>
  );
}

/* ---------- Layout ---------- */

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/** Scrollable tab screen. The ScrollView is the root so tab re-press scrolls to top. */
export function Screen({ children, flush }: { children: ReactNode; flush?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.screen}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.screenContent,
        { paddingTop: insets.top + (flush ? 0 : Spacing.md), paddingBottom: TabBarInset + Spacing.lg },
        flush && { paddingHorizontal: 0 },
      ]}>
      {children}
    </ScrollView>
  );
}

export function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.sectionHeading}>
      <T variant="h2" center>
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
export function Chevron({ color = Colors.ink45 }: { color?: string }) {
  return <View style={[styles.chevron, { borderColor: color }]} />;
}

export function Dot({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.dot, style]} />;
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  pressed: { opacity: 0.65 },
  screen: { flex: 1, backgroundColor: Colors.bg },
  screenContent: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.md,
  },
  sectionHeading: { marginTop: Spacing.xxl, marginBottom: Spacing.lg, paddingHorizontal: Spacing.sm },
  card: { backgroundColor: Colors.card, borderRadius: Radius.card, padding: Spacing.lg - 4, overflow: 'hidden' },
  btnWrap: { borderRadius: Radius.pill, overflow: 'hidden', alignSelf: 'center' },
  btnLg: { paddingVertical: 15, paddingHorizontal: 34, alignItems: 'center' },
  btnSm: { paddingVertical: 8, paddingHorizontal: 18, alignItems: 'center' },
  btnLabel: { fontFamily: Fonts.medium, fontSize: 15, color: '#fff' },
  btnLabelSm: { fontSize: 14 },
  outlineBtn: {
    borderRadius: Radius.pill,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: Colors.link,
    paddingVertical: 13,
    alignItems: 'center',
  },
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
