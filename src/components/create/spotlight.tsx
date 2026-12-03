import { StyleSheet, Text, View } from 'react-native';

import { ProjectCover } from '@/components/clip-thumb';
import { relativeTime } from '@/components/create/recent';
import { Chevron, Tap } from '@/components/ui';
import { Colors, Radius, Type } from '@/constants/theme';
import { getTool } from '@/content/tools';
import { formatTime, totalLength, type Project } from '@/lib/projects';

const COVER = 54;

/** The latest video, one tap from the editor. */
export function ContinueCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const scenes = project.segments.length;
  const tool = getTool(project.tool);
  return (
    <Tap onPress={onOpen} accessibilityLabel={`Continue editing ${project.title}`} style={styles.card}>
      <ProjectCover project={project} style={styles.cover} />
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {project.title}
        </Text>
        <Text style={styles.detail} numberOfLines={1}>
          {tool?.short ?? 'Project'}, {scenes} {scenes === 1 ? 'scene' : 'scenes'}, {formatTime(totalLength(project))}
        </Text>
        <Text style={styles.when} numberOfLines={1}>
          {project.status === 'exported' ? 'Exported' : 'Draft'}, edited {relativeTime(project.updatedAt).toLowerCase()}
        </Text>
      </View>
      <Chevron />
    </Tap>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 12, paddingRight: 16, borderRadius: Radius.card, backgroundColor: Colors.card },
  cover: { width: COVER, height: Math.round((COVER * 16) / 9), borderRadius: Radius.tile, backgroundColor: Colors.bg },
  body: { flex: 1, gap: 2 },
  title: { ...Type.headline, color: Colors.ink },
  detail: { ...Type.subhead, color: Colors.secondary },
  when: { ...Type.footnote, color: Colors.tertiary },
});
