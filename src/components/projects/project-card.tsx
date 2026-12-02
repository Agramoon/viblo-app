import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { ProjectCover } from '@/components/clip-thumb';
import { G, Icon } from '@/components/icon';
import { T, Tap } from '@/components/ui';
import { Colors, Fonts } from '@/constants/theme';
import { getTool } from '@/content/tools';
import { formatTime, totalLength, type Project } from '@/lib/projects';

/** "Edited 5m ago" style time, from a timestamp. */
export function editedAgo(ts: number, now: number) {
  const s = Math.max(0, (now - ts) / 1000);
  if (s < 60) return 'Edited just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `Edited ${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Edited ${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `Edited ${d}d ago`;
  const date = new Date(ts);
  const sameYear = date.getFullYear() === new Date(now).getFullYear();
  return `Edited ${date.toLocaleDateString(undefined, sameYear ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

/** Grid card: 9:16 cover with badges, title and edited time below, and a "more" button. */
export function ProjectCard({
  project,
  now,
  onOpen,
  onMore,
}: {
  project: Project;
  now: number;
  onOpen: () => void;
  onMore: () => void;
}) {
  const tool = getTool(project.tool);
  const length = formatTime(totalLength(project));
  const exported = project.status === 'exported';
  const edited = editedAgo(project.updatedAt, now);

  return (
    <View style={styles.card}>
      <Tap
        onPress={onOpen}
        accessibilityLabel={`${project.title}. ${tool?.title ?? 'Video'}, ${length}${exported ? ', exported' : ''}. ${edited}`}
        accessibilityHint="Opens the editor"
        style={styles.coverWrap}>
        <ProjectCover project={project} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.5)']} style={styles.shade} />
        {exported ? (
          <View style={styles.badge}>
            <Icon glyph={G.checkCircle} size={12} color={Colors.blueDeep} />
            <Text style={styles.badgeText}>Exported</Text>
          </View>
        ) : null}
        <View style={styles.bottomRow}>
          {tool ? (
            <View style={styles.toolChip}>
              <Icon glyph={tool.glyph} size={13} color="#fff" />
            </View>
          ) : (
            <View />
          )}
          <Text style={styles.length}>{length}</Text>
        </View>
      </Tap>

      <View style={styles.meta}>
        <Tap onPress={onOpen} style={styles.metaText} accessible={false}>
          <T style={styles.title} numberOfLines={1}>
            {project.title || 'Untitled'}
          </T>
          <T variant="small" style={styles.time} numberOfLines={1}>
            {edited}
          </T>
        </Tap>
        <Tap
          onPress={onMore}
          accessibilityLabel={`More actions for ${project.title || 'Untitled'}`}
          hitSlop={8}
          style={styles.more}>
          <Icon glyph={G.more} size={18} color={Colors.ink70} />
        </Tap>
      </View>
    </View>
  );
}

/** The shape of every cell in the projects grid: a 9:16 cover with these corners. */
export const coverShape = { aspectRatio: 9 / 16, borderRadius: 14, overflow: 'hidden' } as const;

const styles = StyleSheet.create({
  card: { flex: 1 },
  coverWrap: { ...coverShape, backgroundColor: Colors.line },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '35%' },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.94)',
  },
  badgeText: { fontFamily: Fonts.semibold, fontSize: 11, color: Colors.blueDeep },
  bottomRow: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toolChip: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15,15,17,0.55)',
  },
  length: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowRadius: 3,
  },
  meta: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 8, gap: 4 },
  metaText: { flex: 1, paddingLeft: 2 },
  title: { fontFamily: Fonts.semibold, fontSize: 15, lineHeight: 20, color: Colors.ink },
  time: { fontSize: 12, lineHeight: 16, color: Colors.ink45 },
  more: { width: 32, height: 32, marginTop: 2, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
