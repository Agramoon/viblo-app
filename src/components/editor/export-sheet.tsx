import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Platform as RNPlatform, Share, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';

import { G, Icon } from '@/components/icon';
import { Tap } from '@/components/ui';
import { Colors, Fonts, Gradient, Studio } from '@/constants/theme';
import { haptic } from '@/lib/haptics';
import { formatTime, isSample, platformLabel, totalLength, type Platform, type Project } from '@/lib/projects';
import { getVoice } from '@/lib/voice';

type Quality = NonNullable<Project['exportQuality']>;
const qualities: { id: Quality; label: string }[] = [
  { id: '720p', label: '720p' },
  { id: '1080p', label: '1080p' },
  { id: '4k', label: '4K' },
];
const stages = ['Rendering scenes', 'Burning in captions', 'Mixing voice and music', 'Finishing up'];
const RENDER_MS = 4200;

/**
 * Export, simulated: pick where it's going and the quality, watch it render, then share.
 * Drawn inside the editor (not a system modal) so it also works in the web preview.
 */
export function ExportSheet({
  project,
  bottomInset,
  onClose,
  onExported,
  onDone,
}: {
  project: Project;
  bottomInset: number;
  onClose: () => void;
  onExported: (platform: Platform, quality: Quality) => void;
  onDone: () => void;
}) {
  const [step, setStep] = useState<'options' | 'rendering' | 'done'>('options');
  const [platform, setPlatform] = useState<Platform>(project.platform);
  const [quality, setQuality] = useState<Quality>(project.exportQuality ?? '1080p');
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const start = () => {
    setStep('rendering');
    const began = Date.now();
    timer.current = setInterval(() => {
      const p = Math.min(1, (Date.now() - began) / RENDER_MS);
      setProgress(p);
      if (p >= 1) {
        if (timer.current) clearInterval(timer.current);
        haptic.success();
        onExported(platform, quality);
        setStep('done');
      }
    }, 60);
  };

  const share = () => {
    const own = project.clips.find((c) => !isSample(c.uri));
    const message = `${project.title} — made with Viblo`;
    // iOS can attach a file by url; elsewhere share the text.
    Share.share(RNPlatform.OS === 'ios' && own ? { url: own.uri, message } : { message }).catch(() => {});
  };

  const voice = getVoice(project.voice);
  const scenes = project.segments.length;
  const stage = stages[Math.min(stages.length - 1, Math.floor(progress * stages.length))];

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View entering={FadeIn.duration(180)} style={styles.backdrop}>
        <Tap haptic={false} onPress={step === 'rendering' ? undefined : onClose} style={StyleSheet.absoluteFill} accessibilityLabel="Close export" />
      </Animated.View>
      <Animated.View entering={SlideInDown.duration(260)} style={[styles.sheet, { paddingBottom: bottomInset + 16 }]}>
        <View style={styles.grabber} />

        {step === 'options' ? (
          <>
            <Text style={styles.title}>Export video</Text>
            <Text style={styles.sub}>
              {formatTime(totalLength(project))} · {scenes} {scenes === 1 ? 'scene' : 'scenes'}
              {project.captionsOn ? ' · captions' : ''}
              {voice ? ` · voice: ${voice.name}` : ''}
            </Text>

            <Text style={styles.label}>Made for</Text>
            <View style={styles.row}>
              {(Object.keys(platformLabel) as Platform[]).map((k) => (
                <Option key={k} label={platformLabel[k]} selected={platform === k} onPress={() => setPlatform(k)} />
              ))}
            </View>

            <Text style={styles.label}>Quality</Text>
            <View style={styles.row}>
              {qualities.map((q) => (
                <Option key={q.id} label={q.label} selected={quality === q.id} onPress={() => setQuality(q.id)} />
              ))}
            </View>

            <Tap onPress={start} disabled={!scenes} style={[styles.primary, !scenes && { opacity: 0.4 }]} rippleColor="rgba(255,255,255,0.3)">
              <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.primaryFill}>
                <Icon glyph={G.export} size={18} color="#fff" />
                <Text style={styles.primaryText}>Export</Text>
              </LinearGradient>
            </Tap>
          </>
        ) : null}

        {step === 'rendering' ? (
          <View style={styles.center}>
            <Text style={styles.title}>Exporting…</Text>
            <Text style={styles.sub}>{stage}</Text>
            <View style={styles.bar}>
              <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[styles.barFill, { width: `${Math.round(progress * 100)}%` }]} />
            </View>
            <Text style={styles.percent}>{Math.round(progress * 100)}%</Text>
          </View>
        ) : null}

        {step === 'done' ? (
          <Animated.View entering={FadeIn} style={styles.center}>
            <View style={styles.doneIcon}>
              <Icon glyph={G.check} size={30} color="#fff" />
            </View>
            <Text style={styles.title}>Your edit is saved</Text>
            <Text style={styles.sub}>
              {platformLabel[platform]} · {quality === '4k' ? '4K' : quality} · in Projects
            </Text>
            <Text style={styles.preview}>Preview build: video files come in a later version.</Text>
            <Tap onPress={share} style={styles.primary} rippleColor="rgba(255,255,255,0.3)">
              <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.primaryFill}>
                <Icon glyph={G.share} size={18} color="#fff" />
                <Text style={styles.primaryText}>Share</Text>
              </LinearGradient>
            </Tap>
            <View style={styles.row}>
              <Tap onPress={onClose} style={styles.secondary}>
                <Text style={styles.secondaryText}>Keep editing</Text>
              </Tap>
              <Tap onPress={onDone} style={styles.secondary}>
                <Text style={styles.secondaryText}>Done</Text>
              </Tap>
            </View>
          </Animated.View>
        ) : null}
      </Animated.View>
    </View>
  );
}

