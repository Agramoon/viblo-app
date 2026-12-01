import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { G, Icon } from '@/components/icon';
import { Fonts } from '@/constants/theme';
import { Media } from '@/content/media';
import { formatTime, isSample, type Clip, type Project } from '@/lib/projects';

/** expo-image / expo-video source for a clip uri (bundled sample or picked file). */
export function clipSource(uri: string): ImageSource | number {
  if (isSample(uri)) return Media[uri.slice(7) as keyof typeof Media] as number;
  return { uri };
}

/**
 * Still for a clip. Photos show the photo; videos show a dark tile with a play glyph and
 * the length (a frame grab needs a native video decoder per tile, which lists can't afford).
 */
export function ClipThumb({
  clip,
  style,
  showLength = true,
}: {
  clip: Clip | undefined;
  style?: StyleProp<ViewStyle>;
  showLength?: boolean;
}) {
  if (!clip) return <View style={[styles.base, styles.empty, style]} />;
  if (clip.kind === 'image') {
    return (
      <View style={[styles.base, style]}>
        <Image source={clipSource(clip.uri)} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      </View>
    );
  }
  return (
    <View style={[styles.base, style]}>
      <LinearGradient colors={['#1B1F3B', '#2A3A8F']} style={StyleSheet.absoluteFill} />
      <View style={styles.center}>
        <Icon glyph={G.play} size={18} color="rgba(255,255,255,0.9)" />
      </View>
      {showLength ? <Text style={styles.len}>{formatTime(clip.duration)}</Text> : null}
    </View>
  );
}

/** Cover for a project: its first visual. */
export function ProjectCover({ project, style }: { project: Project; style?: StyleProp<ViewStyle> }) {
  const first = project.segments[0];
  const clip = project.clips.find((c) => c.id === first?.clipId) ?? project.clips[0];
  return <ClipThumb clip={clip} style={style} showLength={false} />;
}

const styles = StyleSheet.create({
  base: { overflow: 'hidden', backgroundColor: '#1B1F3B' },
  empty: { backgroundColor: '#E5E7EB' },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  len: {
    position: 'absolute',
    right: 5,
    bottom: 4,
    color: '#fff',
    fontFamily: Fonts.semibold,
    fontSize: 10,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowRadius: 3,
  },
});
