import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, Chevron, SectionHeader, T, Tap } from '@/components/ui';
import { Colors, Fonts } from '@/constants/theme';

/** Where every row's text starts, and where every separator starts, measured from the card's left edge. */
export const ROW_INSET = 16;

/** Space between one group and the next (card or footer note above, section header below). */
export const GROUP_GAP = 28;

/**
 * A titled list section: the app's section header, then a white rounded card of rows, then an
 * optional footer note. The header lines up with the card's left edge. Rows are separated
 * automatically (see `Rows`), so screens never draw their own lines. Lay groups out in a
 * container with `gap: GROUP_GAP`.
 */
export function Group({ title, footer, children }: { title?: string; footer?: string; children: ReactNode }) {
  return (
    <View>
      {title ? <SectionHeader style={styles.header}>{title}</SectionHeader> : null}
      <Card style={styles.card}>
        <Rows>{children}</Rows>
      </Card>
      {footer ? (
        <T variant="small" style={styles.footer}>
          {footer}
        </T>
      ) : null}
    </View>
  );
}

/** Puts the one separator between each pair of children. Empty children (null, false) are skipped. */
export function Rows({ children }: { children: ReactNode }) {
  return Children.toArray(children).map((row, i) => (
    <Fragment key={isValidElement(row) && row.key != null ? row.key : i}>
      {i > 0 ? <Sep /> : null}
      {row}
    </Fragment>
  ));
}

/** The one separator: starts at the row text indent and runs to the card's right edge. */
export function Sep() {
  return <View style={styles.sep} />;
}

/**
 * The disclosure arrow at the right of a row. The shared chevron carries its own margin; this
 * pulls it back so the arrow's tip sits on the same right edge as values, switches and counts.
 */
export function RowChevron({ down }: { down?: boolean }) {
  return (
    <View style={[styles.chevron, down && styles.chevronDown]}>
      <Chevron />
    </View>
  );
}

/** A tappable row with a label and a disclosure chevron (opens a page or screen). */
export function LinkRow({
  label,
  value,
  onPress,
  link,
}: {
  label: string;
  value?: string;
  onPress: () => void;
  /** Opens a web page (accessibility role "link"). */
  link?: boolean;
}) {
  return (
    <Tap onPress={onPress} accessibilityRole={link ? 'link' : 'button'} style={rowStyles.row}>
      <T style={rowStyles.label}>{label}</T>
      {value ? <T style={rowStyles.value}>{value}</T> : null}
      <RowChevron />
    </Tap>
  );
}

export const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 50,
    paddingVertical: 10,
    paddingHorizontal: ROW_INSET,
  },
  label: { flex: 1, color: Colors.ink, fontSize: 16, lineHeight: 21, fontFamily: Fonts.regular },
  value: { color: Colors.ink45, fontSize: 16, lineHeight: 21 },
});

const styles = StyleSheet.create({
  header: { marginBottom: 10 },
  card: { padding: 0 },
  footer: { marginTop: 8, marginHorizontal: ROW_INSET, color: Colors.ink45 },
  sep: { height: StyleSheet.hairlineWidth, marginLeft: ROW_INSET, backgroundColor: Colors.line },
  chevron: { marginRight: -2 },
  chevronDown: { transform: [{ rotate: '90deg' }] },
});
