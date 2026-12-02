import { useState } from 'react';
import { LayoutAnimation, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { G, Icon } from '@/components/icon';
import { Group, ROW_INSET, rowStyles } from '@/components/settings/grouped';
import { T, Tap } from '@/components/ui';
import { Colors, Fonts, Spacing, WebTabBarHeight } from '@/constants/theme';
import { faqs } from '@/content/site';

export default function FaqScreen() {
  const insets = useSafeAreaInsets();
  const ios = Platform.OS === 'ios';
  const [open, setOpen] = useState<number | null>(null);

  const toggle = (i: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen(open === i ? null : i);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        paddingHorizontal: Spacing.md,
        paddingTop: Spacing.lg,
        paddingBottom: ios ? Spacing.lg : insets.bottom + WebTabBarHeight + Spacing.lg,
      }}>
      <Group>
        {faqs.map((f, i) => {
          const expanded = open === i;
          return (
            <View key={f.q}>
              <Tap
                onPress={() => toggle(i)}
                haptic="select"
                accessibilityState={{ expanded }}
                style={[rowStyles.row, styles.row]}>
                <T style={[rowStyles.label, styles.question]}>{f.q}</T>
                <Icon glyph={expanded ? G.minus : G.plus} size={18} color={Colors.blueDeep} />
              </Tap>
              {expanded ? <T style={styles.answer}>{f.a}</T> : null}
            </View>
          );
        })}
      </Group>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  // Questions can run to two or three lines, so they get a little more air than a settings row.
  row: { paddingVertical: 12 },
  question: { fontFamily: Fonts.medium },
  answer: { paddingHorizontal: ROW_INSET, paddingBottom: 14, marginTop: -4 },
});
