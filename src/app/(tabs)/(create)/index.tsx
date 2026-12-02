import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ExampleChips } from '@/components/create/chips';
import { videoIdeas, videoPrompts } from '@/components/create/examples';
import { ContinueCard, DemoCard } from '@/components/create/spotlight';
import { RecentStrip } from '@/components/create/recent';
import { ToolPoster } from '@/components/create/tool-poster';
import { G, Icon, type Glyph } from '@/components/icon';
import { Button, SectionHeader, TabScreen, Tap } from '@/components/ui';
import { Colors, Fonts, Radius, Studio } from '@/constants/theme';
import { getTool, toolGroups, type Tool, type ToolSlug } from '@/content/tools';
import { useProjects } from '@/lib/projects';

const quickStart: { label: string; detail: string; glyph: Glyph; tool: ToolSlug }[] = [
  { label: 'My clips', detail: 'Edit on a timeline', glyph: G.photo, tool: 'project-editor' },
  { label: 'A script', detail: 'One scene per line', glyph: G.doc, tool: 'video-commentary' },
  { label: 'A long video', detail: 'Cut into short clips', glyph: G.clip, tool: 'auto-clipping' },
];

function openProject(id: string) {
  router.push({ pathname: '/project/[id]', params: { id } });
}

function openTool(tool: ToolSlug) {
  router.push({ pathname: '/new/[tool]', params: { tool } });
}

export default function CreateScreen() {
  const { projects } = useProjects();
  const [idea, setIdea] = useState('');
  const ready = idea.trim().length > 0;

  const recent = useMemo(
    () => (projects ? [...projects].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 7) : null),
    [projects],
  );

  const generate = () => {
    if (!ready) return;
    router.push({ pathname: '/new/[tool]', params: { tool: 'ai-video-generator', prompt: idea.trim(), go: '1' } });
  };

  return (
    <TabScreen title="Create" decoration>
      {/* Idea box: dark like the editor, because it is the door into it. */}
      <View style={[styles.section, styles.first]}>
        <View style={styles.promptCard}>
          {/* A soft lift of brand blue from the bottom, fading up into the dark card. */}
          <LinearGradient pointerEvents="none" colors={['#1B2C8F', Studio.surface]} start={{ x: 0.5, y: 1 }} end={{ x: 0.5, y: 0.15 }} style={StyleSheet.absoluteFill} />
          <TextInput
            value={idea}
            onChangeText={setIdea}
            placeholder="Describe the video you want…"
            placeholderTextColor="rgba(255,255,255,0.45)"
            multiline
            maxLength={280}
            style={styles.promptInput}
            accessibilityLabel="Describe a video"
            submitBehavior="blurAndSubmit"
            returnKeyType="go"
            onSubmitEditing={generate}
          />
          <ExampleChips items={videoIdeas} onPick={setIdea} tone="dark" scroll style={styles.ideas} />
          <View style={styles.promptFoot}>
            <Text style={styles.promptHint}>Viblo writes the script, scenes and voice.</Text>
            <Button label="Generate" glyph={G.sparkles} size="md" onPress={generate} disabled={!ready} onDark accessibilityLabel="Generate video" />
          </View>
        </View>
      </View>

      {/* Spotlight: a live demo for newcomers, the latest video for everyone else */}
      {recent ? (
        <View style={styles.section}>
          {recent.length > 0 ? (
            <ContinueCard project={recent[0]} onOpen={() => openProject(recent[0].id)} />
          ) : (
            <DemoCard
              onTry={() => {
                const prompt = videoPrompts[Math.floor(Math.random() * videoPrompts.length)];
                router.push({ pathname: '/new/[tool]', params: { tool: 'ai-video-generator', prompt, go: '1' } });
              }}
            />
          )}
        </View>
      ) : null}

      {recent && recent.length > 1 ? (
        <View style={styles.sectionFlush}>
          <SectionHeader style={[styles.heading, styles.inset]}>Recent</SectionHeader>
          <RecentStrip projects={recent.slice(1)} onOpen={openProject} />
        </View>
      ) : null}

      {/* Start from */}
      <View style={styles.section}>
        <SectionHeader style={styles.heading}>Start from</SectionHeader>
        <View style={styles.quickRow}>
          {quickStart.map((q) => (
            <Tap key={q.tool} onPress={() => openTool(q.tool)} accessibilityLabel={`${q.label}. ${q.detail}`} style={styles.quick}>
              <View style={styles.quickIcon}>
                <Icon glyph={q.glyph} size={20} color={Colors.blueDeep} />
              </View>
              <Text style={styles.quickLabel} numberOfLines={1}>
                {q.label}
              </Text>
              <Text style={styles.quickDetail} numberOfLines={2}>
                {q.detail}
              </Text>
            </Tap>
          ))}
        </View>
      </View>

      {/* Tools: one shelf of 9:16 previews per group */}
      {toolGroups.map((group) => {
        const list = group.slugs.map(getTool).filter((t): t is Tool => !!t);
        return (
          <View key={group.title} style={styles.sectionFlush}>
            <SectionHeader style={[styles.heading, styles.inset]}>{group.title}</SectionHeader>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
              {list.map((t) => (
                <ToolPoster key={t.slug} tool={t} onPress={() => openTool(t.slug)} />
              ))}
            </ScrollView>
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
  heading: { marginBottom: 12 },

  promptCard: { backgroundColor: Studio.surface, borderRadius: 24, padding: 16, paddingBottom: 14, overflow: 'hidden' },
  promptInput: {
    // Above the card's gradient (the field is not a positioned element on web otherwise).
    position: 'relative',
    zIndex: 1,
    minHeight: 64,
    maxHeight: 160,
    fontFamily: Fonts.medium,
    fontSize: 19,
    lineHeight: 25,
    color: '#fff',
    textAlignVertical: 'top',
    padding: 0,
  },
  // Runs edge to edge inside the card (the card clips it), so a swipe reveals the rest.
  ideas: { marginTop: 4, marginHorizontal: -16 },
  // A hairline separates what you type from the action, so the button never crowds the text.
  promptFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  promptHint: { flex: 1, fontFamily: Fonts.regular, fontSize: 13, lineHeight: 17, color: 'rgba(255,255,255,0.55)' },

  quickRow: { flexDirection: 'row', gap: 10 },
  quick: { flex: 1, backgroundColor: Colors.card, borderRadius: Radius.card, padding: 12, paddingBottom: 14 },
  quickIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: Colors.tint, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontFamily: Fonts.semibold, fontSize: 15, lineHeight: 19, color: Colors.ink, marginTop: 12 },
  quickDetail: { fontFamily: Fonts.regular, fontSize: 12.5, lineHeight: 16, color: Colors.ink70, marginTop: 2 },

  shelf: { paddingHorizontal: 16, gap: 10 },

});
