import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useEffectEvent, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { G, Icon } from '@/components/icon';
import { Colors, Fonts, Gradient, Radius } from '@/constants/theme';
import type { Tool } from '@/content/tools';
import { haptic } from '@/lib/haptics';

const STAGE_MS = 900;

/**
 * The simulated AI at work: a pulsing glyph, the tool's stages ticking off one by one,
 * and a progress bar. Calls `onDone` shortly after the last stage.
 */
export function Processing({ tool, onDone }: { tool: Tool; onDone: () => void }) {
  const stages = tool.stages;
  const n = stages.length;
  const [done, setDone] = useState(0);
  const reduced = useReducedMotion();
  const pulse = useSharedValue(0);
  const progress = useSharedValue(0);
  const finish = useEffectEvent(onDone);

  useEffect(() => {
    if (reduced) return;
    pulse.set(withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.ease) }), -1, true));
    return () => cancelAnimation(pulse);
  }, [pulse, reduced]);

  // Each stage takes STAGE_MS; the bar fills smoothly while it runs.
  useEffect(() => {
    if (done >= n) {
      progress.set(withTiming(1, { duration: 200 }));
      const t = setTimeout(() => finish(), 450);
      return () => clearTimeout(t);
    }
    progress.set(withTiming((done + 1) / n, { duration: STAGE_MS, easing: Easing.linear }));
    const t = setTimeout(() => {
      haptic.select();
      setDone((d) => d + 1);
    }, STAGE_MS);
    return () => clearTimeout(t);
  }, [done, n, progress]);

  const halo = useAnimatedStyle(() => ({
    opacity: 0.45 - pulse.get() * 0.3,
    transform: [{ scale: 1 + pulse.get() * 0.22 }],
  }));
  const core = useAnimatedStyle(() => ({ transform: [{ scale: 1 + pulse.get() * 0.05 }] }));
  const bar = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));

  const current = Math.min(done, n - 1);
  const percent = n ? Math.round((done / n) * 100) : 100;

  return (
    <View style={styles.root}>
      <View style={styles.hero}>
        <View style={styles.orb}>
          <Animated.View style={[styles.halo, halo]} />
          <Animated.View style={[styles.core, core]}>
            <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
            <Icon glyph={tool.glyph} size={40} color="#fff" />
          </Animated.View>
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {done >= n ? 'Almost there' : 'Creating your video'}
        </Text>
        <Text style={styles.subtitle} accessibilityLiveRegion="polite">
          {done >= n ? 'Opening the editor…' : `${stages[current]}…`}
        </Text>
      </View>

      <View style={styles.progressRow}>
        <View style={styles.track}>
          <Animated.View style={[styles.fill, bar]}>
            <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
          </Animated.View>
        </View>
        <Text style={styles.percent}>{percent}%</Text>
      </View>

      <View style={styles.list}>
        {stages.map((stage, i) => {
          const state = i < done ? 'done' : i === done ? 'active' : 'todo';
          return (
            <View key={stage} style={[styles.item, i > 0 && styles.itemLine]}>
              <View style={styles.mark}>
                {state === 'done' ? (
                  <Icon glyph={G.checkCircle} size={22} color={Colors.blueDeep} />
                ) : state === 'active' ? (
                  <ActivityIndicator size="small" color={Colors.blueDeep} />
                ) : (
                  <View style={styles.ring} />
                )}
              </View>
              <Text style={[styles.stage, state === 'todo' && styles.stageTodo]}>{stage}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const ORB = 132;
const CORE = 96;

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 20, justifyContent: 'center' },
  hero: { alignItems: 'center' },
  orb: { width: ORB, height: ORB, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: ORB, height: ORB, borderRadius: ORB / 2, backgroundColor: Colors.blueLight },
  core: {
    width: CORE,
    height: CORE,
    borderRadius: CORE / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 10px 28px rgba(25,65,227,0.35)',
  },
  title: { fontFamily: Fonts.bold, fontSize: 24, lineHeight: 30, letterSpacing: -0.4, color: Colors.ink, marginTop: 22 },
  subtitle: { fontFamily: Fonts.regular, fontSize: 15, lineHeight: 21, color: Colors.ink70, marginTop: 4, textAlign: 'center' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 28, marginBottom: 14 },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: 'rgba(15,15,17,0.08)', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3, overflow: 'hidden' },
  percent: { width: 40, textAlign: 'right', fontFamily: Fonts.semibold, fontSize: 13, color: Colors.ink70 },
  list: { backgroundColor: Colors.card, borderRadius: Radius.card, paddingHorizontal: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50 },
  itemLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.line },
  mark: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  ring: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: 'rgba(15,15,17,0.2)' },
  stage: { flex: 1, fontFamily: Fonts.medium, fontSize: 15, color: Colors.ink },
  stageTodo: { color: Colors.ink45 },
});
