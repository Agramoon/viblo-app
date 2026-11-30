import Constants from 'expo-constants';
import { useState } from 'react';
import { LayoutAnimation, StyleSheet, Text, View } from 'react-native';

import { Card, Chevron, Logo, openSite, T, TabScreen, Tap } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { faqs, links } from '@/content/site';
import { useOnboarding } from '@/lib/onboarding';

export default function HelpScreen() {
  const [open, setOpen] = useState<number | null>(null);
  const { replay } = useOnboarding();

  const toggle = (i: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen(open === i ? null : i);
  };

  return (
    <TabScreen title="Help" subtitle="Answers, links and the app intro.">
      <View style={styles.wrap}>
        <Group title="Frequently asked questions">
          {faqs.map((f, i) => {
            const expanded = open === i;
            return (
              // The site asks "How long does it take to create a video?" twice, so key by position.
              <View key={i}>
                {i > 0 ? <View style={styles.sep} /> : null}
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

        <Group title="Information">
          {links.info.map((l, i) => (
            <LinkRow key={l.label} label={l.label} first={i === 0} onPress={() => openSite(l.path)} />
          ))}
        </Group>

        <Group title="Legal">
          {links.legal.map((l, i) => (
            <LinkRow key={l.label} label={l.label} first={i === 0} onPress={() => openSite(l.path)} />
          ))}
        </Group>

        <Group title="App">
          <LinkRow label="Show the intro again" first onPress={replay} />
          <View style={styles.sep} />
          <View style={styles.row}>
            <T style={styles.rowLabel}>Version</T>
            <T>{Constants.expoConfig?.version ?? '1.0.0'}</T>
          </View>
        </Group>

        <View style={styles.footer}>
          <Logo size={18} />
          <T variant="small" center style={{ marginTop: 10 }}>
            AI-powered short-form video editor. Auto-clip, generate voiceovers and captions, edit on a timeline and
            export ready-to-post.
          </T>
          <T variant="small" center style={{ marginTop: 12, color: Colors.ink45 }}>
            © 2026 Viblo, All Rights Reserved.
          </T>
        </View>
      </View>
    </TabScreen>
  );
}

/** iOS inset-grouped list section. */
function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <T variant="label" style={styles.groupLabel}>
        {title}
      </T>
      <Card style={{ padding: 0 }}>{children}</Card>
    </>
  );
}

function LinkRow({ label, onPress, first }: { label: string; onPress: () => void; first?: boolean }) {
  return (
    <>
      {!first ? <View style={styles.sep} /> : null}
      <Tap onPress={onPress} haptic={false} accessibilityRole="link" style={styles.row}>
        <T style={styles.rowLabel}>{label}</T>
        <Chevron />
      </Tap>
    </>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: Spacing.md },
  groupLabel: { marginTop: Spacing.lg, marginBottom: 7, marginLeft: 16, color: Colors.ink45, fontFamily: Fonts.medium },
  /** iOS-style separator: inset from the left edge, full width to the right. */
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.line, marginLeft: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingVertical: 12, paddingHorizontal: 16 },
  rowLabel: { flex: 1, color: Colors.ink, fontSize: 16, fontFamily: Fonts.regular },
  question: { flex: 1, color: Colors.ink, fontSize: 16, lineHeight: 21, fontFamily: Fonts.medium },
  toggle: { fontFamily: Fonts.regular, fontSize: 24, lineHeight: 24, color: Colors.blueDeep, width: 18, textAlign: 'center' },
  answer: { paddingHorizontal: 16, paddingBottom: 14, marginTop: -4 },
  footer: { alignItems: 'center', marginTop: Spacing.xxl, paddingHorizontal: Spacing.md },
});
