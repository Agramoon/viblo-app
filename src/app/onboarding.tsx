import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Photo } from '@/components/mocks';
import { GradientButton, Logo, T, Tap } from '@/components/ui';
import { Colors, Fonts, Gradient, Radius } from '@/constants/theme';
import { onboardingPages, platforms } from '@/content/site';
import { haptic } from '@/lib/haptics';
import { useOnboarding } from '@/lib/onboarding';

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { finish } = useOnboarding();
  const scroller = useRef<ScrollViewInstance>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [index, setIndex] = useState(0);
  const last = index === onboardingPages.length - 1;

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.width || height !== size.height) setSize({ width, height });
  };

  /** Page a Next tap is scrolling to; scroll events are ignored until it lands. */
  const target = useRef<number | null>(null);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!size.width) return;
    const x = e.nativeEvent.contentOffset.x;
    if (target.current !== null) {
      if (Math.abs(x - target.current * size.width) > 1) return;
      target.current = null;
    }
    const i = Math.round(x / size.width);
    if (i !== index && i >= 0 && i < onboardingPages.length) {
      setIndex(i);
      haptic.select();
    }
  };

  const done = () => {
    haptic.success();
    finish();
  };

  const next = () => {
    if (last) return done();
    const n = index + 1;
    target.current = n;
    setIndex(n);
    haptic.select();
    // Web: jump. Chromium's smooth scroll fights scroll-snap and can drop the target.
    scroller.current?.scrollTo({ x: n * size.width, animated: Platform.OS !== 'web' });
  };

  return (
    <View style={styles.root}>
      <View style={[styles.top, { paddingTop: insets.top, height: insets.top + 52 }]}>
        <Logo size={20} />
        {!last ? (
          <Tap onPress={done} haptic={false} style={styles.skip} accessibilityLabel="Skip introduction">
            <Text style={styles.skipText}>Skip</Text>
          </Tap>
        ) : null}
      </View>

      <View style={{ flex: 1 }} onLayout={onLayout}>
        {size.width > 0 ? (
          <ScrollView
            ref={scroller}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}>
            {onboardingPages.map((page, i) => (
              <View key={page.title} style={[styles.page, { width: size.width, height: size.height }]}>
                <View style={styles.media}>
                  <Photo name={page.photo} style={StyleSheet.absoluteFill} />
                  <LinearGradient colors={['transparent', 'rgba(15,15,17,0.35)']} style={styles.mediaShade} />
                  <PageArt index={i} />
                </View>
                <View style={styles.copy}>
                  <T variant="label" center style={styles.kicker}>
                    {page.kicker}
                  </T>
                  <T variant="h2" center style={styles.title} accessibilityRole="header">
                    {page.title}
                  </T>
                  <T center style={styles.body}>
                    {page.body}
                  </T>
                </View>
              </View>
            ))}
          </ScrollView>
        ) : null}
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.dots} accessibilityLabel={`Page ${index + 1} of ${onboardingPages.length}`}>
          {onboardingPages.map((p, i) => (
            <View key={p.title} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        <GradientButton label={last ? 'Get started' : 'Next'} onPress={next} style={styles.cta} />
      </View>
    </View>
  );
}

/** A small piece of product UI floating over each photo. */
function PageArt({ index }: { index: number }) {
  if (index === 0) {
    return (
      <View style={styles.artBottom}>
        <Text style={styles.caption}>Made in minutes</Text>
      </View>
    );
  }
  if (index === 1) {
    return (
      <View style={[styles.artBottom, styles.panel]}>
        <Text style={styles.panelLabel}>Auto clipping · 3 highlights found</Text>
        <View style={styles.track}>
          <View style={[styles.clip, { flex: 3 }]} />
          <View style={[styles.clip, styles.clipOn, { flex: 2 }]} />
          <View style={styles.playhead} />
          <View style={[styles.clip, { flex: 2 }]} />
          <View style={[styles.clip, styles.clipOn, { flex: 1 }]} />
        </View>
      </View>
    );
  }
  if (index === 2) {
    return (
      <View style={[styles.artBottom, styles.panel, styles.waveRow]}>
        <LinearGradient colors={Gradient.button} style={styles.play} />
        <View style={styles.bars}>
          {Array.from({ length: 22 }, (_, i) => (
            <View key={i} style={[styles.bar, { height: 6 + ((i * 7) % 5) * 4 + (i % 3) * 3 }]} />
          ))}
        </View>
      </View>
    );
  }
  return (
    <View style={[styles.artBottom, styles.chips]}>
      {platforms.map((p) => (
        <View key={p} style={styles.chip}>
          <Text style={styles.chipText}>{p}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  skip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: Radius.pill, backgroundColor: Colors.pill },
  skipText: { fontFamily: Fonts.medium, fontSize: 15, color: Colors.ink },
  page: { paddingHorizontal: 16 },
  media: { flex: 1, borderRadius: 32, overflow: 'hidden', backgroundColor: Colors.line },
  mediaShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%' },
  copy: { paddingHorizontal: 12, paddingTop: 22, paddingBottom: 4, minHeight: 184 },
  kicker: { color: Colors.link, marginBottom: 10 },
  title: { fontSize: 29, lineHeight: 32 },
  body: { marginTop: 10, fontSize: 16, lineHeight: 23 },
  bottom: { paddingHorizontal: 20, paddingTop: 6, alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 7, marginBottom: 18 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(15,15,17,0.18)' },
  dotActive: { width: 22, backgroundColor: Colors.blueDeep },
  cta: { alignSelf: 'stretch' },
  artBottom: { position: 'absolute', left: 18, right: 18, bottom: 18, alignItems: 'center' },
  caption: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: '#fff',
    textTransform: 'uppercase',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    overflow: 'hidden',
  },
  panel: {
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 16,
    padding: 14,
    alignItems: 'stretch',
    boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
  },
  panelLabel: { fontFamily: Fonts.semibold, fontSize: 13, color: Colors.ink },
  track: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10 },
  clip: { height: 14, borderRadius: 4, backgroundColor: Colors.pill },
  clipOn: { backgroundColor: Colors.blueLight },
  playhead: { width: 3, height: 26, borderRadius: 2, backgroundColor: Colors.blueDeep },
  waveRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 40, paddingVertical: 12 },
  play: { width: 30, height: 30, borderRadius: 15 },
  bars: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bar: { width: 3, borderRadius: 2, backgroundColor: Colors.blueLight },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, left: 10, right: 10 },
  chip: { backgroundColor: '#fff', borderRadius: Radius.pill, paddingVertical: 8, paddingHorizontal: 11 },
  chipText: { fontFamily: Fonts.semibold, fontSize: 12.5, color: Colors.ink },
});

