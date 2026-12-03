import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExampleChips } from '@/components/create/chips';
import { ActorPicker, OptionRow } from '@/components/create/choices';
import { ClipGrid } from '@/components/create/clip-grid';
import { examplesFor, sampleScript } from '@/components/create/examples';
import { ModelPill, ModelSheet } from '@/components/create/model-picker';
import { Processing } from '@/components/create/processing';
import { ToolArt } from '@/components/create/tool-poster';
import { G, Icon } from '@/components/icon';
import { Button, Tap } from '@/components/ui';
import { Colors, Font, Radius, Type } from '@/constants/theme';
import { getTool, type Tool, type ToolSlug } from '@/content/tools';
import { buildProject, defaultExtras, sentences, writeScript } from '@/lib/generate';
import { haptic } from '@/lib/haptics';
import { pickClips } from '@/lib/picker';
import { useProjects, type Clip } from '@/lib/projects';
import { useSettings } from '@/lib/settings';

/** Most clips the optional "add your own clips" row takes on script tools. */
const OPTIONAL_CLIPS_MAX = 10;

const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

function close() {
  Keyboard.dismiss();
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function NewProjectScreen() {
  const params = useLocalSearchParams<{ tool: string; prompt?: string; go?: string; model?: string }>();
  const slug = Array.isArray(params.tool) ? params.tool[0] : params.tool;
  const prompt = Array.isArray(params.prompt) ? params.prompt[0] : params.prompt;
  const tool = getTool(slug ?? '');
  if (!tool) return <NotFound />;
  const model = Array.isArray(params.model) ? params.model[0] : params.model;
  return <Flow key={tool.slug} tool={tool} initialPrompt={prompt ?? ''} initialModel={model} autoStart={params.go === '1'} />;
}

/* ---------- The flow: input → processing → editor ---------- */

type Step = 'input' | 'processing';

function Flow({ tool, initialPrompt, initialModel, autoStart }: { tool: Tool; initialPrompt: string; initialModel?: string; autoStart: boolean }) {
  const insets = useSafeAreaInsets();
  const { create } = useProjects();
  const { settings } = useSettings();
  const input = tool.input;
  const hasStages = tool.stages.length > 0;

  // "Generate" on the Create tab already has the idea, so it skips straight to building.
  const skipInput = input.kind === 'none' || (autoStart && hasStages && validate(tool, [], '', initialPrompt).ok);
  const [step, setStep] = useState<Step>(skipInput ? 'processing' : 'input');
  const [clips, setClips] = useState<Clip[]>([]);
  const [script, setScript] = useState('');
  const [prompt, setPrompt] = useState(initialPrompt);
  const [extras, setExtras] = useState<Record<string, string>>(() => defaultExtras(tool));
  const [model, setModel] = useState(initialModel ?? settings.model);
  const [modelOpen, setModelOpen] = useState(false);
  const setExtra = (key: string, value: string) => setExtras((e) => ({ ...e, [key]: value }));
  const keyboardUp = useKeyboardVisible();
  const created = useRef(false);

  const finish = () => {
    if (created.current) return;
    created.current = true;
    const p = create(buildProject(tool, { clips, script, prompt: prompt.trim(), extras, model }, settings));
    if (!hasStages) haptic.success();
    router.replace({ pathname: '/project/[id]', params: { id: p.id, fresh: '1' } });
  };

  // Tools with nothing to ask and nothing to show go straight to the editor.
  const finishNow = useEffectEvent(finish);
  useEffect(() => {
    if (step === 'processing' && !hasStages) finishNow();
  }, [step, hasStages]);

  const check = validate(tool, clips, script, prompt);

  const start = () => {
    if (!check.ok) return;
    Keyboard.dismiss();
    if (hasStages) setStep('processing');
    else finish();
  };

  /** Opens the system picker. Called straight from a tap so web keeps the user gesture. */
  const pick = (media: 'videos' | 'images' | 'any', limit: number, max: number) => {
    if (limit <= 0) return;
    Keyboard.dismiss();
    pickClips({ media, limit })
      .then((picked) => {
        if (picked.length) setClips((c) => [...c, ...picked].slice(0, max));
      })
      .catch(() => {});
  };
  const remove = (id: string) => setClips((c) => c.filter((x) => x.id !== id));
  const move = (index: number, by: -1 | 1) =>
    setClips((c) => {
      const to = index + by;
      if (to < 0 || to >= c.length) return c;
      const next = [...c];
      [next[index], next[to]] = [next[to], next[index]];
      return next;
    });

  const cta =
    tool.slug === 'project-editor'
      ? 'Open editor'
      : tool.slug === 'video-ranking-insights'
        ? 'Score video'
        : tool.slug === 'video-transcriber'
          ? 'Transcribe video'
          : 'Create video';
  const note = check.ok
    ? hasStages
      ? `Ready. Takes about ${Math.ceil(tool.stages.length * 0.9) + 1} seconds.`
      : 'You can add, trim and reorder clips in the editor.'
    : check.reason;

  return (
    <View style={styles.root}>
      {step === 'input' ? (
        <View style={[styles.top, { paddingTop: insets.top }]}>
          <View style={styles.topSide}>
            <Tap onPress={close} accessibilityLabel="Close" style={styles.close}>
              <Icon glyph={G.close} size={17} color={Colors.ink} />
            </Tap>
          </View>
          <Text style={styles.topTitle} numberOfLines={1} accessibilityRole="header">
            {tool.title}
          </Text>
          <View style={styles.topSide} />
        </View>
      ) : null}

      {step === 'processing' ? (
        hasStages ? (
          <View style={styles.processing}>
            <Processing tool={tool} uris={clips.filter((c) => c.kind === 'image').map((c) => c.uri)} onDone={finish} />
          </View>
        ) : null
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            showsVerticalScrollIndicator={false}>
            <Intro tool={tool} />

            {input.kind === 'clips' ? (
              <ClipsInput
                tool={tool}
                input={input}
                clips={clips}
                script={script}
                setScript={setScript}
                prompt={prompt}
                setPrompt={setPrompt}
                onPick={() => pick(input.media, input.max - clips.length, input.max)}
                onRemove={remove}
                onMove={move}
              />
            ) : null}

            {input.kind === 'script' && input.actor ? <ActorPicker value={extras.actor} onChange={(id) => setExtra('actor', id)} /> : null}

            {input.kind === 'script' ? (
              <ScriptInput
                tool={tool}
                script={script}
                setScript={setScript}
                clips={input.clipsOptional ? clips : null}
                onPick={() => pick('any', OPTIONAL_CLIPS_MAX - clips.length, OPTIONAL_CLIPS_MAX)}
                onRemove={remove}
                onMove={move}
              />
            ) : null}

            {input.kind === 'prompt' ? (
              <PromptInput tool={tool} prompt={prompt} setPrompt={setPrompt} autoFocus={!initialPrompt} />
            ) : null}

            {tool.options?.map((o) => <OptionRow key={o.key} option={o} value={extras[o.key]} onChange={(v) => setExtra(o.key, v)} />)}

            {tool.models ? (
              <View style={styles.modelBlock}>
                <Text style={styles.label}>AI model</Text>
                <ModelPill model={model} onPress={() => setModelOpen(true)} />
              </View>
            ) : null}
          </ScrollView>

          <View style={[styles.bottom, { paddingBottom: (keyboardUp ? 0 : insets.bottom) + 10 }]}>
            <Text style={[styles.note, !check.ok && styles.noteBlocked]} numberOfLines={2} accessibilityLiveRegion="polite">
              {note}
            </Text>
            <Button label={cta} onPress={start} disabled={!check.ok} />
          </View>
        </KeyboardAvoidingView>
      )}
      {modelOpen ? <ModelSheet model={model} onPick={setModel} onClose={() => setModelOpen(false)} /> : null}
    </View>
  );
}

/* ---------- What you'll get: fills the space under the picker until clips are added ---------- */

const clipTips: Partial<Record<ToolSlug, { result: string; tip: string }>> = {
  'video-ranking': { result: 'A countdown video with #3, #2, #1 badges.', tip: 'Pick your favourite first: it becomes #1 and plays last.' },
  'auto-clipping': { result: '3 short highlights, each with a hook caption.', tip: 'Longer videos with a few big moments work best.' },
  'split-screen': { result: 'Both clips playing together, one above the other.', tip: 'Gameplay on top and a reaction below is a classic.' },
  'project-editor': { result: 'Your clips on a timeline, ready to trim and caption.', tip: 'Mix photos and videos. You can add more later.' },
  'auto-highlights': { result: 'The best moment of each clip, back to back.', tip: 'A few short clips beat one long one here.' },
  'ai-voice-narration': { result: 'Your footage with a voice telling the story.', tip: 'Leave the narration empty and Viblo writes it for you.' },
  'video-transcriber': { result: 'Every line of speech as a timed caption.', tip: 'Clear speech with little background noise works best.' },
  'video-ranking-insights': { result: 'A score for hook, pacing, captions and length.', tip: 'Each score comes with one tip to make it better.' },
  'photo-to-video': { result: 'Your still photo, moving: a short clip with a slow camera push.', tip: 'Landscapes and portraits with clear depth animate best.' },
  'video-to-video': { result: 'The same motion, in a brand new style.', tip: 'Short clips with one clear subject restyle cleanest.' },
  'ai-canvas': { result: 'Four versions of your photo with the change applied.', tip: 'Describe one change at a time for the best results.' },
  relight: { result: 'The same shot under new light, shadows matched.', tip: 'Faces and products relight especially well.' },
  upscale: { result: 'A sharper copy, exported up to 4K.', tip: 'Works on old phone videos and screenshots too.' },
  dubbing: { result: 'Your video speaking another language, with new captions.', tip: 'Clear speech gives the most natural dub.' },
};

function ClipTip({ tool }: { tool: Tool }) {
  const tip = clipTips[tool.slug];
  if (!tip) return null;
  return (
    <View style={styles.tipCard}>
      <ToolArt slug={tool.slug} width={64} />
      <View style={styles.tipBody}>
        <Text style={styles.tipLabel}>What you&rsquo;ll get</Text>
        <Text style={styles.tipResult}>{tip.result}</Text>
        <View style={styles.tipRow}>
          <Icon glyph={G.sparkles} size={14} color={Colors.tertiary} />
          <Text style={styles.tipText}>{tip.tip}</Text>
        </View>
      </View>
    </View>
  );
}

/* ---------- Validation ---------- */

type Check = { ok: true } | { ok: false; reason: string };

function validate(tool: Tool, clips: Clip[], script: string, prompt: string): Check {
  const input = tool.input;
  switch (input.kind) {
    case 'clips': {
      const noun = (n: number) =>
        input.media === 'videos' ? (n === 1 ? 'video' : 'videos') : input.media === 'images' ? (n === 1 ? 'photo' : 'photos') : n === 1 ? 'clip' : 'clips';
      if (clips.length >= input.min) {
        if (input.prompt && !input.prompt.optional && wordCount(prompt) < 2) return { ok: false, reason: `Add a few words under “${input.prompt.label}” to continue.` };
        return { ok: true };
      }
      if (clips.length === 0) {
        return { ok: false, reason: input.min === input.max ? `Add ${input.min} ${noun(input.min)} to continue.` : `Add at least ${input.min} ${noun(input.min)} to continue.` };
      }
      const need = input.min - clips.length;
      return { ok: false, reason: `Add ${need} more ${noun(need)} to continue.` };
    }
    case 'script': {
      if (wordCount(script) >= 3) return { ok: true };
      return { ok: false, reason: script.trim() ? 'Write a little more: a sentence or two.' : 'Write your script to continue.' };
    }
    case 'prompt': {
      if (wordCount(prompt) >= 3) return { ok: true };
      return { ok: false, reason: prompt.trim() ? 'Add a few more words about your video.' : 'Describe your video to continue.' };
    }
    case 'none':
      return { ok: true };
  }
}

/* ---------- Pieces ---------- */

function Intro({ tool }: { tool: Tool }) {
  const input = tool.input;
  let heading = 'Describe your video';
  if (input.kind === 'script') heading = 'Write your script';
  if (input.kind === 'clips') heading = input.max > 1 ? 'Pick your clips' : input.media === 'videos' ? 'Pick your video' : input.media === 'images' ? 'Pick a photo' : 'Pick a photo or video';
  if (tool.slug === 'cinema-studio') heading = 'Describe the shot';
  if (tool.slug === 'faceless-video') heading = 'Pick a topic';
  if (tool.slug === 'ugc-factory') heading = 'Cast and write';
  return (
    <View style={styles.intro}>
      <View style={styles.introIcon}>
        <Icon glyph={tool.glyph} size={22} color={Colors.ink} />
      </View>
      <Text style={styles.heading}>{heading}</Text>
      <Text style={styles.ask}>{tool.ask}</Text>
    </View>
  );
}

function ClipsInput({
  tool,
  input,
  clips,
  script,
  setScript,
  prompt,
  setPrompt,
  onPick,
  onRemove,
  onMove,
}: {
  tool: Tool;
  input: Extract<Tool['input'], { kind: 'clips' }>;
  clips: Clip[];
  script: string;
  setScript: (s: string) => void;
  prompt: string;
  setPrompt: (s: string) => void;
  onPick: () => void;
  onRemove: (id: string) => void;
  onMove: (index: number, by: -1 | 1) => void;
}) {
  const videos = input.media === 'videos';
  const photos = input.media === 'images';
  const addLabel = videos
    ? input.max === 1
      ? 'Add a video'
      : 'Add videos'
    : photos
      ? input.max === 1
        ? 'Add a photo'
        : 'Add photos'
      : input.max === 1
        ? 'Add a photo or video'
        : 'Add photos/videos';
  const ranked = tool.slug === 'video-ranking';
  const count =
    input.max === 1
      ? clips.length
        ? 'Picked. Remove it to choose a different one.'
        : null
      : `${clips.length} of ${input.max} picked${input.min > 1 ? ` · at least ${input.min}` : ''}${ranked && clips.length > 1 ? ' · #1 is your top pick' : ''}`;

  return (
    <View>
      {clips.length === 0 ? (
        <Tap onPress={onPick} accessibilityLabel={addLabel} style={styles.drop}>
          <View style={styles.dropIcon}>
            <Icon glyph={videos ? G.video : G.photo} size={28} color={Colors.accent} />
          </View>
          <Text style={styles.dropTitle}>{addLabel}</Text>
          <Text style={styles.dropSub}>
            {input.max === 1 ? 'From your photo library' : `Up to ${input.max}, in the order you pick them`}
          </Text>
        </Tap>
      ) : (
        <ClipGrid
          clips={clips}
          canAdd={clips.length < input.max}
          ranked={ranked}
          addLabel={addLabel}
          onAdd={onPick}
          onRemove={onRemove}
          onMove={onMove}
        />
      )}
      {count ? <Text style={styles.helper}>{count}</Text> : null}
      {clips.length === 0 ? <ClipTip tool={tool} /> : null}

      {input.prompt ? (
        <View style={styles.block}>
          <Text style={styles.label}>
            {input.prompt.label} {input.prompt.optional ? <Text style={styles.labelMuted}>(optional)</Text> : null}
          </Text>
          <View style={styles.inputCard}>
            <TextInput
              value={prompt}
              onChangeText={setPrompt}
              placeholder={input.prompt.placeholder}
              placeholderTextColor={Colors.ink45}
              multiline
              maxLength={200}
              style={[styles.input, styles.inputSmall]}
              accessibilityLabel={input.prompt.label}
            />
          </View>
        </View>
      ) : null}

      {input.scriptOptional ? (
        <View style={styles.block}>
          <Text style={styles.label}>
            Narration <Text style={styles.labelMuted}>(optional)</Text>
          </Text>
          <View style={styles.inputCard}>
            <TextInput
              value={script}
              onChangeText={setScript}
              placeholder="Write what the narrator says…"
              placeholderTextColor={Colors.ink45}
              multiline
              style={[styles.input, styles.inputMid]}
              accessibilityLabel="Narration script, optional"
            />
          </View>
          {!script.trim() ? (
            <View style={styles.hint}>
              <Icon glyph={G.sparkles} size={15} color={Colors.accent} />
              <Text style={styles.hintText}>
                <Text style={styles.hintStrong}>Let Viblo write it. </Text>
                Leave this empty and Viblo writes narration that fits your footage.
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function ScriptInput({
  tool,
  script,
  setScript,
  clips,
  onPick,
  onRemove,
  onMove,
}: {
  tool: Tool;
  script: string;
  setScript: (s: string) => void;
  /** null when this tool does not take clips. */
  clips: Clip[] | null;
  onPick: () => void;
  onRemove: (id: string) => void;
  onMove: (index: number, by: -1 | 1) => void;
}) {
  const scenes = script.trim() ? sentences(script).length : 0;
  const words = wordCount(script);
  const seconds = Math.round(words * 0.42);
  const full = clips ? clips.length >= OPTIONAL_CLIPS_MAX : true;

  return (
    <View>
      <View style={styles.inputCard}>
        <TextInput
          value={script}
          onChangeText={setScript}
          placeholder={tool.slug === 'ugc-factory' ? 'Write what your actor says, e.g. “I tried this for a week and…”' : tool.ask}
          placeholderTextColor={Colors.ink45}
          multiline
          style={[styles.input, styles.inputLarge]}
          accessibilityLabel="Script"
        />
        <View style={styles.inputFoot}>
          <Text style={styles.counts}>
            {scenes ? `${scenes} ${scenes === 1 ? 'scene' : 'scenes'} · about ${seconds} s` : 'Each sentence becomes a scene'}
          </Text>
          <Tap
            onPress={() => setScript(script.trim() ? '' : sampleScript)}
            haptic="select"
            hitSlop={8}
            accessibilityLabel={script.trim() ? 'Clear the script' : 'Use an example script'}
            style={styles.link}>
            <Text style={styles.linkText}>{script.trim() ? 'Clear' : 'Use an example'}</Text>
          </Tap>
        </View>
      </View>

      {clips ? (
        <View style={styles.block}>
          <Tap onPress={onPick} disabled={full} accessibilityLabel="Add your own clips, optional" style={styles.row}>
            <View style={styles.rowIcon}>
              <Icon glyph={G.photo} size={20} color={Colors.accent} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.rowTitle}>Add your own clips (optional)</Text>
              <Text style={styles.rowSub}>
                {clips.length
                  ? `${clips.length} added${full ? ' · that’s the most' : ''}`
                  : 'Otherwise Viblo uses matching visuals from its sample library'}
              </Text>
            </View>
            {!full ? <Icon glyph={G.plus} size={18} color={Colors.accent} /> : null}
          </Tap>
          {clips.length ? (
            <View style={styles.optionalGrid}>
              <ClipGrid clips={clips} canAdd={false} addLabel="Add clips" onAdd={onPick} onRemove={onRemove} onMove={onMove} />
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function PromptInput({
  tool,
  prompt,
  setPrompt,
  autoFocus,
}: {
  tool: Tool;
  prompt: string;
  setPrompt: (s: string) => void;
  autoFocus: boolean;
}) {
  const preview = tool.slug === 'ai-video-generator' && wordCount(prompt) >= 3 ? writeScript(prompt) : null;
  const scenes = preview ? sentences(preview).length : 0;

  return (
    <View>
      <View style={styles.inputCard}>
        <TextInput
          value={prompt}
          onChangeText={setPrompt}
          placeholder={
            tool.slug === 'ai-image-generator'
              ? 'Describe the images…'
              : tool.slug === 'cinema-studio'
                ? 'Describe the shot…'
                : tool.slug === 'faceless-video'
                  ? 'A topic, e.g. why the ocean is salty…'
                  : 'Describe a video…'
          }
          placeholderTextColor={Colors.ink45}
          multiline
          maxLength={280}
          autoFocus={autoFocus}
          style={[styles.input, styles.inputMid]}
          accessibilityLabel="Describe your video"
        />
      </View>
      <ExampleChips items={examplesFor(tool.slug)} onPick={setPrompt} style={styles.chips} />

      {preview ? (
        <View style={styles.preview}>
          <View style={styles.previewHead}>
            <Icon glyph={G.doc} size={15} color={Colors.ink70} />
            <Text style={styles.previewLabel}>Script preview</Text>
          </View>
          <Text style={styles.previewText}>{preview}</Text>
          <Text style={styles.previewFoot}>{scenes} scenes · Viblo adds visuals, voice and captions. You can edit everything after.</Text>
        </View>
      ) : null}

      {/* Honest label: no image model is connected in this UI-only build. */}
      <View style={styles.sampleNote}>
        <Text style={styles.sampleNoteText}>Preview build: visuals come from Viblo’s sample library until AI generation is connected.</Text>
      </View>
    </View>
  );
}

function NotFound() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, styles.notFound, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Icon glyph={G.help} size={34} color={Colors.ink45} />
      <Text style={styles.heading}>Tool not found</Text>
      <Text style={[styles.ask, styles.centerText]}>This link points to a tool Viblo doesn’t have.</Text>
      <Button label="Close" onPress={close} size="md" style={styles.notFoundBtn} />
    </View>
  );
}

/** True while the software keyboard is on screen (drops the home-indicator padding). */
function useKeyboardVisible() {
  const [up, setUp] = useState(false);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () => setUp(true));
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setUp(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return up;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  flex: { flex: 1 },

  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, minHeight: 52 },
  topSide: { width: 72, height: 52, justifyContent: 'center' },
  topTitle: { flex: 1, textAlign: 'center', ...Font.semibold, fontSize: 16, color: Colors.ink },
  close: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },

  content: { paddingHorizontal: 16, paddingTop: 22, paddingBottom: 24 },
  intro: { marginBottom: 18 },
  introIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heading: { ...Type.hero, color: Colors.ink },
  ask: { ...Type.body, color: Colors.secondary, marginTop: 8 },

  drop: {
    height: 230,
    borderRadius: 22,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(124,147,255,0.45)',
    backgroundColor: 'rgba(86,105,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  dropIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    boxShadow: '0 4px 14px rgba(25,65,227,0.12)',
  },
  dropTitle: { ...Font.semibold, fontSize: 18, color: Colors.ink },
  dropSub: { ...Font.regular, fontSize: 14, color: Colors.ink70, marginTop: 4, textAlign: 'center' },
  helper: { ...Font.regular, fontSize: 13, lineHeight: 18, color: Colors.ink45, marginTop: 10 },

  block: { marginTop: 24 },
  label: { ...Font.semibold, fontSize: 15, color: Colors.ink, marginBottom: 8 },
  labelMuted: { ...Font.regular, color: Colors.ink45 },
  inputCard: { backgroundColor: Colors.card, borderRadius: Radius.card, padding: 16 },
  input: {
    ...Font.regular,
    fontSize: 17,
    lineHeight: 24,
    color: Colors.ink,
    textAlignVertical: 'top',
    padding: 0,
  },
  inputMid: { minHeight: 110 },
  inputLarge: { minHeight: 220 },
  inputFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.line,
  },
  counts: { flex: 1, ...Font.medium, fontSize: 13, color: Colors.ink45 },
  link: { minHeight: 32, justifyContent: 'center', paddingLeft: 12 },
  linkText: { ...Font.semibold, fontSize: 14, color: Colors.link },
  hint: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 10, paddingHorizontal: 4 },
  tipCard: { flexDirection: 'row', gap: 14, marginTop: 18, padding: 12, borderRadius: Radius.card, backgroundColor: Colors.card },
  tipBody: { flex: 1, justifyContent: 'center', gap: 4 },
  tipLabel: { ...Font.semibold, fontSize: 12, color: Colors.secondary },
  tipResult: { ...Font.semibold, fontSize: 15, lineHeight: 20, color: Colors.ink },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 4 },
  tipText: { flex: 1, ...Font.regular, fontSize: 13, lineHeight: 18, color: Colors.ink70 },
  hintText: { flex: 1, ...Font.regular, fontSize: 13.5, lineHeight: 19, color: Colors.ink70 },
  hintStrong: { ...Font.semibold, color: Colors.ink },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { ...Font.semibold, fontSize: 15, color: Colors.ink },
  rowSub: { ...Font.regular, fontSize: 13, lineHeight: 17, color: Colors.ink70, marginTop: 2 },
  optionalGrid: { marginTop: 12 },

  chips: { marginTop: 12 },
  preview: {
    marginTop: 22,
    borderRadius: Radius.card,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.line,
  },
  previewHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  previewLabel: { ...Font.semibold, fontSize: 12, letterSpacing: 0.5, color: Colors.ink70,  },
  previewText: { ...Font.regular, fontSize: 15, lineHeight: 22, color: Colors.ink },
  previewFoot: { ...Font.regular, fontSize: 12.5, lineHeight: 17, color: Colors.ink45, marginTop: 10 },
  sampleNote: { marginTop: 14, borderRadius: 12, backgroundColor: 'rgba(245,166,35,0.12)', paddingHorizontal: 12, paddingVertical: 9 },
  sampleNoteText: { ...Font.medium, fontSize: 12.5, lineHeight: 17, color: '#F5C26B' },

  bottom: {
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: Colors.bg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.10)',
  },
  note: { ...Font.regular, fontSize: 13, lineHeight: 18, color: Colors.ink45, textAlign: 'center', marginBottom: 10 },
  noteBlocked: { color: Colors.ink70 },

  processing: { flex: 1 },
  modelBlock: { marginTop: 20 },
  inputSmall: { minHeight: 64 },

  notFound: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 8 },
  centerText: { textAlign: 'center' },
  notFoundBtn: { marginTop: 16, alignSelf: 'center' },
});
