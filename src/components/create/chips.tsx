import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { G, Icon } from '@/components/icon';
import { Tap } from '@/components/ui';
import { Colors, Fonts, Radius } from '@/constants/theme';

/** Tappable example prompts. Each fills the input it belongs to. */
export function ExampleChips({
  items,
  onPick,
  style,
}: {
  items: string[];
  onPick: (text: string) => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.row, style]}>
      {items.map((text) => (
        <Tap
          key={text}
          haptic="select"
          onPress={() => onPick(text)}
          hitSlop={4}
          accessibilityLabel={`Use example: ${text}`}
          style={styles.chip}>
          <Icon glyph={G.sparkles} size={13} color={Colors.blueDeep} />
          <Text style={styles.text} numberOfLines={1}>
            {text}
          </Text>
        </Tap>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    maxWidth: '100%',
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: Radius.pill,
    backgroundColor: Colors.tint,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(25,65,227,0.18)',
  },
  text: { flexShrink: 1, fontFamily: Fonts.medium, fontSize: 13.5, color: Colors.ink },
});
