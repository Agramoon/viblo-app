import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { ExampleChips } from '@/components/create/chips';
import { videoPrompts } from '@/components/create/examples';
import { PrimaryButton } from '@/components/create/primary-button';
import { RecentStrip } from '@/components/create/recent';
import { ToolCard } from '@/components/create/tool-card';
import { G, Icon, type Glyph } from '@/components/icon';
import { TabScreen, Tap } from '@/components/ui';
import { Colors, Fonts, Gradient, Radius } from '@/constants/theme';
import { getTool, toolGroups, type Tool, type ToolSlug } from '@/content/tools';
import { useProjects } from '@/lib/projects';

const quickStart: { label: string; glyph: Glyph; tool: ToolSlug }[] = [
  { label: 'From clips', glyph: G.photo, tool: 'project-editor' },
  { label: 'From a script', glyph: G.doc, tool: 'video-commentary' },
  { label: 'Auto clip a video', glyph: G.clip, tool: 'auto-clipping' },
];

function openTool(tool: ToolSlug) {
  router.push({ pathname: '/new/[tool]', params: { tool } });
}

export default function CreateScreen() {
  const { projects } = useProjects();
  const [idea, setIdea] = useState('');
  const ready = idea.trim().length > 0;

  const recent = useMemo(
    () => (projects ? [...projects].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 6) : null),
    [projects],
  );

  const generate = () => {
    if (!ready) return;
    router.push({ pathname: '/new/[tool]', params: { tool: 'ai-video-generator', prompt: idea.trim() } });
  };

  return (
    <TabScreen title="Create">
      {/* Prompt */}
      <View style={[styles.section, styles.first]}>
        <View style={styles.promptCard}>
          <View style={styles.promptHead}>
            <Icon glyph={G.sparkles} size={16} color={Colors.blueDeep} />
            <Text style={styles.promptKicker}>AI video from an idea</Text>
          </View>
          <TextInput
            value={idea}
            onChangeText={setIdea}
            placeholder="Describe a video…"
            placeholderTextColor={Colors.ink45}
            multiline
            maxLength={280}
            style={styles.promptInput}
            accessibilityLabel="Describe a video"
            submitBehavior="blurAndSubmit"
            returnKeyType="go"
            onSubmitEditing={generate}
          />
          <PrimaryButton label="Generate" glyph={G.sparkles} onPress={generate} disabled={!ready} />
        </View>
        <ExampleChips items={videoPrompts} onPick={setIdea} style={styles.chips} />
      </View>

      {/* Quick start */}
      <View style={styles.section}>
        <Text style={styles.heading} accessibilityRole="header">
          Quick start
        </Text>
        <View style={styles.quickRow}>
          {quickStart.map((q) => (
            <Tap key={q.tool} onPress={() => openTool(q.tool)} accessibilityLabel={q.label} style={styles.quick}>
              <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.quickIcon}>
                <Icon glyph={q.glyph} size={22} color="#fff" />
              </LinearGradient>
              <Text style={styles.quickLabel} numberOfLines={2}>
                {q.label}
              </Text>
            </Tap>
          ))}
        </View>
      </View>

      {/* Recent */}
      {recent && recent.length > 0 ? (
        <View style={styles.sectionFlush}>
          <Text style={[styles.heading, styles.inset]} accessibilityRole="header">
            Recent
          </Text>
          <RecentStrip projects={recent} onOpen={(id) => router.push({ pathname: '/project/[id]', params: { id } })} />
        </View>
      ) : recent ? (
        <View style={styles.section}>
          <View style={styles.empty}>
            <Icon glyph={G.projects} size={20} color={Colors.ink45} />
            <Text style={styles.emptyText}>Your videos will show up here. Start with an idea above or pick a tool below.</Text>
          </View>
        </View>
      ) : null}

      {/* Tools */}
      {toolGroups.map((group) => {
        const list = group.slugs.map(getTool).filter((t): t is Tool => !!t);
        const rows: Tool[][] = [];
        for (let i = 0; i < list.length; i += 2) rows.push(list.slice(i, i + 2));
        return (
          <View key={group.title} style={styles.section}>
            <Text style={styles.heading} accessibilityRole="header">
              {group.title}
            </Text>
            <View style={styles.grid}>
              {rows.map((row) => (
                <View key={row[0].slug} style={styles.gridRow}>
                  {row.map((t) => (
                    <ToolCard key={t.slug} tool={t} onPress={() => openTool(t.slug)} style={styles.gridCell} />
                  ))}
                  {row.length === 1 ? <View style={styles.gridCell} /> : null}
                </View>
              ))}
            </View>
          </View>
        );
      })}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 16, marginTop: 26 },
  sectionFlush: { marginTop: 26 },
  first: { marginTop: 10 },
  inset: { paddingHorizontal: 16 },
  heading: { fontFamily: Fonts.bold, fontSize: 21, lineHeight: 26, letterSpacing: -0.3, color: Colors.ink, marginBottom: 12 },

  promptCard: {
    backgroundColor: Colors.card,
    borderRadius: 22,
    padding: 16,
    gap: 12,
    boxShadow: '0 6px 20px rgba(25,65,227,0.08)',
  },
  promptHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  promptKicker: { fontFamily: Fonts.semibold, fontSize: 13, color: Colors.blueDeep },
  promptInput: {
    minHeight: 84,
    maxHeight: 160,
    fontFamily: Fonts.regular,
    fontSize: 17,
    lineHeight: 23,
    color: Colors.ink,
    textAlignVertical: 'top',
    padding: 0,
  },
  chips: { marginTop: 12 },

  quickRow: { flexDirection: 'row', gap: 10 },
  quick: {
    flex: 1,
    minHeight: 120,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: 12,
    justifyContent: 'space-between',
  },
  quickIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontFamily: Fonts.semibold, fontSize: 15, lineHeight: 19, color: Colors.ink, marginTop: 12 },

  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: Radius.card,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.dash,
  },
  emptyText: { flex: 1, fontFamily: Fonts.regular, fontSize: 14, lineHeight: 19, color: Colors.ink70 },

  grid: { gap: 10 },
  gridRow: { flexDirection: 'row', gap: 10 },
  gridCell: { flex: 1 },
});
