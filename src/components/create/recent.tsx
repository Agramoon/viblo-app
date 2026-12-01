import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ProjectCover } from '@/components/clip-thumb';
import { G, Icon } from '@/components/icon';
import { Tap } from '@/components/ui';
import { Colors, Fonts } from '@/constants/theme';
import type { Project } from '@/lib/projects';

const TILE = 112;

/** "Just now", "5 min ago", "3 h ago", "Yesterday", "4 d ago", then a date. */
export function relativeTime(at: number, now = Date.now()) {
  const s = Math.max(0, (now - at) / 1000);
  if (s < 60) return 'Just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 2 * 86400) return 'Yesterday';
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} d ago`;
  return new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/** Horizontal strip of recent projects as 9:16 covers. */
export function RecentStrip({ projects, onOpen }: { projects: Project[]; onOpen: (id: string) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {projects.map((p) => (
        <Tap
          key={p.id}
          onPress={() => onOpen(p.id)}
          accessibilityLabel={`${p.title}, edited ${relativeTime(p.updatedAt)}`}
          style={styles.tile}>
          <View style={styles.cover}>
            <ProjectCover project={p} style={StyleSheet.absoluteFill} />
            {p.status === 'exported' ? (
              <View style={styles.badge}>
                <Icon glyph={G.check} size={11} color="#fff" />
              </View>
            ) : null}
          </View>
          <Text style={styles.title} numberOfLines={1}>
            {p.title}
          </Text>
          <Text style={styles.time} numberOfLines={1}>
            {relativeTime(p.updatedAt)}
          </Text>
        </Tap>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, gap: 12 },
  tile: { width: TILE },
  cover: {
    width: TILE,
    height: (TILE * 16) / 9,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: Colors.line,
  },
  badge: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.blueDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: Fonts.semibold, fontSize: 14, lineHeight: 18, color: Colors.ink, marginTop: 8 },
  time: { fontFamily: Fonts.regular, fontSize: 12, lineHeight: 16, color: Colors.ink45 },
});
