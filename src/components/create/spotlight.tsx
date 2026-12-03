import { LinearGradient } from 'expo-linear-gradient';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ProjectCover } from '@/components/clip-thumb';
import { relativeTime } from '@/components/create/recent';
import { G, Icon } from '@/components/icon';
import { Photo } from '@/components/photo';
import { Button, Tap } from '@/components/ui';
import { Colors, Fonts } from '@/constants/theme';
import { Media } from '@/content/media';
import { getTool } from '@/content/tools';
import { formatTime, totalLength, type Project } from '@/lib/projects';

const FRAME = 104;

/* ---------- First visit: show the result before asking for anything ---------- */

const demoCaptions = ['You need to see this.', 'Most people miss it.', 'Watch what happens.', 'Follow for more.'];

/**
 * A small video playing with captions, the way a finished Viblo video looks, next to
 * one button that makes a real one. This is the only thing on the screen that moves.
 */
export function DemoCard({ onTry }: { onTry: () => void }) {
  const [line, setLine] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setLine((i) => (i + 1) % demoCaptions.length), 2100);
    return () => clearInterval(t);
  }, []);

  return (
    <View style={styles.card}>
      <View style={styles.frame}>
        {/* The video opens on this photo, so it stands in until the first frame is there. */}
        <Photo name="surfWave" thumb style={StyleSheet.absoluteFill} />
        <LoopingVideo />
        <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.45)']} style={styles.shade} />
        <Text style={styles.caption}>{demoCaptions[line]}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>One sentence in. A finished video out.</Text>
        <Text style={styles.detail}>Scenes, captions and a voice, ready to edit in seconds.</Text>
        <Button label="Try an example" glyph={G.sparkles} size="md" onPress={onTry} accessibilityLabel="Try it with an example" style={styles.button} />
      </View>
    </View>
  );
}

function LoopingVideo() {
  const player = useVideoPlayer(Media.montage, (p) => {
    p.loop = true;
    p.muted = true;
  });
  // Start after the view exists: on web, play() in the setup callback runs too early and is ignored.
  useEffect(() => {
    player.play();
  }, [player]);
  return <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} playsInline surfaceType="textureView" pointerEvents="none" />;
}

/* ---------- Coming back: the latest video, one tap from the editor ---------- */

export function ContinueCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const scenes = project.segments.length;
  const tool = getTool(project.tool);
  return (
    <Tap onPress={onOpen} accessibilityLabel={`Continue editing ${project.title}`} style={styles.card}>
      <View style={styles.frame}>
        <ProjectCover project={project} style={StyleSheet.absoluteFill} />
        <View style={styles.play}>
          <Icon glyph={G.play} size={16} color="#fff" />
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.kicker}>
          {project.status === 'exported' ? 'Exported' : 'Draft'}, edited {relativeTime(project.updatedAt).toLowerCase()}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {project.title}
        </Text>
        <Text style={styles.detail} numberOfLines={1}>
          {tool?.title ?? 'Project'}, {scenes} {scenes === 1 ? 'scene' : 'scenes'}, {formatTime(totalLength(project))}
        </Text>
        <View style={styles.continue}>
          <Text style={styles.continueText}>Continue editing</Text>
          <Icon glyph={G.right} size={15} color={Colors.blueDeep} />
        </View>
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 14, padding: 12, borderRadius: 22, backgroundColor: Colors.card },
  frame: { width: FRAME, height: Math.round((FRAME * 16) / 9), borderRadius: 14, overflow: 'hidden', backgroundColor: Colors.line },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%' },
  caption: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 12,
    color: '#fff',
    fontFamily: Fonts.bold,
    fontSize: 13,
    lineHeight: 16,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  play: {
    position: 'absolute',
    left: FRAME / 2 - 19,
    top: Math.round((FRAME * 16) / 9) / 2 - 19,
    width: 38,
    height: 38,
    borderRadius: 19,
    paddingLeft: 2,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, justifyContent: 'center', paddingVertical: 4, paddingRight: 4 },
  kicker: { fontFamily: Fonts.medium, fontSize: 12, lineHeight: 16, color: Colors.ink45, marginBottom: 4 },
  title: { fontFamily: Fonts.bold, fontSize: 19, lineHeight: 23, letterSpacing: -0.3, color: Colors.ink },
  detail: { fontFamily: Fonts.regular, fontSize: 14, lineHeight: 19, color: Colors.ink70, marginTop: 5 },
  button: { alignSelf: 'flex-start', marginTop: 14 },
  continue: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 14 },
  continueText: { fontFamily: Fonts.semibold, fontSize: 15, color: Colors.blueDeep },
});
