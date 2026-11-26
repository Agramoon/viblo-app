import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

type Option<V extends string> = { value: V; label: string };

/**
 * Two-way switch that follows each platform's convention:
 * a sliding-thumb segmented control on iOS (and web), Material segmented buttons on Android.
 */
export function Segmented<V extends string>({
  options,
  value,
  onChange,
}: {
  options: Option<V>[];
  value: V;
  onChange: (v: V) => void;
}) {
  const android = Platform.OS === 'android';
  return (
    <View style={android ? styles.mdTrack : styles.iosTrack} accessibilityRole="tablist">
      {options.map((o, i) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            android_ripple={{ color: 'rgba(25,65,227,0.14)' }}
            style={
              android
                ? [styles.mdSeg, i > 0 && styles.mdDivider, selected && styles.mdSelected]
                : [styles.iosSeg, selected && styles.iosSelected]
            }>
            <Text style={[styles.label, selected && (android ? styles.mdLabelSelected : styles.iosLabelSelected)]}>
              {android && selected ? '✓  ' : ''}
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  iosTrack: { flexDirection: 'row', backgroundColor: 'rgba(118,118,128,0.14)', borderRadius: 10, padding: 2 },
  iosSeg: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  iosSelected: { backgroundColor: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.12)' },
  iosLabelSelected: { color: Colors.ink, fontFamily: Fonts.semibold },
  mdTrack: { flexDirection: 'row', borderWidth: 1, borderColor: '#79747E', borderRadius: 100, overflow: 'hidden' },
  mdSeg: { flex: 1, paddingVertical: 11, alignItems: 'center' },
  mdDivider: { borderLeftWidth: 1, borderLeftColor: '#79747E' },
  mdSelected: { backgroundColor: Colors.pill },
  mdLabelSelected: { color: Colors.blueDeep, fontFamily: Fonts.semibold },
  label: { fontFamily: Fonts.medium, fontSize: 14, color: Colors.ink70 },
});
