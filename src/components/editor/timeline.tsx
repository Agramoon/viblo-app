import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native';

import { ClipThumb } from '@/components/clip-thumb';
import { G, Icon } from '@/components/icon';
import { Tap } from '@/components/ui';
import { Fonts, Studio } from '@/constants/theme';
import { segLength, segStarts, totalLength, type Project } from '@/lib/projects';
import { getVoice, tracks } from '@/lib/voice';

/** Pixels per second on the timeline. */
export const PPS = 34;

/**
 * Scrollable timeline with a fixed playhead in the middle, like most phone editors:
 * drag the strip to scrub, tap a block to select it.
 */
export function Timeline({
  project,
  time,
  playing,
  selectedId,
  onScrub,
  onSelect,
  onAdd,
}: {
  project: Project;
  time: number;
  playing: boolean;
  selectedId: string | null;
  onScrub: (t: number) => void;
  onSelect: (id: string | null, start: number) => void;
  onAdd: () => void;
}) {
  const ref = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  const userScrolling = useRef(false);
  const half = width / 2;

  // Follow the playhead unless the user is dragging the strip.
  useEffect(() => {
    if (!userScrolling.current) ref.current?.scrollTo({ x: time * PPS, animated: false });
  }, [time, width]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (userScrolling.current && !playing) onScrub(Math.max(0, e.nativeEvent.contentOffset.x / PPS));
  };

  const starts = segStarts(project.segments);
  const end = totalLength(project);
  const voice = getVoice(project.voice);
  const track = tracks.find((t) => t.id === project.music);

  return (
    <View style={styles.wrap} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}>
      <ScrollView
        ref={ref}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onScrollBeginDrag={() => (userScrolling.current = true)}
        onMomentumScrollEnd={() => (userScrolling.current = false)}
        onScrollEndDrag={(e) => {
          // No momentum on a slow release: stop following the finger now.
          if (Math.abs(e.nativeEvent.velocity?.x ?? 0) < 0.05) userScrolling.current = false;
        }}
        contentContainerStyle={{ paddingHorizontal: half }}>
        <View>
          {/* Seconds ruler, so scene lengths can be read at a glance */}
          <View style={[styles.ruler, { width: Math.max(end, 1) * PPS }]}>
            {Array.from({ length: Math.floor(end / 2) + 1 }, (_, i) => (
              <Text key={i} style={[styles.tick, { left: i * 2 * PPS }]}>
                {i * 2}s
              </Text>
            ))}
          </View>
          <View style={styles.row}>
            {project.segments.map((s, i) => {
              const segStart = starts[i];
              const clip = project.clips.find((c) => c.id === s.clipId);
              const selected = s.id === selectedId;
              const w = segLength(s) * PPS;
              return (
                <Tap
                  key={s.id}
                  haptic="select"
                  onPress={() => onSelect(selected ? null : s.id, segStart)}
                  accessibilityLabel={`Scene, ${segLength(s).toFixed(1)} seconds${s.caption ? `: ${s.caption}` : ''}`}
                  accessibilityState={{ selected }}
                  style={[styles.block, { width: w - 2 }, selected && styles.blockSelected]}>
                  <ClipThumb clip={clip} style={StyleSheet.absoluteFill} showLength={false} at={s.in + 0.1} />
                  <View style={styles.blockShade} />
                  <Text style={styles.index}>{s.rank ? `#${s.rank}` : i + 1}</Text>
                  {project.captionsOn && s.caption ? (
                    <Text style={styles.caption} numberOfLines={1}>
                      {s.caption}
                    </Text>
                  ) : null}
                  <Text style={styles.len}>{segLength(s).toFixed(1)}s</Text>
                </Tap>
              );
            })}
            <Tap onPress={onAdd} style={styles.add} accessibilityLabel="Add clips">
              <Icon glyph={G.plus} size={20} color="#fff" />
            </Tap>
          </View>
          {voice ? (
            <View style={[styles.track, styles.voiceTrack, { width: end * PPS }]}>
              <Icon glyph={G.voice} size={11} color="#C9D4FF" />
              <Text style={styles.trackText}>Voice · {voice.name}</Text>
            </View>
          ) : null}
          {track ? (
            <View style={[styles.track, styles.musicTrack, { width: end * PPS }]}>
              <Icon glyph={G.music} size={11} color="#BDEBD5" />
              <Text style={styles.trackText}>{track.name}</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
      <View pointerEvents="none" style={[styles.playhead, { left: half - 1 }]} />
      <View pointerEvents="none" style={[styles.playheadCap, { left: half - 5 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 132, justifyContent: 'center' },
  ruler: { height: 14, marginBottom: 2 },
  tick: { position: 'absolute', top: 0, color: Studio.faint, fontFamily: Fonts.medium, fontSize: 9, fontVariant: ['tabular-nums'] },
  // Blocks are 2 px narrower than their time and spaced 2 px apart, so each starts exactly at its second.
  row: { flexDirection: 'row', alignItems: 'center', height: 58 },
  block: { height: 54, marginRight: 2, borderRadius: 10, overflow: 'hidden', borderWidth: 2, borderColor: 'transparent' },
  blockSelected: { borderColor: '#fff', boxShadow: '0 0 0 3px rgba(86,105,255,0.6)' },
  blockShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 26, backgroundColor: 'rgba(8,10,24,0.45)' },
  // Scene number (or rank) on a dark chip, so scenes can be told apart at a glance.
  index: {
    position: 'absolute',
    top: 4,
    left: 4,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 8,
    overflow: 'hidden',
    textAlign: 'center',
    color: '#fff',
    backgroundColor: 'rgba(8,10,24,0.6)',
    fontFamily: Fonts.bold,
    fontSize: 10,
    lineHeight: 16,
  },
  caption: { position: 'absolute', left: 5, right: 5, bottom: 3, color: '#fff', fontFamily: Fonts.medium, fontSize: 9 },
  len: {
    position: 'absolute',
    right: 4,
    top: 4,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 8,
    overflow: 'hidden',
    color: '#fff',
    backgroundColor: 'rgba(8,10,24,0.6)',
    fontFamily: Fonts.semibold,
    fontSize: 9,
    lineHeight: 16,
  },
  add: {
    width: 44,
    height: 54,
    marginLeft: 6,
    borderRadius: 10,
    backgroundColor: Studio.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 16, marginTop: 4, borderRadius: 4, paddingHorizontal: 6 },
  voiceTrack: { backgroundColor: 'rgba(86,105,255,0.45)' },
  musicTrack: { backgroundColor: 'rgba(48,164,108,0.45)' },
  trackText: { color: '#fff', fontFamily: Fonts.medium, fontSize: 9 },
  playhead: { position: 'absolute', top: 20, bottom: 12, width: 2, borderRadius: 1, backgroundColor: '#fff' },
  playheadCap: { position: 'absolute', top: 14, width: 10, height: 10, borderRadius: 5, backgroundColor: '#fff' },
});
