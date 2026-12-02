import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { G, Icon } from '@/components/icon';
import { MakeAnotherCard } from '@/components/projects/make-another-card';
import { ProjectCard } from '@/components/projects/project-card';
import { ProjectSheet } from '@/components/projects/project-sheet';
import { Segmented } from '@/components/projects/segmented';
import { GradientButton, T, TabScreen } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useProjects, type Project } from '@/lib/projects';

type Filter = 'all' | 'draft' | 'exported';

const filters = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Drafts' },
  { value: 'exported', label: 'Exported' },
] as const satisfies readonly { value: Filter; label: string }[];

export default function ProjectsScreen() {
  const { projects, update, remove, duplicate } = useProjects();
  const [filter, setFilter] = useState<Filter>('all');
  const [sheetId, setSheetId] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  // Keep "Edited 5m ago" fresh: on focus, then once a minute while the tab is showing.
  useFocusEffect(
    useCallback(() => {
      setNow(Date.now());
      const t = setInterval(() => setNow(Date.now()), 60_000);
      return () => {
        clearInterval(t);
        setSheetId(null);
      };
    }, []),
  );

  const shown = useMemo(() => {
    if (!projects) return [];
    return projects
      .filter((p) => filter === 'all' || p.status === filter)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [projects, filter]);

  const sheetProject = sheetId ? projects?.find((p) => p.id === sheetId) : undefined;
  const open = (id: string) => router.push({ pathname: '/project/[id]', params: { id } });

  let body;
  if (projects === null) {
    body = null;
  } else if (projects.length === 0) {
    body = <EmptyState />;
  } else {
    body = (
      <>
        <Segmented options={filters} value={filter} onChange={setFilter} style={styles.segmented} />
        {shown.length === 0 ? (
          <T center style={styles.filterEmpty}>
            {filter === 'draft' ? 'No drafts. Everything here is exported.' : 'Nothing exported yet.'}
          </T>
        ) : (
          <Grid projects={shown} now={now} onOpen={open} onMore={setSheetId} />
        )}
      </>
    );
  }

  return (
    <>
      <TabScreen title="Projects">{body}</TabScreen>
      {sheetProject ? (
        <ProjectSheet
          key={sheetProject.id}
          project={sheetProject}
          onClose={() => setSheetId(null)}
          onRename={(title) => update(sheetProject.id, { title })}
          onDuplicate={() => {
            duplicate(sheetProject.id);
            setSheetId(null);
          }}
          onDelete={() => {
            remove(sheetProject.id);
            setSheetId(null);
          }}
        />
      ) : null}
    </>
  );
}

function Grid({
  projects,
  now,
  onOpen,
  onMore,
}: {
  projects: Project[];
  now: number;
  onOpen: (id: string) => void;
  onMore: (id: string) => void;
}) {
  const rows: Project[][] = [];
  for (let i = 0; i < projects.length; i += 2) rows.push(projects.slice(i, i + 2));
  // With 1 or 3 projects showing, the last row has an empty cell and the screen looks bare:
  // fill that cell with an invitation. From 5 up, the grid is full enough to leave the cell empty.
  const invite = projects.length % 2 === 1 && projects.length <= 3;
  return (
    <View style={styles.grid}>
      {rows.map((row) => (
        <View key={row[0].id} style={styles.row}>
          {row.map((p) => (
            <ProjectCard key={p.id} project={p} now={now} onOpen={() => onOpen(p.id)} onMore={() => onMore(p.id)} />
          ))}
          {row.length === 2 ? null : invite ? (
            <MakeAnotherCard onPress={() => router.navigate('/')} />
          ) : (
            <View style={styles.cell} />
          )}
        </View>
      ))}
    </View>
  );
}

function EmptyState() {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon glyph={G.projects} size={34} color={Colors.blueDeep} />
      </View>
      <T center style={styles.emptyTitle} accessibilityRole="header">
        No projects yet
      </T>
      <T center style={styles.emptyBody}>
        Videos you make are saved here, on this phone.
      </T>
      <GradientButton label="Create a video" onPress={() => router.navigate('/')} style={{ marginTop: Spacing.lg }} />
    </View>
  );
}

const styles = StyleSheet.create({
  segmented: { marginHorizontal: Spacing.md, marginTop: Spacing.sm },
  grid: { paddingHorizontal: Spacing.md, marginTop: Spacing.md, gap: 20 },
  row: { flexDirection: 'row', gap: 12 },
  cell: { flex: 1 },
  filterEmpty: { marginTop: Spacing.xxl, paddingHorizontal: Spacing.lg, color: Colors.ink45 },
  empty: { alignItems: 'center', paddingHorizontal: Spacing.xl, marginTop: 96 },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.tint,
    marginBottom: Spacing.md,
  },
  emptyTitle: { fontFamily: Fonts.bold, fontSize: 22, lineHeight: 28, color: Colors.ink },
  emptyBody: { marginTop: 6 },
});
