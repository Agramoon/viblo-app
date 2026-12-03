import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { ExampleChips } from '@/components/create/chips';
import { videoIdeas } from '@/components/create/examples';
import { ModelPill, ModelSheet } from '@/components/create/model-picker';
import { ContinueCard } from '@/components/create/spotlight';
import { ToolGrid } from '@/components/create/tool-grid';
import { G } from '@/components/icon';
import { Button, SectionHeader, TabScreen, Tap } from '@/components/ui';
import { Colors, Font, Fonts, Radius, Type } from '@/constants/theme';
import { getTool, toolGroups, type Tool, type ToolSlug } from '@/content/tools';
import { useProjects } from '@/lib/projects';
import { useSettings } from '@/lib/settings';

/** What the idea box starts from, as on viblo.ai: text, a photo, or a video. */
const modes = [
  { id: 'text', label: 'Text', tool: 'ai-video-generator', placeholder: 'Describe the video you want…', cta: 'Generate video' },
  { id: 'photo', label: 'Photo', tool: 'photo-to-video', placeholder: 'How should your photo move? (optional)', cta: 'Choose a photo' },
  { id: 'video', label: 'Video', tool: 'video-to-video', placeholder: 'Describe the new look for your video…', cta: 'Choose a video' },
] as const;
type Mode = (typeof modes)[number]['id'];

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
  const { settings } = useSettings();
  const [idea, setIdea] = useState('');
  const [mode, setMode] = useState<Mode>('text');
  const [model, setModel] = useState<string | null>(null);
  const [modelOpen, setModelOpen] = useState(false);
  const current = modes.find((m) => m.id === mode) ?? modes[0];
  const chosenModel = model ?? settings.model;
  const [focused, setFocused] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const ready = idea.trim().length > 0;

  const latest = useMemo(() => (projects?.length ? [...projects].sort((a, b) => b.updatedAt - a.updatedAt)[0] : null), [projects]);

  const generate = () => {
    // Photo and video modes go on to pick the file; the words come along.
    if (mode !== 'text') {
      router.push({ pathname: '/new/[tool]', params: { tool: current.tool, prompt: idea.trim(), model: chosenModel } });
      return;
    }
    // Nothing written yet: put the cursor in the box instead of doing nothing.
    if (!ready) {
      input.current?.focus();
      return;
    }
    router.push({ pathname: '/new/[tool]', params: { tool: 'ai-video-generator', prompt: idea.trim(), go: '1', model: chosenModel } });
  };

  return (
    <>
    <TabScreen title="Create" glow>
      <View style={[styles.section, styles.first]}>
        <View style={[styles.ideaBox, focused && styles.ideaBoxFocused]}>
          <LinearGradient pointerEvents="none" colors={['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.02)']} style={styles.ideaSheen} />
          <View style={styles.modes} accessibilityRole="tablist">
            {modes.map((m) => {
              const on = m.id === mode;
              return (
                <Tap
                  key={m.id}
                  haptic="select"
                  onPress={() => setMode(m.id)}
                  accessibilityRole="tab"
                  accessibilityLabel={`${m.label} to video`}
                  accessibilityState={{ selected: on }}
                  style={[styles.mode, on && styles.modeOn]}>
                  <Text style={[styles.modeText, on && styles.modeTextOn]}>{m.label} to video</Text>
                </Tap>
              );
            })}
          </View>
          <TextInput
            ref={input}
            value={idea}
            onChangeText={setIdea}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={current.placeholder}
            placeholderTextColor="rgba(203,213,225,0.6)"
            multiline
            maxLength={280}
            style={styles.ideaInput}
            accessibilityLabel="Describe a video"
            submitBehavior="blurAndSubmit"
            returnKeyType="go"
            onSubmitEditing={generate}
          />
          {mode === 'text' ? <ExampleChips items={videoIdeas} onPick={setIdea} scroll style={styles.ideas} /> : <View style={styles.ideasGap} />}
          <View style={styles.modelRow}>
            <ModelPill model={chosenModel} onPress={() => setModelOpen(true)} />
          </View>
          <Button label={current.cta} glyph={mode === 'text' ? G.sparkles : mode === 'photo' ? G.photo : G.video} onPress={generate} accessibilityLabel={current.cta} />
        </View>
        <Text style={styles.promise}>Viblo writes the script, picks the scenes and adds a voice.</Text>
      </View>

      {latest ? (
        <View style={styles.section}>
          <SectionHeader style={styles.heading}>Continue</SectionHeader>
          <ContinueCard project={latest} onOpen={() => openProject(latest.id)} />
        </View>
      ) : null}

      {toolGroups.map((g) => (
        <View key={g.title} style={styles.section}>
          <SectionHeader style={styles.heading}>{g.title}</SectionHeader>
          <ToolGrid tools={g.slugs.map(getTool).filter((t): t is Tool => !!t)} onOpen={openTool} />
        </View>
      ))}
    </TabScreen>
    {modelOpen ? <ModelSheet model={chosenModel} onPick={setModel} onClose={() => setModelOpen(false)} aboveTabBar /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: 16, marginTop: 32 },
  first: { marginTop: 8 },
  heading: { marginBottom: 12 },

  // The hero, as on viblo.ai: dark glass with a thin blue edge, lit from the glow behind it.
  ideaBox: {
    backgroundColor: 'rgba(13,18,30,0.55)',
    borderRadius: Radius.hero,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(86,168,255,0.45)',
    overflow: 'hidden',
    boxShadow: '0 18px 44px rgba(0,40,120,0.45)',
  },
  ideaBoxFocused: { borderColor: '#7DB9FF' },
  // The soft top-light of the glass. It must not catch taps meant for the text field.
  ideaSheen: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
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
    // Above the sheen (on web the field is not a positioned element otherwise).
    position: 'relative',
    zIndex: 1,
  },
  // The site's "Photo to Video / Video to Video / Text to Video" chips, as a small segmented row.
  modes: { flexDirection: 'row', gap: 6, marginBottom: 16, position: 'relative', zIndex: 1 },
  mode: { flex: 1, height: 34, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(30,30,47,0.9)', borderWidth: 1, borderColor: Colors.line },
  modeOn: { backgroundColor: 'rgba(124,147,255,0.2)', borderColor: 'rgba(124,147,255,0.55)' },
  modeText: { ...Font.medium, fontSize: 13, color: Colors.secondary },
  modeTextOn: { ...Font.semibold, color: Colors.ink },
  // Runs edge to edge inside the box, so a swipe reveals the rest.
  ideas: { marginTop: 8, marginBottom: 14, marginHorizontal: -20, flexGrow: 0 },
  ideasGap: { height: 12 },
  modelRow: { marginBottom: 14, position: 'relative', zIndex: 1 },
  promise: { ...Type.footnote, color: Colors.tertiary, textAlign: 'center', marginTop: 12, paddingHorizontal: 16 },
});
