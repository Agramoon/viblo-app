import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Chevron, Card, Logo, openSite, Screen, T, Tap } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { faqs, infoLinks, legalLinks } from '@/content/site';

export default function HelpScreen() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Screen>
      <View style={styles.top}>
        <T variant="h2" center>
          Frequently asked questions
        </T>
      </View>

      <Card style={{ padding: 0 }}>
        {faqs.map((f, i) => {
          const expanded = open === i;
          return (
            <View key={f.q} style={i > 0 && styles.divider}>
              <Tap
                onPress={() => setOpen(expanded ? null : i)}
                accessibilityState={{ expanded }}
                style={styles.question}>
                <T variant="cardTitle" style={styles.questionText}>
                  {f.q}
                </T>
                <Text style={styles.toggle}>{expanded ? '−' : '+'}</Text>
              </Tap>
              {expanded ? <T style={styles.answer}>{f.a}</T> : null}
            </View>
          );
        })}
      </Card>

      <LinkGroup title="Information" items={infoLinks} />
      <LinkGroup title="Legal" items={legalLinks} />

      <View style={styles.footer}>
        <Logo size={18} />
        <T variant="small" center style={{ marginTop: 10 }}>
          AI-powered short-form video editor. Auto-clip, generate voiceovers and captions, edit on a timeline and
          export ready-to-post.
        </T>
        <T variant="small" center style={{ marginTop: 14, color: Colors.ink45 }}>
          © 2026 Viblo, All Rights Reserved.
        </T>
      </View>
    </Screen>
  );
}

function LinkGroup({ title, items }: { title: string; items: string[] }) {
  return (
    <>
      <T variant="label" style={styles.groupLabel}>
        {title}
      </T>
      <Card style={{ padding: 0 }}>
        {items.map((item, i) => (
          <View key={item} style={i > 0 && styles.divider}>
            <Tap onPress={() => openSite()} accessibilityRole="link" style={styles.link}>
              <T style={{ flex: 1, color: Colors.ink, fontFamily: Fonts.medium }}>{item}</T>
              <Chevron />
            </Tap>
          </View>
        ))}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  top: { marginTop: Spacing.lg, marginBottom: Spacing.lg },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.line },
  question: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16, paddingHorizontal: Spacing.md },
  questionText: { flex: 1, fontSize: 16, lineHeight: 22, fontFamily: Fonts.medium },
  toggle: { fontFamily: Fonts.regular, fontSize: 24, lineHeight: 24, color: Colors.blueDeep, width: 18, textAlign: 'center' },
  answer: { paddingHorizontal: Spacing.md, paddingBottom: 16, marginTop: -4 },
  groupLabel: { marginTop: Spacing.xl, marginBottom: Spacing.sm, marginLeft: Spacing.xs, color: Colors.ink45 },
  link: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, paddingHorizontal: Spacing.md },
  footer: { alignItems: 'center', marginTop: Spacing.xxl, paddingHorizontal: Spacing.md },
});
