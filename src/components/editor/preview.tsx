import { LinearGradient } from 'expo-linear-gradient';
import { useVideoPlayer, VideoView, type VideoPlayer } from 'expo-video';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { clipSource } from '@/components/clip-thumb';
import { G, Icon } from '@/components/icon';
import { Photo } from '@/components/photo';
import { Fonts, Gradient, Studio } from '@/constants/theme';
import { segLength, type CaptionStyle, type Clip, type Project, type Segment } from '@/lib/projects';
import { tracks } from '@/lib/voice';

/** Where the playhead is: which segment, and how far into it. */
export type Cursor = { index: number; segment: Segment | undefined; local: number; start: number };

export function locate(project: Project, time: number): Cursor {
  let start = 0;
  for (let i = 0; i < project.segments.length; i++) {
    const s = project.segments[i];
    const len = segLength(s);
    if (time < start + len || i === project.segments.length - 1) {
      return { index: i, segment: s, local: Math.min(len, Math.max(0, time - start)), start };
    }
    start += len;
  }
  return { index: -1, segment: undefined, local: 0, start: 0 };
}

/**
 * The 9:16 frame as it will be exported: visuals, layout, rank badge and captions.
 * Driven entirely by `time` and `playing` from the editor, so scrubbing and playback match.
 */
export function Preview({ project, cursor, playing, width }: { project: Project; cursor: Cursor; playing: boolean; width: number }) {
  const height = (width * 16) / 9;
  const seg = cursor.segment;
  const clip = project.clips.find((c) => c.id === seg?.clipId);
  const second = project.layout === 'split' ? project.clips.find((c) => c.id !== clip?.id) : undefined;
  const track = tracks.find((t) => t.id === project.music);
  const scale = width / 300;

  return (
    <View style={[styles.frame, { width, height, borderRadius: 14 * scale }]}>
      {!seg || !clip ? (
        <View style={styles.empty}>
          <Icon glyph={G.video} size={28} color="rgba(255,255,255,0.5)" />
          <Text style={styles.emptyText}>Add clips to start</Text>
        </View>
      ) : project.layout === 'split' ? (
        <>
          <View style={styles.half}>
            <Visual key={`${seg.id}-a`} clip={clip} at={seg.in + cursor.local} progress={cursor.local / segLength(seg)} playing={playing} half />
          </View>
          <View style={[styles.half, styles.halfBottom]}>
            {second ? (
              <Visual key={`${second.id}-b`} clip={second} at={Math.min(second.duration, cursor.start + cursor.local)} progress={cursor.local / segLength(seg)} playing={playing} muted half />
            ) : (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>Add a second clip</Text>
              </View>
            )}
          </View>
        </>
      ) : (
        <Visual key={seg.id} clip={clip} at={seg.in + cursor.local} progress={cursor.local / segLength(seg)} playing={playing} />
      )}

      {project.layout === 'ranking' && seg?.rank ? (
        <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.rank, { top: 22 * scale, left: 14 * scale, paddingHorizontal: 12 * scale, borderRadius: 12 * scale }]}>
          <Text style={[styles.rankText, { fontSize: 34 * scale, lineHeight: 42 * scale }]}>#{seg.rank}</Text>
        </LinearGradient>
      ) : null}

      {track ? (
        <View style={[styles.chip, { top: 22 * scale, right: 12 * scale }]}>
          <Icon glyph={G.music} size={11} color="#fff" />
          <Text style={styles.chipText} numberOfLines={1}>
            {track.name}
          </Text>
        </View>
      ) : null}

      {project.captionsOn && seg?.caption.trim() ? (
        <Caption text={seg.caption} style={project.captionStyle} progress={cursor.local / segLength(seg)} scale={scale} />
      ) : null}
    </View>
  );
}

function Visual({
  clip,
  at,
  progress,
  playing,
  muted,
  half,
}: {
  clip: Clip;
  at: number;
  progress: number;
  playing: boolean;
  muted?: boolean;
  /** Half of a split screen: wider than 9:16, so the small 9:16 file can't stand in for the full one. */
  half?: boolean;
}) {
  if (clip.kind === 'image') {
    // Full size, over the dark frame (a light tile would flash here). A sample photo shows its
    // small file at once and sharpens; while paused the picture fades in. During playback
    // nothing fades, so a cut stays a cut, as in the exported video.
    return (
      <Photo
        uri={clip.uri}
        backdrop={false}
        sharpen={!half}
        fade={playing ? 0 : 150}
        style={StyleSheet.absoluteFill}
        // Slow push-in, like most short-form slideshows.
        imageStyle={{ transform: [{ scale: 1.02 + 0.08 * Math.min(1, progress) }] }}
      />
    );
  }
  return <VideoClip uri={clip.uri} at={at} playing={playing} muted={muted} />;
}

