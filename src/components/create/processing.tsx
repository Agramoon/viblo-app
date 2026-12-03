import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useEffectEvent, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Photo } from '@/components/photo';
import { Colors, Font, Studio, Type } from '@/constants/theme';
import type { PhotoKey } from '@/content/media';
import type { Tool } from '@/content/tools';
import { haptic } from '@/lib/haptics';

const STAGE_MS = 950;
const REVEAL_MS = 520;
const FRAME_W = 196;
const FRAME_H = Math.round((FRAME_W * 16) / 9);

/** Sample scenes, used when the video isn't being built from the user's own photos. */
const scenes: PhotoKey[] = ['surfWave', 'lakeSunset', 'greenPeaks', 'snowRange', 'duskWater', 'skateStreet'];

/**
 * The simulated AI at work, shown as the video itself coming together: each stage cuts to a new
 * scene inside a 9:16 frame, the stage name is the caption, and story bars along the top fill as
 * it goes, with a haptic tick per stage. At the end the frame grows and the screen dims into the
 * dark editor, then `onDone` opens it.
 */
export function Processing({ tool, uris, onDone }: { tool: Tool; uris?: string[]; onDone: () => void }) {
  const stages = tool.stages;
  const n = stages.length;
  const [done, setDone] = useState(0);
  const still = useReducedMotion();
  const progress = useSharedValue(0);
  const push = useSharedValue(0);
  const reveal = useSharedValue(0);
  const finish = useEffectEvent(onDone);
  const finished = done >= n;

  useEffect(() => {
    if (finished) {
      haptic.success();
      reveal.set(withTiming(1, { duration: REVEAL_MS, easing: Easing.inOut(Easing.cubic) }));
      const t = setTimeout(() => finish(), REVEAL_MS + 60);
      return () => clearTimeout(t);
    }
    progress.set(withTiming(done + 1, { duration: STAGE_MS, easing: Easing.linear }));
    // Each scene pushes in slowly, like the finished video will.
    push.set(0);
    push.set(withTiming(1, { duration: STAGE_MS, easing: Easing.out(Easing.quad) }));
    const t = setTimeout(() => {
      haptic.select();
      setDone((d) => d + 1);
    }, STAGE_MS);
    return () => clearTimeout(t);
  }, [done, finished, progress, push, reveal]);

  const current = Math.min(done, n - 1);
  const uri = uris?.length ? uris[current % uris.length] : undefined;

  const dim = useAnimatedStyle(() => ({ opacity: reveal.get() }));
  const frame = useAnimatedStyle(() => ({ transform: [{ scale: still ? 1 : 1 + reveal.get() * 0.14 }] }));
  const zoom = useAnimatedStyle(() => ({ transform: [{ scale: still ? 1 : 1.02 + push.get() * 0.07 }] }));
  const words = useAnimatedStyle(() => ({ opacity: 1 - reveal.get() }));

  return (
    <View style={styles.root}>
      {/* Dims the light page to the editor's dark, so the editor arrives without a flash. */}
      <LinearGradient pointerEvents="none" colors={['rgba(13,18,30,0)', 'rgba(0,144,255,0.10)', 'rgba(0,144,255,0.34)']} locations={[0, 0.55, 1]} style={styles.glow} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dim, dim]} />

      <Animated.View style={[styles.frame, frame]}>
        {/* A straight cut between scenes, as in the finished video. */}
        <Animated.View key={current} style={[StyleSheet.absoluteFill, zoom]}>
          {uri ? <Photo uri={uri} backdrop={false} fade={0} style={StyleSheet.absoluteFill} /> : <Photo name={scenes[current % scenes.length]} thumb fade={0} style={StyleSheet.absoluteFill} />}
        </Animated.View>
        <LinearGradient colors={['rgba(0,0,0,0.28)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.55)']} locations={[0, 0.2, 0.55, 1]} style={StyleSheet.absoluteFill} />
        <View style={styles.bars}>
          {stages.map((s, i) => (
            <Bar key={s} index={i} progress={progress} />
          ))}
        </View>
        <Animated.Text key={`c${current}`} entering={FadeIn.duration(260)} style={styles.caption} accessibilityLiveRegion="polite">
          {finished ? 'Ready' : stages[current]}
        </Animated.Text>
      </Animated.View>

      <Animated.View style={[styles.words, words]}>
        <Text style={styles.title} accessibilityRole="header">
          Creating your video
        </Text>
        <Text style={styles.step}>
          Step {current + 1} of {n}
        </Text>
      </Animated.View>
    </View>
  );
}

/** One story bar: empty, filling, or full, depending on how far the build has got. */
function Bar({ index, progress }: { index: number; progress: SharedValue<number> }) {
  const fill = useAnimatedStyle(() => ({ width: `${Math.min(1, Math.max(0, progress.get() - index)) * 100}%` }));
  return (
    <View style={styles.bar}>
      <Animated.View style={[styles.barFill, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  dim: { backgroundColor: Studio.bg },
  glow: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%' },
  frame: {
    width: FRAME_W,
    height: FRAME_H,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: Studio.surface,
    boxShadow: '0 28px 70px rgba(0,90,220,0.35), 0 4px 12px rgba(0,0,0,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  bars: { position: 'absolute', top: 12, left: 12, right: 12, flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.4)', overflow: 'hidden' },
  barFill: { height: 3, borderRadius: 2, backgroundColor: '#fff' },
  caption: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 22,
    color: '#fff',
    ...Font.bold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.2,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
  },
  words: { alignItems: 'center', marginTop: 40 },
  title: { ...Type.hero, color: Colors.ink, textAlign: 'center' },
  step: { ...Type.subhead, color: Colors.secondary, marginTop: 8, fontVariant: ['tabular-nums'] },
});
