import { router } from 'expo-router';
import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { ExampleChips } from '@/components/create/chips';
import { videoIdeas } from '@/components/create/examples';
import { ContinueCard } from '@/components/create/spotlight';
import { ToolGrid } from '@/components/create/tool-grid';
import { G } from '@/components/icon';
import { Button, SectionHeader, TabScreen } from '@/components/ui';
import { Colors, Fonts, Radius, Type } from '@/constants/theme';
import { tools, type ToolSlug } from '@/content/tools';
import { useProjects } from '@/lib/projects';

/** The idea box already is the AI video generator, so the grid lists the other eleven. */
const otherTools = tools.filter((t) => t.slug !== 'ai-video-generator');

function openProject(id: string) {
  router.push({ pathname: '/project/[id]', params: { id } });
}

function openTool(tool: ToolSlug) {
  router.push({ pathname: '/new/[tool]', params: { tool } });
}

/**
 * One job: describe a video and make it. The idea box is the only loud thing here; the latest
 * project and the other tools sit quietly underneath.
 */
export default function CreateScreen() {
  const { projects } = useProjects();
  const [idea, setIdea] = useState('');
  const [focused, setFocused] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const ready = idea.trim().length > 0;

  const latest = useMemo(() => (projects?.length ? [...projects].sort((a, b) => b.updatedAt - a.updatedAt)[0] : null), [projects]);

  const generate = () => {
    // Nothing written yet: put the cursor in the box instead of doing nothing.
    if (!ready) {
      input.current?.focus();
      return;
    }
    router.push({ pathname: '/new/[tool]', params: { tool: 'ai-video-generator', prompt: idea.trim(), go: '1' } });
  };

  return (
    <TabScreen title="Create">
      <View style={[styles.section, styles.first]}>
        <View style={[styles.ideaBox, focused && styles.ideaBoxFocused]}>
          <TextInput
            ref={input}
            value={idea}
            onChangeText={setIdea}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Describe the video you want…"
            placeholderTextColor={Colors.tertiary}
            multiline
            maxLength={280}
            style={styles.ideaInput}
            accessibilityLabel="Describe a video"
            submitBehavior="blurAndSubmit"
            returnKeyType="go"
            onSubmitEditing={generate}
          />
          <ExampleChips items={videoIdeas} onPick={setIdea} scroll style={styles.ideas} />
          <Button label="Generate video" glyph={G.sparkles} onPress={generate} accessibilityLabel="Generate video" />
        </View>
        <Text style={styles.promise}>Viblo writes the script, picks the scenes and adds a voice.</Text>
      </View>

      {latest ? (
        <View style={styles.section}>
          <SectionHeader style={styles.heading}>Continue</SectionHeader>
          <ContinueCard project={latest} onOpen={() => openProject(latest.id)} />
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionHeader style={styles.heading}>More tools</SectionHeader>
        <ToolGrid tools={otherTools} onOpen={openTool} />
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 16, marginTop: 32 },
  first: { marginTop: 8 },
  heading: { marginBottom: 12 },

  // The hero: a bright card with a soft blue glow under it, so it reads as the place to start.
  ideaBox: {
    backgroundColor: Colors.card,
    borderRadius: Radius.hero,
    padding: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(25,65,227,0.10)',
    boxShadow: '0 14px 34px rgba(25,65,227,0.10), 0 2px 6px rgba(15,15,17,0.04)',
  },
  ideaBoxFocused: { borderColor: Colors.blueDeep },
  ideaInput: {
    minHeight: 88,
    maxHeight: 176,
    fontFamily: Fonts.medium,
    fontSize: 22,
    lineHeight: 29,
    letterSpacing: -0.3,
    color: Colors.ink,
    textAlignVertical: 'top',
    padding: 0,
  },
  // Runs edge to edge inside the box, so a swipe reveals the rest.
  ideas: { marginTop: 8, marginBottom: 20, marginHorizontal: -20, flexGrow: 0 },
  promise: { ...Type.footnote, color: Colors.tertiary, textAlign: 'center', marginTop: 12, paddingHorizontal: 16 },
});
