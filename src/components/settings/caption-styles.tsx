import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { G, Icon } from '@/components/icon';
import { Photo } from '@/components/photo';
import { ROW_INSET } from '@/components/settings/grouped';
import { Tap } from '@/components/ui';
import { Colors, Fonts } from '@/constants/theme';
import type { PhotoKey } from '@/content/media';
import type { CaptionStyle } from '@/lib/projects';

/** Each style shown over a photo from the app's own media, the way captions sit on a video. */
export const captionStyles: { id: CaptionStyle; label: string; photo: PhotoKey }[] = [
  { id: 'bold', label: 'Bold', photo: 'duskWater' },
  { id: 'clean', label: 'Clean', photo: 'lakeSunset' },
  { id: 'karaoke', label: 'Karaoke', photo: 'surfWave' },
  { id: 'boxed', label: 'Boxed', photo: 'greenPeaks' },
];

/** Width of the ring around the chosen tile. */
const RING = 2;

/** A tiny caption drawn the way each style looks on a video. */
function Sample({ id }: { id: CaptionStyle }) {
  switch (id) {
    case 'bold':
      return <Text style={[styles.sample, styles.bold]}>MAKE IT POP</Text>;
    case 'clean':
      return <Text style={[styles.sample, styles.clean]}>Make it pop</Text>;
    case 'karaoke':
      return (
        <Text style={[styles.sample, styles.karaoke]}>
          Make <Text style={styles.karaokeOn}>it</Text> pop
        </Text>
      );
    case 'boxed':
      return (
        <View style={styles.box}>
          <Text style={[styles.sample, styles.boxed]}>Make it pop</Text>
        </View>
      );
  }
}

/** Four tiles, one per caption style; the chosen one gets a blue ring and a check. */
export function CaptionStylePicker({ value, onChange }: { value: CaptionStyle; onChange: (v: CaptionStyle) => void }) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Caption style">
      {captionStyles.map((s) => {
        const selected = s.id === value;
        return (
          <Tap
            key={s.id}
            haptic="select"
            onPress={() => onChange(s.id)}
            accessibilityRole="radio"
            accessibilityLabel={`${s.label} captions`}
            accessibilityState={{ selected }}
            style={styles.item}>
            <View style={[styles.tile, selected && styles.tileSelected]}>
              <Photo name={s.photo} thumb style={StyleSheet.absoluteFill} />
              {/* Darkens the lower part, as on a real video, so the white caption reads on any photo. */}
              <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.55)']} locations={[0.35, 1]} style={StyleSheet.absoluteFill} />
              <Sample id={s.id} />
              {selected ? (
                <View style={styles.check}>
                  <Icon glyph={G.check} size={10} color="#fff" />
                </View>
              ) : null}
            </View>
            <Text style={[styles.label, selected && styles.labelSelected]}>{s.label}</Text>
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // 14 + the tile's 2 pt ring = 16: the pictures start at the row text indent and end on the row's right edge.
  row: { flexDirection: 'row', gap: 8, paddingHorizontal: ROW_INSET - RING, paddingTop: 4, paddingBottom: 12 },
  item: { flex: 1, alignItems: 'center', gap: 6 },
  tile: {
    alignSelf: 'stretch',
    aspectRatio: 3 / 4,
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 14,
    paddingHorizontal: 4,
    borderWidth: RING,
    borderColor: 'transparent',
  },
  tileSelected: { borderColor: Colors.blueDeep },
  check: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.blueDeep,
  },
  label: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.ink70 },
  labelSelected: { fontFamily: Fonts.semibold, color: Colors.blueDeep },
  sample: { fontSize: 10, lineHeight: 13, color: '#fff', textAlign: 'center' },
  bold: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    letterSpacing: 0.2,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowRadius: 3,
    textShadowOffset: { width: 0, height: 1 },
  },
  clean: { fontFamily: Fonts.medium },
  karaoke: { fontFamily: Fonts.semibold },
  karaokeOn: { color: Colors.star },
  box: { backgroundColor: '#fff', borderRadius: 4, paddingHorizontal: 4, paddingVertical: 1 },
  boxed: { fontFamily: Fonts.semibold, color: Colors.ink },
});
