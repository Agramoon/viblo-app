import { ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { G, Icon } from '@/components/icon';
import { Tap } from '@/components/ui';
import { Colors, Font, Radius } from '@/constants/theme';

/** Tappable example prompts. Each fills the input it belongs to. */
export function ExampleChips({
  items,
  onPick,
  scroll,
  tone = 'light',
  style,
}: {
  /** A plain string, or a short label that fills in a longer text. */
  items: (string | { label: string; prompt: string })[];
  onPick: (text: string) => void;
  /** Light pills for light screens, translucent ones for dark cards. */
  tone?: 'light' | 'dark';
  /** One swipeable line instead of wrapping onto several. */
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const dark = tone === 'dark';
  const chips = items.map((item) => {
    const label = typeof item === 'string' ? item : item.label;
    const value = typeof item === 'string' ? item : item.prompt;
    return (
      <Tap
        key={label}
        haptic="select"
        onPress={() => onPick(value)}
        hitSlop={4}
        accessibilityLabel={`Use example: ${value}`}
        style={[styles.chip, dark && styles.chipDark]}>
        <Icon glyph={G.sparkles} size={13} color={dark ? '#AEB9FF' : Colors.accent} />
        <Text style={[styles.text, dark && styles.textDark]} numberOfLines={1}>
          {label}
        </Text>
      </Tap>
    );
  });
  if (scroll) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={style} contentContainerStyle={styles.scrollRow}>
        {chips}
      </ScrollView>
    );
  }
  return <View style={[styles.row, style]}>{chips}</View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scrollRow: { paddingHorizontal: 20, gap: 8 },
  chip: {
    maxWidth: '100%',
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(30,30,47,0.9)',
    borderWidth: 1,
    borderColor: Colors.line,
  },
  chipDark: { minHeight: 32, paddingHorizontal: 11, backgroundColor: 'rgba(255,255,255,0.08)' },
  text: { flexShrink: 1, ...Font.medium, fontSize: 14, color: Colors.ink },
  textDark: { fontSize: 13, color: 'rgba(255,255,255,0.88)' },
});
