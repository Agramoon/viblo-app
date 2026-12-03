import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { G, Icon } from '@/components/icon';
import { Photo } from '@/components/photo';
import { Tap } from '@/components/ui';
import { Colors, Font, Gradient } from '@/constants/theme';
import type { PhotoKey } from '@/content/media';
import type { Tool, ToolSlug } from '@/content/tools';

export const POSTER_WIDTH = 136;
const POSTER_HEIGHT = Math.round((POSTER_WIDTH * 16) / 9);

/**
 * A tool shown as a small vertical video frame that previews what the tool makes:
 * a rank badge, a split frame, a caption, a waveform. The frame is the app's subject
 * (9:16 short-form video), so the tool list looks like a shelf of videos, not a menu.
 */
export function ToolPoster({ tool, onPress }: { tool: Tool; onPress: () => void }) {
  return (
    <Tap onPress={onPress} accessibilityLabel={`${tool.title}. ${tool.blurb}`} style={styles.wrap}>
      <View style={styles.frame}>{art[tool.slug]()}</View>
      <Text style={styles.title} numberOfLines={2}>
        {tool.title}
      </Text>
      <Text style={styles.blurb} numberOfLines={2}>
        {tool.blurb}
      </Text>
    </Tap>
  );
}

/** Just the 9:16 preview of what a tool makes, at any width (used beside tips). */
export function ToolArt({ slug, width }: { slug: ToolSlug; width: number }) {
  return (
    <View style={[styles.frame, { width, height: Math.round((width * 16) / 9), borderRadius: width * 0.12 }]}>
      <View style={{ width: POSTER_WIDTH, height: POSTER_HEIGHT, transform: [{ scale: width / POSTER_WIDTH }], transformOrigin: 'top left' }}>
        {art[slug]()}
      </View>
    </View>
  );
}

/* ---------- Pieces the previews are built from ---------- */

/** A photo filling the frame, shaded at the bottom so what sits on it reads. */
function Scene({ name, children }: { name: PhotoKey; children?: ReactNode }) {
  return (
    <Photo name={name} thumb style={styles.fill}>
      <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.5)']} style={styles.shade} />
      {children}
    </Photo>
  );
}

function Caption({ children, highlight }: { children: string; highlight?: string }) {
  const words = children.split(' ');
  return (
    <Text style={styles.caption}>
      {words.map((w, i) => (
        <Text key={i} style={w === highlight ? styles.captionOn : undefined}>
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </Text>
      ))}
    </Text>
  );
}

function Bars({ color = Colors.blueDeep }: { color?: string }) {
  return (
    <View style={styles.bars}>
      {[6, 12, 8, 16, 10, 18, 7, 13, 9, 15, 6, 11].map((h, i) => (
        <View key={i} style={{ width: 2.5, height: h, borderRadius: 2, backgroundColor: color }} />
      ))}
    </View>
  );
}

