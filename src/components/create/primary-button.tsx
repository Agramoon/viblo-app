import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type Glyph } from '@/components/icon';
import { Tap } from '@/components/ui';
import { Colors, Fonts, Gradient, Radius } from '@/constants/theme';

/** Gradient pill button that can be disabled (grey, no haptic, no press). */
export function PrimaryButton({
  label,
  onPress,
  disabled,
  glyph,
  size = 'lg',
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  glyph?: Glyph;
  size?: 'sm' | 'lg';
  style?: StyleProp<ViewStyle>;
}) {
  const sm = size === 'sm';
  const color = disabled ? Colors.ink45 : '#fff';
  return (
    <Tap
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      rippleColor="rgba(255,255,255,0.3)"
      style={[styles.wrap, sm && styles.wrapSm, style]}>
      {disabled ? (
        <View style={[StyleSheet.absoluteFill, styles.off]} />
      ) : (
        <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
      )}
      {glyph ? <Icon glyph={glyph} size={sm ? 15 : 18} color={color} /> : null}
      <Text style={[styles.label, sm && styles.labelSm, { color }]}>{label}</Text>
    </Tap>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: 54,
    paddingHorizontal: 24,
    borderRadius: Radius.pill,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  wrapSm: { height: 44, paddingHorizontal: 18, gap: 6 },
  off: { backgroundColor: 'rgba(15,15,17,0.08)' },
  label: { fontFamily: Fonts.semibold, fontSize: 17 },
  labelSm: { fontSize: 15 },
});