/** One player per clip on screen; it follows the editor's clock instead of its own. */
function VideoClip({ uri, at, playing, muted }: { uri: string; at: number; playing: boolean; muted?: boolean }) {
  const player = useVideoPlayer(clipSource(uri) as never, (p) => {
    p.loop = false;
    p.muted = !!muted;
    p.currentTime = at;
  });

  useEffect(() => {
    if (playing) player.play();
    else player.pause();
  }, [playing, player]);

  // Seek when scrubbing, or when playback drifts by more than half a second.
  useEffect(() => {
    if (!playing || Math.abs(player.currentTime - at) > 0.5) seek(player, at);
  }, [at, playing, player]);

  return (
    <VideoView
      player={player}
      style={StyleSheet.absoluteFill}
      contentFit="cover"
      nativeControls={false}
      playsInline
      // Android: the default surface view sits outside the normal drawing order, so captions and
      // badges over it come out see-through. The texture view blends like any other view.
      surfaceType="textureView"
      pointerEvents="none"
    />
  );
}

/** Seeking is done by setting currentTime on the player (expo-video API). */
function seek(player: VideoPlayer, at: number) {
  player.currentTime = at;
}

function Caption({ text, style, progress, scale: frameScale }: { text: string; style: CaptionStyle; progress: number; scale: number }) {
  // Long lines shrink so a caption never covers more than the lower third.
  const scale = frameScale * Math.min(1, Math.max(0.68, 1 - (text.length - 28) / 110));
  const wrap = [styles.captionWrap, { bottom: 64 * frameScale, paddingHorizontal: 18 * frameScale }];
  if (style === 'boxed') {
    return (
      <View style={wrap} pointerEvents="none">
        <Text style={[styles.boxed, { fontSize: 17 * scale, lineHeight: 23 * scale, paddingHorizontal: 10 * scale, paddingVertical: 6 * scale, borderRadius: 8 * scale }]}>
          {text}
        </Text>
      </View>
    );
  }
  if (style === 'karaoke') {
    const words = text.split(/\s+/);
    const active = Math.min(words.length - 1, Math.floor(progress * words.length));
    return (
      <View style={wrap} pointerEvents="none">
        <Text style={[styles.bold, { fontSize: 22 * scale, lineHeight: 28 * scale }]}>
          {words.map((w, i) => (
            <Text key={i} style={i === active ? styles.karaokeOn : undefined}>
              {w}
              {i < words.length - 1 ? ' ' : ''}
            </Text>
          ))}
        </Text>
      </View>
    );
  }
  return (
    <View style={wrap} pointerEvents="none">
      <Text
        style={
          style === 'bold'
            ? [styles.bold, { fontSize: 24 * scale, lineHeight: 29 * scale }]
            : [styles.clean, { fontSize: 18 * scale, lineHeight: 24 * scale }]
        }>
        {style === 'bold' ? text.toUpperCase() : text}
      </Text>
    </View>
  );
}

export const captionStyles: { id: CaptionStyle; label: string }[] = [
  { id: 'bold', label: 'Bold' },
  { id: 'clean', label: 'Clean' },
  { id: 'karaoke', label: 'Karaoke' },
  { id: 'boxed', label: 'Boxed' },
];

// Solid white type with a short, soft drop shadow: readable on bright footage, never hazy.
const shadow = { textShadowColor: 'rgba(0,0,0,0.55)', textShadowOffset: { width: 0, height: 1.5 }, textShadowRadius: 3 };

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', backgroundColor: Studio.surface },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyText: { color: 'rgba(255,255,255,0.6)', fontFamily: Fonts.medium, fontSize: 13 },
  half: { flex: 1, overflow: 'hidden' },
  halfBottom: { borderTopWidth: 2, borderTopColor: Studio.bg },
  rank: { position: 'absolute' },
  rankText: { color: '#fff', fontFamily: Fonts.bold, letterSpacing: -1 },
  chip: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    maxWidth: '50%',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  chipText: { color: '#fff', fontFamily: Fonts.medium, fontSize: 10 },
  captionWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bold: { color: '#fff', fontFamily: Fonts.bold, textAlign: 'center', letterSpacing: -0.3, ...shadow },
  clean: { color: '#fff', fontFamily: Fonts.semibold, textAlign: 'center', ...shadow },
  karaokeOn: { color: '#FFD43B' },
  boxed: { color: '#0F0F11', backgroundColor: '#fff', fontFamily: Fonts.semibold, textAlign: 'center', overflow: 'hidden' },
});
