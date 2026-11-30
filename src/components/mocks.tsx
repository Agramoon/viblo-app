import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useVideoPlayer, VideoView } from 'expo-video';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Fonts, Gradient, Radius } from '@/constants/theme';
import { Media, type PhotoKey } from '@/content/media';
import type { Feature } from '@/content/site';

export function Photo({ name, style }: { name: PhotoKey; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.photo, style]}>
      <Image source={Media[name]} style={StyleSheet.absoluteFill} contentFit="cover" />
    </View>
  );
}

/** A phone outline with footage inside, like the site's product shots. */
/**
 * Font size for a mock caption so its longest word fits on one line. Without this, iOS breaks
 * long words inside narrow phones ("COMMENT / ARY"). Bold uppercase Bricolage runs about
 * 0.72 em per letter; the room left is the phone width minus the caption insets and padding.
 */
function captionSize(caption: string, phoneWidth: number) {
  const longest = Math.max(...caption.split(/\s+/).map((w) => w.length));
  const room = phoneWidth - 12 - 12 - 6;
  const fontSize = Math.max(7, Math.min(11, room / (longest * 0.72)));
  return { fontSize, lineHeight: Math.round(fontSize * 1.27) };
}

export function PhoneMock({
  children,
  caption,
  width = 132,
  style,
}: {
  children: ReactNode;
  caption?: string;
  width?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.phone, { width, height: width * 1.95, borderRadius: width * 0.17 }, style]}>
      <View style={[styles.phoneScreen, { borderRadius: width * 0.13 }]}>
        {children}
        {caption ? (
          <View style={styles.captionWrap}>
            <Text style={[styles.caption, captionSize(caption, width)]}>{caption}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.island} />
    </View>
  );
}

export function LoopVideo() {
  const player = useVideoPlayer(Media.montage, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  return (
    <VideoView
      player={player}
      style={StyleSheet.absoluteFill}
      contentFit="cover"
      nativeControls={false}
      playsInline
      pointerEvents="none"
    />
  );
}

function Bars({ count = 18 }: { count?: number }) {
  return (
    <View style={styles.bars}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.bar, { height: 6 + ((i * 7) % 5) * 5 + (i % 3) * 3 }]} />
      ))}
    </View>
  );
}

function PromptBox({ label }: { label: string }) {
  return (
    <View style={styles.prompt}>
      <Text style={styles.promptText}>What video do you want to create?</Text>
      <View style={styles.promptRow}>
        <View style={styles.chip} />
        <View style={styles.chip} />
        <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.promptBtn}>
          <Text style={styles.promptBtnText}>{label}</Text>
        </LinearGradient>
      </View>
    </View>
  );
}

/** Illustration for a feature card, built from open-licence photos and drawn UI. */
export function FeatureArt({ feature, large }: { feature: Feature; large?: boolean }) {
  const h = large ? 300 : 210;
  switch (feature.art) {
    case 'strip':
      return (
        <View style={[styles.art, { height: h }]}>
          <View style={styles.strip}>
            <Photo name={feature.photo} style={styles.stripTile} />
            <Photo name="lakeSunset" style={styles.stripTile} />
            <Photo name="surfTube" style={styles.stripTile} />
            <Photo name="snowRange" style={styles.stripTile} />
          </View>
          <PromptBox label="Generate" />
        </View>
      );
    case 'timeline':
      return (
        <View style={[styles.art, { height: h }]}>
          <View style={styles.editor}>
            <Photo name={feature.photo} style={styles.editorPreview} />
            <View style={styles.track}>
              <View style={[styles.clip, { flex: 3 }]} />
              <View style={[styles.clip, { flex: 1 }]} />
              <View style={styles.playhead} />
              <View style={[styles.clip, { flex: 2 }]} />
            </View>
            <View style={[styles.track, { marginTop: 5 }]}>
              <View style={[styles.clip, { flex: 5, height: 5 }]} />
            </View>
          </View>
        </View>
      );
    case 'split':
      return (
        <View style={[styles.art, { height: h, flexDirection: 'row', gap: 18 }]}>
          <View style={{ gap: 14 }}>
            <Photo name="studioMic" style={styles.splitSource} />
            <Photo name={feature.photo} style={styles.splitSource} />
          </View>
          <PhoneMock width={large ? 124 : 92}>
            <Photo name="studioMic" style={{ flex: 1, borderRadius: 0 }} />
            <Photo name={feature.photo} style={{ flex: 1, borderRadius: 0 }} />
          </PhoneMock>
        </View>
      );
    case 'wave':
      return (
        <View style={[styles.art, { height: h }]}>
          <Photo name={feature.photo} style={styles.waveBg} />
          <View style={styles.waveCard}>
            <View style={styles.playDot} />
            <Bars />
          </View>
        </View>
      );
    default:
      return (
        <View style={[styles.art, { height: h }]}>
          <PhoneMock width={large ? 136 : 98} caption={feature.title}>
            <Photo name={feature.photo} style={{ flex: 1, borderRadius: 0 }} />
          </PhoneMock>
        </View>
      );
  }
}

const styles = StyleSheet.create({
  photo: { borderRadius: Radius.tile, overflow: 'hidden', backgroundColor: Colors.line },
  phone: { backgroundColor: '#17181F', padding: 5 },
  phoneScreen: { flex: 1, overflow: 'hidden', backgroundColor: '#000' },
  island: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    width: '30%',
    height: 9,
    borderRadius: 5,
    backgroundColor: '#17181F',
  },
  captionWrap: { position: 'absolute', left: 6, right: 6, bottom: '16%', alignItems: 'center' },
  caption: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    lineHeight: 14,
    color: '#fff',
    textAlign: 'center',
    textTransform: 'uppercase',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  art: { marginTop: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.tint, borderRadius: Radius.tile },
  strip: { flexDirection: 'row', gap: 6, paddingHorizontal: 12, alignSelf: 'stretch' },
  stripTile: { flex: 1, aspectRatio: 1 },
  prompt: {
    marginTop: 14,
    width: '78%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    boxShadow: '0 6px 18px rgba(25,65,227,0.12)',
  },
  promptText: { fontFamily: Fonts.regular, fontSize: 10, color: Colors.ink45 },
  promptRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  chip: { width: 18, height: 18, borderRadius: 5, backgroundColor: Colors.bg },
  promptBtn: { marginLeft: 'auto', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  promptBtnText: { fontFamily: Fonts.medium, fontSize: 10, color: '#fff' },
  editor: {
    width: '78%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    boxShadow: '0 6px 18px rgba(25,65,227,0.12)',
  },
  editorPreview: { height: 86, borderRadius: 6 },
  track: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10 },
  clip: { height: 12, borderRadius: 3, backgroundColor: Colors.pill },
  playhead: { width: 3, height: 22, borderRadius: 2, backgroundColor: Colors.blueDeep },
  splitSource: { width: 78, height: 50, borderRadius: 6 },
  waveBg: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0.9 },
  waveCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#fff',
    borderRadius: 30,
    paddingVertical: 10,
    paddingHorizontal: 14,
    boxShadow: '0 6px 18px rgba(0,0,0,0.18)',
  },
  playDot: { width: 22, height: 22, borderRadius: 11, backgroundColor: Colors.blueDeep },
  bars: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  bar: { width: 3, borderRadius: 2, backgroundColor: Colors.blueLight },
});
