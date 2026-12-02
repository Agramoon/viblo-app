import { StyleSheet, Text, View } from 'react-native';

import { G, Icon } from '@/components/icon';
import { coverShape } from '@/components/projects/project-card';
import { Tap } from '@/components/ui';
import { Colors, Fonts } from '@/constants/theme';

/**
 * Fills the empty cell of the projects grid with an invitation to make one more video.
 * Same size and corners as a project cover, but drawn as an empty slot (soft fill, dashed
 * outline) so it never reads as a project.
 */
export function MakeAnotherCard({ onPress }: { onPress: () => void }) {
  return (
    <View style={styles.card}>
      <Tap
        onPress={onPress}
        accessibilityLabel="Make another video"
        accessibilityHint="Opens Create"
        style={[coverShape, styles.slot]}>
        <View style={styles.plus}>
          <Icon glyph={G.plus} size={20} color={Colors.blueDeep} />
        </View>
        <Text style={styles.label}>Make another video</Text>
        <Text style={styles.hint}>Start from an idea, a script or your clips</Text>
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  // Same cell as a ProjectCard: one flexible column of the two-column row.
  card: { flex: 1 },
  slot: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    backgroundColor: Colors.tint,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(25,65,227,0.45)',
  },
  plus: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(25,65,227,0.10)',
    marginBottom: 12,
  },
  label: { fontFamily: Fonts.semibold, fontSize: 15, lineHeight: 20, color: Colors.ink, textAlign: 'center' },
  hint: { marginTop: 4, fontFamily: Fonts.regular, fontSize: 12, lineHeight: 16, color: Colors.ink70, textAlign: 'center' },
});
