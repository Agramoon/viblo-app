import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Tap } from '@/components/ui';
import { Colors, Fonts } from '@/constants/theme';

/** iOS-style segmented control: grey track, the selected segment raised in white. */
export function Segmented<V extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: readonly { value: V; label: string }[];
  value: V;
  onChange: (v: V) => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.track, style]} accessibilityRole="tablist">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Tap
            key={o.value}
            haptic="select"
            onPress={() => !selected && onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            hitSlop={{ top: 6, bottom: 6 }}
            style={[styles.segment, selected && styles.selected]}>
            <Text style={[styles.label, selected && styles.labelSelected]} numberOfLines={1}>
              {o.label}
            </Text>
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', backgroundColor: 'rgba(118,118,128,0.12)', borderRadius: 10, padding: 2, height: 36 },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  selected: { backgroundColor: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.10)' },
  label: { fontFamily: Fonts.medium, fontSize: 14, color: Colors.ink70 },
  labelSelected: { fontFamily: Fonts.semibold, color: Colors.ink },
});
