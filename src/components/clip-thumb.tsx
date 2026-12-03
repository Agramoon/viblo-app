import type { ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useVideoPlayer, VideoView, type VideoPlayer } from 'expo-video';
import { useEffect } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { G, Icon } from '@/components/icon';
import { Photo } from '@/components/photo';
import { Colors, Fonts } from '@/constants/theme';
import { Media } from '@/content/media';
import { formatTime, isSample, type Clip, type Project } from '@/lib/projects';

/** expo-image / expo-video source for a clip uri (bundled sample or picked file). */
export function clipSource(uri: string): ImageSource | number {
  if (isSample(uri)) return Media[uri.slice(7) as keyof typeof Media] as number;
  return { uri };
}

/**
 * Still for a clip. Photos show the small file, fading in over the photo's own soft colour
 * (see `Photo`). Videos show a frame from the video: a paused, muted player parked at `at`
 * seconds, over a pale blue tile with a play mark that stays visible until the frame is
 * there, or for good if the file can't be opened.
 */
export function ClipThumb({
  clip,
  style,
  showLength = true,
  at,
}: {
  clip: Clip | undefined;
  style?: StyleProp<ViewStyle>;
  showLength?: boolean;
  /** Which second of a video to show. Default: a little way in, past any fade-in. */
  at?: number;
}) {
  if (!clip) return <View style={[styles.base, styles.empty, style]} />;
  if (clip.kind === 'image') {
    return <Photo uri={clip.uri} thumb style={style} />;
  }
  return (
    <View style={[styles.base, style]}>
      <LinearGradient colors={VIDEO_TILE} style={StyleSheet.absoluteFill} />
      <View style={styles.center}>
        <Icon glyph={G.play} size={18} color={Colors.blueDeep} />
      </View>
      <VideoFrame uri={clip.uri} at={at ?? Math.min(clip.duration * 0.25, 2)} />
      {showLength ? <Text style={styles.len}>{formatTime(clip.duration)}</Text> : null}
    </View>
  );
}

function park(player: VideoPlayer, at: number) {
  player.currentTime = at;
}

function VideoFrame({ uri, at }: { uri: string; at: number }) {
  const player = useVideoPlayer(clipSource(uri) as never, (p) => {
    p.muted = true;
    p.currentTime = at;
  });
  useEffect(() => {
    if (Math.abs(player.currentTime - at) > 0.05) park(player, at);
  }, [at, player]);
  return <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} playsInline surfaceType="textureView" pointerEvents="none" />;
}

/** Cover for a project: its first visual. */
export function ProjectCover({ project, style }: { project: Project; style?: StyleProp<ViewStyle> }) {
  const first = project.segments[0];
  const clip = project.clips.find((c) => c.id === first?.clipId) ?? project.clips[0];
  return <ClipThumb clip={clip} style={style} showLength={false} at={first && clip?.kind === 'video' ? first.in + 0.3 : undefined} />;
}

/** The brand blue, very pale: soft on the light screens, still clearly a tile on the dark editor. */
const VIDEO_TILE = ['#E3E9FC', '#C5CFF8'] as const;

const styles = StyleSheet.create({
  base: { overflow: 'hidden' },
  empty: { backgroundColor: Colors.line },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  // On a dark pill so it reads on bright frames too.
  len: {
    position: 'absolute',
    right: 5,
    bottom: 5,
    color: '#fff',
    fontFamily: Fonts.semibold,
    fontSize: 10,
    lineHeight: 14,
    paddingHorizontal: 5,
    borderRadius: 7,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
});