function Option({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Tap haptic="select" onPress={onPress} style={[styles.option, selected && styles.optionOn]} accessibilityState={{ selected }}>
      <Text style={[styles.optionText, selected && styles.optionTextOn]} numberOfLines={1}>
        {label}
      </Text>
    </Tap>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Studio.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 10,
  },
  grabber: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.25)', marginBottom: 8 },
  title: { color: '#fff', fontFamily: Fonts.bold, fontSize: 22, textAlign: 'center' },
  sub: { color: 'rgba(255,255,255,0.6)', fontFamily: Fonts.regular, fontSize: 14, textAlign: 'center' },
  preview: {
    alignSelf: 'center',
    color: '#FFD43B',
    backgroundColor: 'rgba(255,212,59,0.12)',
    fontFamily: Fonts.medium,
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: 'hidden',
    textAlign: 'center',
  },
  label: { color: 'rgba(255,255,255,0.5)', fontFamily: Fonts.semibold, fontSize: 12, letterSpacing: 0.4, textTransform: 'uppercase', marginTop: 8 },
  row: { flexDirection: 'row', gap: 8 },
  option: { flex: 1, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  optionOn: { backgroundColor: Colors.blueDeep },
  optionText: { color: 'rgba(255,255,255,0.8)', fontFamily: Fonts.medium, fontSize: 13 },
  optionTextOn: { color: '#fff' },
  primary: { borderRadius: 27, overflow: 'hidden', marginTop: 14, alignSelf: 'stretch' },
  primaryFill: { height: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  primaryText: { color: '#fff', fontFamily: Fonts.semibold, fontSize: 17 },
  secondary: { flex: 1, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: '#fff', fontFamily: Fonts.semibold, fontSize: 15 },
  center: { alignItems: 'stretch', gap: 10, paddingVertical: 8 },
  bar: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden', marginTop: 12 },
  barFill: { height: 8, borderRadius: 4 },
  percent: { color: 'rgba(255,255,255,0.6)', fontFamily: Fonts.semibold, fontSize: 13, textAlign: 'center' },
  doneIcon: { alignSelf: 'center', width: 64, height: 64, borderRadius: 32, backgroundColor: '#30A46C', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
});
