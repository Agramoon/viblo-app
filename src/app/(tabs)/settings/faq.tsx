import { useState } from 'react';
import { LayoutAnimation, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Group, Sep } from '@/components/settings/grouped';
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
        paddingBottom: ios ? Spacing.lg : insets.bottom + WebTabBarHeight + Spacing.lg,
      }}>
      <Group>
        {faqs.map((f, i) => {
          const expanded = open === i;
          return (
            // The site asks "How long does it take to create a video?" twice, so key by position.
            <View key={i}>
              {i > 0 ? <Sep /> : null}
              <Tap
                onPress={() => toggle(i)}
                haptic="select"
                accessibilityState={{ expanded }}
                style={styles.row}>
                <T style={styles.question}>{f.q}</T>
                <Text style={styles.toggle}>{expanded ? '−' : '+'}</Text>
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingVertical: 12, paddingHorizontal: 16 },
  question: { flex: 1, color: Colors.ink, fontSize: 16, lineHeight: 21, fontFamily: Fonts.medium },
  toggle: { fontFamily: Fonts.regular, fontSize: 24, lineHeight: 24, color: Colors.blueDeep, width: 18, textAlign: 'center' },
  answer: { paddingHorizontal: 16, paddingBottom: 14, marginTop: -4 },
});
