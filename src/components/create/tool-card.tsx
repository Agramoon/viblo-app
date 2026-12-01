import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from '@/components/icon';
import { Tap } from '@/components/ui';
import { Colors, Fonts, Radius } from '@/constants/theme';
import type { Tool } from '@/content/tools';

export function ToolCard({ tool, onPress, style }: { tool: Tool; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Tap onPress={onPress} accessibilityLabel={`${tool.title}. ${tool.blurb}`} style={[styles.card, style]}>
      <View style={styles.icon}>
        <Icon glyph={tool.glyph} size={22} color={Colors.blueDeep} />
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {tool.title}
      </Text>
      <Text style={styles.blurb} numberOfLines={2}>
        {tool.blurb}
      </Text>
    </Tap>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.card, borderRadius: Radius.card, padding: 14, minHeight: 132 },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: { fontFamily: Fonts.semibold, fontSize: 15.5, lineHeight: 19, color: Colors.ink },
  blurb: { fontFamily: Fonts.regular, fontSize: 13, lineHeight: 17, color: Colors.ink70, marginTop: 3 },
});