/** A white strip of timeline blocks; `on` marks the highlighted ones. */
function Strip({ blocks }: { blocks: { flex: number; on?: boolean }[] }) {
  return (
    <View style={styles.strip}>
      {blocks.map((b, i) => (
        <View key={i} style={[styles.stripBlock, { flex: b.flex }, b.on && styles.stripOn]} />
      ))}
    </View>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <View style={styles.chip}>{children}</View>;
}

/* ---------- One preview per tool ---------- */

const art: Record<ToolSlug, () => ReactNode> = {
  'video-ranking': () => (
    <Scene name="skateStreet">
      <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.rank}>
        <Text style={styles.rankText}>#1</Text>
      </LinearGradient>
    </Scene>
  ),
  'video-commentary': () => (
    <Scene name="surfWave">
      <View style={styles.bottom}>
        <Text style={styles.boxed}>Then the wave broke.</Text>
      </View>
    </Scene>
  ),
  'ai-video-generator': () => (
    <Scene name="lakeSunset">
      <View style={styles.bottom}>
        <View style={styles.prompt}>
          <Icon glyph={G.sparkles} size={11} color={Colors.blueDeep} />
          <Text style={styles.promptText} numberOfLines={1}>
            Calm lake, sunset
          </Text>
        </View>
      </View>
    </Scene>
  ),
  'ai-image-generator': () => (
    <View style={styles.grid}>
      {(['greenPeaks', 'duskWater', 'snowRange', 'surfTube'] as const).map((k) => (
        <Photo key={k} name={k} thumb style={styles.gridCell} />
      ))}
    </View>
  ),
  'auto-clipping': () => (
    <Scene name="surfTube">
      <View style={styles.bottom}>
        <Strip blocks={[{ flex: 3 }, { flex: 2, on: true }, { flex: 2 }, { flex: 1.5, on: true }, { flex: 1 }]} />
      </View>
    </Scene>
  ),
  'auto-highlights': () => (
    <Scene name="skateIndoor">
      <View style={styles.top}>
        <Chip>
          <Icon glyph={G.highlights} size={11} color={Colors.blueDeep} />
          <Text style={styles.chipText}>Best moment</Text>
        </Chip>
      </View>
      <View style={styles.bottom}>
        <Strip blocks={[{ flex: 2 }, { flex: 3, on: true }, { flex: 2 }]} />
      </View>
    </Scene>
  ),
  'split-screen': () => (
    <View style={styles.fill}>
      {/* Full size on top: a half is wider than 9:16, and the small crop would cut the microphone off. */}
      <Photo name="studioMic" style={styles.half} />
      <View style={styles.splitLine} />
      <Photo name="surfWave" thumb style={styles.half} />
    </View>
  ),
  'project-editor': () => (
    <Scene name="greenPeaks">
      <View style={styles.bottom}>
        <View style={styles.timeline}>
          {(['greenPeaks', 'lakeSunset', 'snowRange'] as const).map((k) => (
            <Photo key={k} name={k} thumb style={styles.timelineBlock} />
          ))}
          <View style={styles.playhead} />
        </View>
      </View>
    </Scene>
  ),
  'ai-voiceover-generator': () => (
    <Scene name="studioMic">
      <View style={styles.bottom}>
        <View style={styles.wave}>
          <View style={styles.waveDot} />
          <Bars />
        </View>
      </View>
    </Scene>
  ),
  'ai-voice-narration': () => (
    <Scene name="snowRange">
      <View style={styles.top}>
        <Chip>
          <Icon glyph={G.narration} size={11} color={Colors.blueDeep} />
          <Bars />
        </Chip>
      </View>
      <View style={styles.bottom}>
        <Caption>It started like any other day.</Caption>
      </View>
    </Scene>
  ),
  'video-transcriber': () => (
    <Scene name="micKit">
      <View style={styles.bottom}>
        <Caption highlight="simple.">The trick is to start simple.</Caption>
      </View>
    </Scene>
  ),
  'video-ranking-insights': () => (
    <Scene name="duskWater">
      <View style={styles.top}>
        <View style={styles.score}>
          <Text style={styles.scoreText}>93</Text>
        </View>
      </View>
      <View style={[styles.bottom, styles.meters]}>
        {[0.92, 0.7, 0.84].map((v, i) => (
          <View key={i} style={styles.meter}>
            <View style={[styles.meterFill, { width: `${v * 100}%` }]} />
          </View>
        ))}
      </View>
    </Scene>
  ),
  'photo-to-video': () => (
    <Scene name="greenPeaks">
      <View style={styles.top}>
        <Chip>
          <Icon glyph={G.photoVideo} size={11} color={Colors.blueDeep} />
          <Text style={styles.chipText}>Now moving</Text>
        </Chip>
      </View>
      <View style={styles.bottom}>
        <Strip blocks={[{ flex: 2, on: true }, { flex: 2, on: true }, { flex: 1 }]} />
      </View>
    </Scene>
  ),
  'video-to-video': () => (
    <View style={styles.fill}>
      <Photo name="surfWave" thumb style={styles.half} />
      <View style={styles.splitLine} />
      <Photo name="duskWater" thumb style={[styles.half, styles.restyled]} />
      <View style={styles.badgeMid}>
        <Chip>
          <Icon glyph={G.videoVideo} size={11} color={Colors.blueDeep} />
          <Text style={styles.chipText}>New look</Text>
        </Chip>
      </View>
    </View>
  ),
  'ugc-factory': () => (
    <Scene name="skateStreet">
      <View style={styles.top}>
        <Chip>
          <Icon glyph={G.ugc} size={11} color={Colors.blueDeep} />
          <Text style={styles.chipText}>Maya</Text>
        </Chip>
      </View>
      <View style={styles.bottom}>
        <Caption highlight="obsessed">I’m obsessed with this</Caption>
      </View>
    </Scene>
  ),
  'cinema-studio': () => (
    <Scene name="snowRange">
      <View style={styles.letterbox} />
      <View style={[styles.letterbox, styles.letterboxBottom]} />
      <View style={styles.bottom}>
        <Chip>
          <Icon glyph={G.cinema} size={11} color={Colors.blueDeep} />
          <Text style={styles.chipText}>Dolly in · 35mm</Text>
        </Chip>
      </View>
    </Scene>
  ),
  'ai-canvas': () => (
    <View style={styles.grid}>
      {(['lakeSunset', 'duskWater', 'greenPeaks', 'snowRange'] as const).map((k) => (
        <Photo key={k} name={k} thumb style={styles.gridCell} />
      ))}
      <View style={styles.badgeMid}>
        <Chip>
          <Icon glyph={G.canvas} size={11} color={Colors.blueDeep} />
          <Text style={styles.chipText}>Make it sunset</Text>
        </Chip>
      </View>
    </View>
  ),
  relight: () => (
    <Scene name="studioMic">
      <LinearGradient colors={['rgba(255,170,60,0.45)', 'rgba(255,170,60,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fillAbs} />
      <View style={styles.top}>
        <Chip>
          <Icon glyph={G.relight} size={11} color={Colors.blueDeep} />
          <Text style={styles.chipText}>Golden hour</Text>
        </Chip>
      </View>
    </Scene>
  ),
  'faceless-video': () => (
    <Scene name="duskWater">
      <View style={styles.top}>
        <Chip>
          <Icon glyph={G.voice} size={11} color={Colors.blueDeep} />
          <Bars />
        </Chip>
      </View>
      <View style={styles.bottom}>
        <Caption highlight="hear.">A story most people never hear.</Caption>
      </View>
    </Scene>
  ),
  upscale: () => (
    <Scene name="surfTube">
      <View style={styles.top}>
        <View style={styles.score}>
          <Text style={styles.scoreText}>4K</Text>
        </View>
      </View>
    </Scene>
  ),
  dubbing: () => (
    <Scene name="micKit">
      <View style={styles.top}>
        <Chip>
          <Icon glyph={G.dub} size={11} color={Colors.blueDeep} />
          <Text style={styles.chipText}>English → Spanish</Text>
        </Chip>
      </View>
      <View style={styles.bottom}>
        <Caption highlight="sencillo.">El truco es empezar sencillo.</Caption>
      </View>
    </Scene>
  ),
};

const textShadow = { textShadowColor: 'rgba(0,0,0,0.7)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 5 };

const styles = StyleSheet.create({
  wrap: { width: POSTER_WIDTH },
  frame: { width: POSTER_WIDTH, height: POSTER_HEIGHT, borderRadius: 16, overflow: 'hidden', backgroundColor: '#E5E7EB' },
  title: { ...Font.semibold, fontSize: 14.5, lineHeight: 18, color: '#0F0F11', marginTop: 9 },
  blurb: { ...Font.regular, fontSize: 13, lineHeight: 17, color: 'rgba(15,15,17,0.7)', marginTop: 1 },

  fill: { flex: 1 },
  fillAbs: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  restyled: { opacity: 0.92 },
  badgeMid: { position: 'absolute', left: 0, right: 0, top: '46%', alignItems: 'center' },
  letterbox: { position: 'absolute', top: 0, left: 0, right: 0, height: '9%', backgroundColor: '#000' },
  letterboxBottom: { top: undefined, bottom: 0 },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%' },
  top: { position: 'absolute', top: 10, left: 10, right: 10, alignItems: 'flex-start' },
  bottom: { position: 'absolute', left: 10, right: 10, bottom: 12, alignItems: 'center' },

  caption: { color: '#fff', ...Font.bold, fontSize: 15, lineHeight: 18, textAlign: 'center', letterSpacing: -0.2, ...textShadow },
  captionOn: { color: '#FFD43B' },
  boxed: {
    color: '#0F0F11',
    backgroundColor: '#fff',
    ...Font.semibold,
    fontSize: 12,
    lineHeight: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
    overflow: 'hidden',
    textAlign: 'center',
  },

  rank: { position: 'absolute', top: 10, left: 10, paddingHorizontal: 9, paddingVertical: 1, borderRadius: 9 },
  rankText: { color: '#fff', ...Font.bold, fontSize: 24, lineHeight: 30, letterSpacing: -0.8 },

  prompt: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 28,
    paddingHorizontal: 9,
    borderRadius: 14,
    backgroundColor: '#fff',
  },
  promptText: { flex: 1, color: '#0F0F11', ...Font.medium, fontSize: 10.5 },

  grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 2, backgroundColor: '#fff' },
  gridCell: { width: (POSTER_WIDTH - 2) / 2, height: (POSTER_HEIGHT - 2) / 2 },

  strip: { alignSelf: 'stretch', flexDirection: 'row', gap: 2, height: 22, padding: 4, borderRadius: 8, backgroundColor: '#fff' },
  stripBlock: { borderRadius: 3, backgroundColor: '#DCE3FB' },
  stripOn: { backgroundColor: Colors.blueDeep },

  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 24, paddingHorizontal: 8, borderRadius: 12, backgroundColor: '#fff' },
  chipText: { color: '#0F0F11', ...Font.semibold, fontSize: 10.5 },

  half: { flex: 1 },
  splitLine: { height: 2, backgroundColor: '#fff' },

  timeline: { alignSelf: 'stretch', flexDirection: 'row', gap: 2, height: 30 },
  timelineBlock: { flex: 1, borderRadius: 5, borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)' },
  playhead: { position: 'absolute', left: '42%', top: -4, bottom: -4, width: 2, borderRadius: 1, backgroundColor: '#fff' },

  wave: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 6, height: 30, paddingHorizontal: 7, borderRadius: 15, backgroundColor: '#fff' },
  waveDot: { width: 16, height: 16, borderRadius: 8, backgroundColor: Colors.blueDeep },
  bars: { flexDirection: 'row', alignItems: 'center', gap: 2 },

  score: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 4,
    borderColor: '#30A46C',
    backgroundColor: 'rgba(11,12,16,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: { color: '#fff', ...Font.bold, fontSize: 15 },
  meters: { alignItems: 'stretch', gap: 5 },
  meter: { height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' },
  meterFill: { height: 5, borderRadius: 3, backgroundColor: '#fff' },
});
