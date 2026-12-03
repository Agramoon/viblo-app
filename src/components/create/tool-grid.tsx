import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Tap } from '@/components/ui';
import { Colors, Radius, Type } from '@/constants/theme';
import type { Tool, ToolSlug } from '@/content/tools';

const COLUMNS = 4;

/**
 * Every other tool in one quiet card: four across, an icon and a one-or-two-word name each.
 * Uniform on purpose, so the idea box above stays the loudest thing on the screen.
 */
export function ToolGrid({ tools, onOpen }: { tools: Tool[]; onOpen: (slug: ToolSlug) => void }) {
  // Pad the last row so every cell keeps the same width.
  const blanks = (COLUMNS - (tools.length % COLUMNS)) % COLUMNS;
  return (
    <View style={styles.card}>
      {tools.map((t) => (
        <Tap key={t.slug} onPress={() => onOpen(t.slug)} accessibilityLabel={`${t.title}. ${t.blurb}`} style={styles.cell}>
          <View style={styles.icon}>
            <Icon glyph={t.glyph} size={24} color={Colors.ink} />
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {t.short}
          </Text>
        </Tap>
      ))}
      {Array.from({ length: blanks }, (_, i) => (
        <View key={i} style={styles.cell} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  cell: { width: '25%', alignItems: 'center', paddingVertical: 8, gap: 8 },
  icon: { width: 52, height: 52, borderRadius: 16, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' },
  name: { ...Type.caption, color: Colors.ink, textAlign: 'center', paddingHorizontal: 2 },
});
