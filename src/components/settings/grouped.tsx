import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, Chevron, T, Tap } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';

/** iOS inset-grouped list section: small caps header, white rounded card, optional footer note. */
export function Group({ title, footer, children }: { title?: string; footer?: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      {title ? (
        <T variant="label" style={styles.groupLabel} accessibilityRole="header">
          {title}
        </T>
      ) : null}
      <Card style={styles.card}>{children}</Card>
      {footer ? (
        <T variant="small" style={styles.footer}>
          {footer}
        </T>
      ) : null}
    </View>
  );
}

/** iOS-style separator: inset from the left edge, full width to the right. */
export function Sep({ inset = 16 }: { inset?: number }) {
  return <View style={[styles.sep, { marginLeft: inset }]} />;
}

/** A tappable row with a label and a disclosure chevron (opens a page or screen). */
export function LinkRow({
  label,
  value,
  onPress,
  first,
  link,
}: {
  label: string;
  value?: string;
  onPress: () => void;
  first?: boolean;
  /** Opens a web page (accessibility role "link"). */
  link?: boolean;
}) {
  return (
    <>
      {!first ? <Sep /> : null}
      <Tap onPress={onPress} haptic={false} accessibilityRole={link ? 'link' : 'button'} style={styles.row}>
        <T style={styles.rowLabel}>{label}</T>
        {value ? <T style={styles.rowValue}>{value}</T> : null}
        <Chevron />
      </Tap>
    </>
  );
}

export const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingVertical: 10, paddingHorizontal: 16 },
  label: { flex: 1, color: Colors.ink, fontSize: 16, lineHeight: 21, fontFamily: Fonts.regular },
  value: { color: Colors.ink45, fontSize: 16, lineHeight: 21 },
});

const styles = StyleSheet.create({
  group: { marginTop: Spacing.lg },
  groupLabel: { marginBottom: 7, marginLeft: 16, color: Colors.ink45, fontFamily: Fonts.medium },
  card: { padding: 0 },
  footer: { marginTop: 7, marginHorizontal: 16, color: Colors.ink45 },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.line },
  row: rowStyles.row,
  rowLabel: rowStyles.label,
  rowValue: rowStyles.value,
});
