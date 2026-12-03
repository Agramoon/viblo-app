import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View, type LayoutChangeEvent } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExportSheet } from '@/components/editor/export-sheet';
import { Panel, panels, type PanelId } from '@/components/editor/panels';
import { locate, Preview, type Cursor } from '@/components/editor/preview';
import { Timeline } from '@/components/editor/timeline';
import { G, Icon, type Glyph } from '@/components/icon';
import { Button, T, Tap } from '@/components/ui';
import { Colors, Font, Gradient, Studio } from '@/constants/theme';
import { getLanguage } from '@/content/languages';
import { getModel } from '@/content/models';
import { getTool } from '@/content/tools';
import { haptic } from '@/lib/haptics';
import { IMAGE_SECONDS, pickClips } from '@/lib/picker';
import { formatTime, segLength, segStarts, totalLength, uid, useProject, useProjects, type Project, type Segment } from '@/lib/projects';
import { speak, stopSpeaking } from '@/lib/voice';

const TICK_MS = 100;
const STEP = 0.5;

export default function EditorScreen() {
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const project = useProject(id);
  const { projects, update: updateProject, get } = useProjects();
  const insets = useSafeAreaInsets();

  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [panel, setPanel] = useState<PanelId | null>(() => (project ? (getTool(project.tool)?.openPanel ?? null) : null));
  const [exporting, setExporting] = useState(false);
  const [stage, setStage] = useState({ width: 0, height: 0 });
  const [editingTitle, setEditingTitle] = useState(false);

  // Undo: keep the project as it was before each change. Fast changes in a row (typing,
  // tapping Shorter a few times) count as one step.
  const [history, setHistory] = useState<{ past: Project[]; at: number }>({ past: [], at: 0 });
  const canUndo = history.past.length > 0;

  const update = useCallback(
    (patch: Partial<Project> | ((p: Project) => Partial<Project>)) => {
      if (!id) return;
      const before = get(id);
      const now = Date.now();
      setHistory((h) => (before && now - h.at > 700 ? { past: [...h.past.slice(-39), before], at: now } : { ...h, at: now }));
      updateProject(id, patch);
    },
    [id, updateProject, get],
  );

  const undo = () => {
    const previous = history.past[history.past.length - 1];
    if (!previous || !id) return;
    setHistory({ past: history.past.slice(0, -1), at: 0 });
    haptic.light();
    updateProject(id, previous);
    setSelectedId((sid) => (sid && previous.segments.some((x) => x.id === sid) ? sid : null));
    setTime((t) => Math.min(t, totalLength(previous)));
  };

  // A video Viblo just built plays once on arrival, so the result is the first thing seen and heard.
  const [hint, setHint] = useState(false);
  const arrived = useRef(false);
  useEffect(() => {
    if (arrived.current || fresh !== '1' || !project) return;
    arrived.current = true;
    const tool = getTool(project.tool);
    if (!tool?.stages.length || tool.openPanel === 'insights' || !project.segments.length) return;
    const start = setTimeout(() => {
      setPlaying(true);
      setHint(true);
    }, 450);
    const hide = setTimeout(() => setHint(false), 6500);
    return () => {
      clearTimeout(start);
      clearTimeout(hide);
    };
  }, [fresh, project]);

  const titleDraft = useRef<string | null>(null);
  const saveTitle = () => {
    const title = titleDraft.current?.trim();
    if (title) update({ title });
    titleDraft.current = null;
    setEditingTitle(false);
  };

  const total = project ? totalLength(project) : 0;
  const cursor = project ? locate(project, time) : { index: -1, segment: undefined, local: 0, start: 0 };

  /* ---------- Playback clock ---------- */

  useEffect(() => {
    if (!playing) return;
    let last = Date.now();
    const t = setInterval(() => {
      const now = Date.now();
      const dt = (now - last) / 1000;
      last = now;
      setTime((x) => {
        const next = x + dt;
        if (next >= total) {
          setPlaying(false);
          return total;
        }
        return next;
      });
    }, TICK_MS);
    return () => clearInterval(t);
  }, [playing, total]);

  // Voiceover: read each scene's caption as playback reaches it.
  const spoken = useRef<string | null>(null);
  useEffect(() => {
    if (!playing || !project?.voice) {
      spoken.current = null;
      return;
    }
    const seg = cursor.segment;
    if (seg && seg.id !== spoken.current && seg.caption.trim() && cursor.local < 0.4) {
      spoken.current = seg.id;
      speak(seg.caption, project.voice, undefined, getLanguage(project.language).speech);
    }
  }, [playing, cursor.segment, cursor.local, project?.voice, project?.language]);

  useEffect(() => {
    if (!playing) stopSpeaking();
  }, [playing]);
  useEffect(() => () => stopSpeaking(), []);

  // The big blue button is the play control. Tapping the video does the same, and a play or
  // pause icon flashes over it for a moment so the tap feels answered.
  const [flash, setFlash] = useState<{ glyph: Glyph; key: number } | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
  }, []);
  const tapVideo = () => {
    if (!project?.segments.length) return;
    setFlash((f) => ({ glyph: playing ? G.pause : G.play, key: (f?.key ?? 0) + 1 }));
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), 800);
    togglePlay();
  };

  const togglePlay = () => {
    if (!project?.segments.length) return;
    haptic.light();
    Keyboard.dismiss();
    if (!playing && time >= total - 0.05) setTime(0);
    setPlaying((p) => !p);
  };

  /* ---------- Editing ---------- */

  const selected = project?.segments.find((s) => s.id === selectedId);
  const selectedIndex = project?.segments.findIndex((s) => s.id === selectedId) ?? -1;

  const editSegments = (fn: (segs: Segment[]) => Segment[]) => update((p) => ({ segments: fn(p.segments) }));

  const segStart = (index: number) => (project ? project.segments.slice(0, index).reduce((t, s) => t + segLength(s), 0) : 0);

  const actions: { label: string; glyph: Glyph; run: () => void; disabled?: boolean }[] = selected && project
    ? [
        {
          label: 'Split',
          glyph: G.splitAt,
          // Split where the playhead is when that leaves both halves ≥ 0.5 s, otherwise in the middle.
          disabled: segLength(selected) < 1,
          run: () => {
            const len = segLength(selected);
            const atPlayhead = cursor.segment?.id === selected.id && cursor.local >= 0.5 && len - cursor.local >= 0.5;
            const cut = selected.in + (atPlayhead ? cursor.local : len / 2);
            editSegments((segs) =>
              segs.flatMap((s) =>
                s.id === selected.id
                  ? [
                      { ...s, out: cut },
                      { ...s, id: uid(), in: cut, caption: '', rank: s.rank },
                    ]
                  : [s],
              ),
            );
          },
        },
        {
          label: 'Shorter',
          glyph: G.minus,
          disabled: segLength(selected) <= STEP + 0.01,
          run: () => editSegments((segs) => segs.map((s) => (s.id === selected.id ? { ...s, out: Math.max(s.in + STEP, s.out - STEP) } : s))),
        },
        {
          label: 'Longer',
          glyph: G.plus,
          disabled: (() => {
            const clip = project.clips.find((c) => c.id === selected.clipId);
            return clip?.kind === 'video' ? selected.out >= clip.duration - 0.01 : segLength(selected) >= 10;
          })(),
          run: () => {
            const clip = project.clips.find((c) => c.id === selected.clipId);
            const max = clip?.kind === 'video' ? clip.duration : selected.in + 10;
            editSegments((segs) => segs.map((s) => (s.id === selected.id ? { ...s, out: Math.min(max, s.out + STEP) } : s)));
          },
        },
        {
          label: 'Duplicate',
          glyph: G.duplicate,
          run: () => editSegments((segs) => segs.flatMap((s) => (s.id === selected.id ? [s, { ...s, id: uid() }] : [s]))),
        },
        {
          label: 'Earlier',
          glyph: G.left,
          disabled: selectedIndex <= 0,
          run: () => {
            editSegments((segs) => move(segs, selectedIndex, -1));
            setTime(segStart(selectedIndex - 1));
          },
        },
        {
          label: 'Later',
          glyph: G.right,
          disabled: selectedIndex >= project.segments.length - 1,
          run: () => {
            const nextLen = segLength(project.segments[selectedIndex + 1]);
            editSegments((segs) => move(segs, selectedIndex, 1));
            setTime(segStart(selectedIndex) + nextLen);
          },
        },
        {
          label: 'Delete',
          glyph: G.trash,
          run: () => {
            editSegments((segs) => segs.filter((s) => s.id !== selected.id));
            setSelectedId(null);
            setTime((t) => Math.min(t, Math.max(0, total - segLength(selected))));
          },
        },
      ]
    : [];

  const addClips = async () => {
    setPlaying(false);
    const clips = await pickClips({ media: 'any', limit: 10 });
    if (!clips.length) return;
    update((p) => ({
      clips: [...p.clips, ...clips],
      segments: [
        ...p.segments,
        ...clips.map((c) => ({ id: uid(), clipId: c.id, in: 0, out: c.kind === 'video' ? Math.min(c.duration, 30) : IMAGE_SECONDS, caption: '' })),
      ],
    }));
  };

  const close = () => {
    setPlaying(false);
    if (router.canGoBack()) router.back();
    else router.replace('/projects');
  };

  /* ---------- Layout ---------- */

  const onStage = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setStage({ width, height });
  };
  // Largest 9:16 frame that fits the space between the top bar and the controls.
  const frameWidth = Math.max(0, Math.min(stage.width - 32, ((stage.height - 16) * 9) / 16));

  if (!project) {
    return (
      <View style={[styles.screen, styles.missing, { paddingTop: insets.top }]}>
        <StatusBar style="light" />
        <T style={styles.missingText}>{projects === null ? 'Opening…' : 'This project no longer exists.'}</T>
        {projects !== null ? (
          <Tap onPress={close} style={styles.missingBtn}>
            <Text style={styles.missingBtnText}>Go back</Text>
          </Tap>
        ) : null}
      </View>
    );
  }

  // Whole seconds passed (never rounded up), so it starts at 0:00 and only matches the length at the very end.
  const totalSeconds = Math.round(total);
  const clock = {
    now: formatTime(time >= total - 0.05 ? totalSeconds : Math.min(Math.floor(time), totalSeconds)),
    total: formatTime(totalSeconds),
  };

  /** Previous: back to the start of this scene, or the one before if already there. Next: the following scene. */
  const jump = (by: -1 | 1) => {
    if (!project.segments.length) return;
    haptic.select();
    const starts = segStarts(project.segments);
    const i = Math.max(0, cursor.index);
    if (by === -1) setTime(starts[cursor.local > 1 || i === 0 ? i : i - 1] + 0.01);
    else setTime(i >= starts.length - 1 ? total : starts[i + 1] + 0.01);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar style="light" />

      {/* Top bar */}
      <View style={styles.top}>
        <Tap onPress={close} style={styles.round} accessibilityLabel="Back to projects">
          <Icon glyph={G.back} size={20} color="#fff" />
        </Tap>
        {editingTitle ? (
          <TextInput
            autoFocus
            defaultValue={project.title}
            onChangeText={(t) => (titleDraft.current = t)}
            // Save on Return and on tapping away (web has no onEndEditing).
            onSubmitEditing={saveTitle}
            onBlur={saveTitle}
            returnKeyType="done"
            selectTextOnFocus
            style={[styles.title, styles.titleInput]}
            accessibilityLabel="Project name"
          />
        ) : (
          <Tap haptic="select" onPress={() => setEditingTitle(true)} style={styles.titleTap} accessibilityLabel={`Project name: ${project.title}. Tap to rename.`}>
            <Text style={styles.title} numberOfLines={1}>
              {project.title}
            </Text>
            <Text style={styles.titleSub} numberOfLines={1}>
              {[getTool(project.tool)?.title ?? 'Project', project.model ? getModel(project.model).name : null, project.language && project.language !== 'english' ? getLanguage(project.language).name : null]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          </Tap>
        )}
        <Tap onPress={undo} disabled={!canUndo} style={[styles.round, !canUndo && styles.roundOff]} accessibilityLabel="Undo" accessibilityState={{ disabled: !canUndo }}>
          <Icon glyph={G.undo} size={19} color="#fff" />
        </Tap>
        <Button
          label="Export"
          size="sm"
          accessibilityLabel="Export video"
          onPress={() => {
            setPlaying(false);
            Keyboard.dismiss();
            setExporting(true);
          }}
        />
      </View>

      {/* Preview */}
      <View style={styles.stage} onLayout={onStage}>
        {frameWidth > 0 ? (
          <Tap haptic={false} onPress={tapVideo} accessibilityLabel={playing ? 'Pause video' : 'Play video'}>
            <Preview project={project} cursor={cursor} playing={playing} width={frameWidth} />
            <SceneProgress project={project} cursor={cursor} />
            {/* Tapping the video plays or pauses it; the icon flashes for a moment to confirm. */}
            {flash ? (
              <Animated.View key={flash.key} entering={FadeIn.duration(120)} exiting={FadeOut.duration(260)} style={styles.playOverlay} pointerEvents="none">
                <View style={styles.playBubble}>
                  <Icon glyph={flash.glyph} size={26} color="#fff" />
                </View>
              </Animated.View>
            ) : null}
          </Tap>
        ) : null}
        {!project.segments.length ? (
          <Tap onPress={addClips} style={styles.addFirst}>
            <Icon glyph={G.plus} size={18} color="#fff" />
            <Text style={styles.addFirstText}>Add clips</Text>
          </Tap>
        ) : null}
      </View>

      {/* Transport */}
      <View style={styles.transport}>
        {/* Left: where the playhead is, counting up from 0:00. Right: the whole video's length. */}
        <Text style={styles.time} accessibilityLabel={`Current time ${clock.now}`}>
          {clock.now}
        </Text>
        <View style={styles.transportMid}>
          <Tap onPress={() => jump(-1)} style={styles.skip} accessibilityLabel="Previous scene">
            <Icon glyph={G.prev} size={20} color="#fff" />
          </Tap>
          <Tap onPress={togglePlay} style={styles.playWrap} accessibilityLabel={playing ? 'Pause' : 'Play'}>
            <LinearGradient colors={Gradient.button} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.playBtn, !playing && styles.playNudge]}>
              <Icon glyph={playing ? G.pause : G.play} size={24} color="#fff" />
            </LinearGradient>
          </Tap>
          <Tap onPress={() => jump(1)} style={styles.skip} accessibilityLabel="Next scene">
            <Icon glyph={G.next} size={20} color="#fff" />
          </Tap>
        </View>
        <Text style={[styles.time, styles.timeEnd]} accessibilityLabel={`Video length ${clock.total}`}>
          {clock.total}
        </Text>
      </View>

      {/* The console: everything you edit with, on one raised surface under the video */}
      <View style={styles.console}>
        {/* First arrival: a pointer to the scenes, over the seconds ruler so the video stays clear. */}
        {hint && !panel ? (
          <Animated.View entering={FadeIn.duration(250)} exiting={FadeOut.duration(250)} style={styles.hint} pointerEvents="none">
            <Text style={styles.hintText}>Your video is ready. Tap a scene to change it.</Text>
          </Animated.View>
        ) : null}

      {/* Bottom: timeline + scene actions, or an open panel */}
      {panel ? (
        <View style={styles.panelWrap}>
          <View style={styles.grabber} />
          <View style={styles.panelHead}>
            <Text style={styles.panelTitle}>{panels.find((p) => p.id === panel)?.label}</Text>
            <Tap onPress={() => setPanel(null)} style={styles.doneBtn} hitSlop={6} accessibilityLabel="Close panel">
              <Text style={styles.doneText}>Done</Text>
            </Tap>
          </View>
          <Panel id={panel} project={project} update={update} />
        </View>
      ) : (
        <>
          <Timeline
            project={project}
            time={time}
            playing={playing}
            selectedId={selectedId}
            onScrub={(t) => setTime(Math.min(total, t))}
            onSelect={(sid, start) => {
              setSelectedId(sid);
              if (sid) {
                setPlaying(false);
                // Keep the playhead where it is if it's already inside this scene (so Split cuts there).
                const seg = project.segments.find((s) => s.id === sid);
                const inside = seg && time >= start && time < start + segLength(seg);
                if (!inside) setTime(start + 0.01);
              }
            }}
            onAdd={addClips}
          />
        </>
      )}

      {selected && !panel ? (
        <View style={styles.context}>
          <View style={styles.contextHead}>
            <Text style={styles.contextTitle}>
              Scene {selectedIndex + 1} of {project.segments.length}
            </Text>
            <Text style={styles.contextDim}>{segLength(selected).toFixed(1)} s</Text>
            <View style={styles.flex} />
            <Tap onPress={() => setSelectedId(null)} style={styles.doneBtn} hitSlop={6} accessibilityLabel="Finish editing this scene">
              <Text style={styles.doneText}>Done</Text>
            </Tap>
          </View>
          {/* The scene's on-screen text, editable right where the scene is picked */}
          <TextInput
            value={selected.caption}
            onChangeText={(text) =>
              update((p) => ({
                segments: p.segments.map((x) => (x.id === selected.id ? { ...x, caption: text } : x)),
                captionsOn: text.trim() ? true : p.captionsOn,
              }))
            }
            placeholder="Add text to this scene"
            placeholderTextColor={Studio.faint}
            returnKeyType="done"
            submitBehavior="blurAndSubmit"
            style={styles.contextInput}
            accessibilityLabel={`Text for scene ${selectedIndex + 1}`}
          />
        </View>
      ) : null}

      {/* Toolbar: scene actions when a scene is selected, otherwise the panels */}
      <View style={[styles.toolbar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        {selected && !panel ? (
          <>
            {actions.map((a) => (
              <ToolButton key={a.label} label={a.label} glyph={a.glyph} onPress={a.run} disabled={a.disabled} danger={a.label === 'Delete'} />
            ))}
          </>
        ) : (
          panels.map((p) => (
            <ToolButton
              key={p.id}
              label={p.label}
              glyph={p.glyph}
              active={panel === p.id}
              onPress={() => {
                setSelectedId(null);
                setPanel(panel === p.id ? null : p.id);
              }}
            />
          ))
        )}
      </View>
      </View>

      {exporting ? (
        <ExportSheet
          project={project}
          bottomInset={insets.bottom}
          onClose={() => setExporting(false)}
          onExported={(platform, quality) => update({ status: 'exported', exportedAt: Date.now(), platform, exportQuality: quality })}
          onDone={() => {
            setExporting(false);
            router.dismissTo('/projects');
          }}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}

/** Story-style bars across the top of the video: one per scene, filling as it plays. */
function SceneProgress({ project, cursor }: { project: Project; cursor: Cursor }) {
  if (project.segments.length < 2) return null;
  return (
    <View style={styles.progress} pointerEvents="none">
      {project.segments.map((s, i) => {
        const fill = i < cursor.index ? 1 : i === cursor.index ? cursor.local / segLength(s) : 0;
        return (
          <View key={s.id} style={[styles.progressBar, { flex: segLength(s) }]}>
            <View style={[styles.progressFill, { width: `${Math.min(100, fill * 100)}%` }]} />
          </View>
        );
      })}
    </View>
  );
}

function move<T>(list: T[], index: number, by: -1 | 1): T[] {
  const next = [...list];
  const [item] = next.splice(index, 1);
  next.splice(index + by, 0, item);
  return next;
}

function ToolButton({
  label,
  glyph,
  onPress,
  active,
  disabled,
  danger,
}: {
  label: string;
  glyph: Glyph;
  onPress: () => void;
  active?: boolean;
  disabled?: boolean;
  danger?: boolean;
}) {
  const color = danger ? '#FF7B7B' : active ? '#AEB9FF' : '#fff';
  return (
    <Tap
      haptic="select"
      onPress={onPress}
      disabled={disabled}
      style={[styles.tool, disabled && styles.toolDisabled]}
      accessibilityLabel={label}
      accessibilityState={{ selected: active, disabled }}>
      <View style={[styles.toolIcon, active && styles.toolIconOn]}>
        <Icon glyph={glyph} size={21} color={color} />
      </View>
      <Text style={[styles.toolLabel, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </Tap>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: Studio.bg },
  top: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8 },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: Studio.raised, alignItems: 'center', justifyContent: 'center' },
  roundOff: { opacity: 0.35 },
  titleTap: { flex: 1, alignItems: 'center' },
  title: { color: '#fff', ...Font.semibold, fontSize: 16, letterSpacing: -0.2, textAlign: 'center' },
  titleInput: { flex: 1, height: 36, borderRadius: 10, backgroundColor: Studio.raised, paddingHorizontal: 10 },
  titleSub: { color: Studio.dim, ...Font.regular, fontSize: 12 },

  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  progress: { position: 'absolute', top: 8, left: 10, right: 10, flexDirection: 'row', gap: 3 },
  progressBar: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)', overflow: 'hidden' },
  progressFill: { height: 3, borderRadius: 2, backgroundColor: '#fff' },
  playOverlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  playBubble: { width: 58, height: 58, borderRadius: 29, backgroundColor: 'rgba(8,10,24,0.5)', alignItems: 'center', justifyContent: 'center', paddingLeft: 3 },
  addFirst: {
    position: 'absolute',
    bottom: '30%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 22,
    backgroundColor: Colors.blueDeep,
  },
  addFirstText: { color: '#fff', ...Font.semibold, fontSize: 15 },
  hint: {
    position: 'absolute',
    top: 2,
    alignSelf: 'center',
    zIndex: 2,
    paddingHorizontal: 12,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    backgroundColor: Colors.blueDeep,
    boxShadow: '0 4px 14px rgba(0,0,0,0.35)',
  },
  hintText: { color: '#fff', ...Font.semibold, fontSize: 12 },

  transport: { height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  transportMid: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  time: { width: 56, color: Studio.dim, ...Font.medium, fontSize: 13, fontVariant: ['tabular-nums'] },
  timeEnd: { textAlign: 'right' },
  skip: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  playWrap: { borderRadius: 26, overflow: 'hidden' },
  playBtn: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  // The play triangle looks off-centre unless nudged right.
  playNudge: { paddingLeft: 3 },

  console: { backgroundColor: Studio.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 6 },
  panelWrap: { height: 300 },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.22)', marginTop: 2 },
  panelHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  panelTitle: { color: '#fff', ...Font.bold, fontSize: 18, letterSpacing: -0.3 },
  doneBtn: { height: 36, paddingHorizontal: 16, borderRadius: 18, justifyContent: 'center', backgroundColor: Studio.raised },
  doneText: { color: '#fff', ...Font.semibold, fontSize: 15 },
  context: { paddingHorizontal: 16, paddingBottom: 10, gap: 8 },
  contextHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  contextInput: { height: 44, borderRadius: 12, paddingHorizontal: 12, backgroundColor: Studio.raised, color: '#fff', ...Font.medium, fontSize: 15 },
  contextTitle: { color: '#fff', ...Font.semibold, fontSize: 14 },
  contextDim: { color: Studio.dim, ...Font.medium, fontSize: 13, fontVariant: ['tabular-nums'] },
  toolbar: {
    flexDirection: 'row',
    paddingTop: 8,
    paddingHorizontal: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Studio.line,
  },
  tool: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 2, minHeight: 50 },
  toolDisabled: { opacity: 0.3 },
  toolIcon: { width: 46, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  toolIconOn: { backgroundColor: 'rgba(86,105,255,0.28)' },
  toolLabel: { ...Font.medium, fontSize: 11 },
  missing: { alignItems: 'center', justifyContent: 'center', gap: 16 },
  missingText: { color: Studio.dim },
  missingBtn: { height: 44, paddingHorizontal: 20, borderRadius: 22, backgroundColor: Colors.blueDeep, justifyContent: 'center' },
  missingBtnText: { color: '#fff', ...Font.semibold, fontSize: 15 },
});
