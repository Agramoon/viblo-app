import { ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';

import { captionStyles } from '@/components/editor/preview';
import { G, Icon, type Glyph } from '@/components/icon';
import { SectionHeader, Switch, Tap } from '@/components/ui';
import { Colors, Font } from '@/constants/theme';
import { scoreProject } from '@/lib/generate';
import { formatTime, platformLabel, segStarts, type Layout, type Platform, type Project } from '@/lib/projects';
import { useSettings } from '@/lib/settings';
import { getLanguage, languages } from '@/content/languages';
import { speak, stopSpeaking, tracks, voices } from '@/lib/voice';

export type PanelId = 'captions' | 'voice' | 'music' | 'layout' | 'insights';

export const panels: { id: PanelId; label: string; glyph: Glyph }[] = [
  { id: 'captions', label: 'Captions', glyph: G.text },
  { id: 'voice', label: 'Voice', glyph: G.voice },
  { id: 'music', label: 'Music', glyph: G.music },
  { id: 'layout', label: 'Layout', glyph: G.layout },
  { id: 'insights', label: 'Insights', glyph: G.insights },
];

type PanelProps = { project: Project; update: (patch: Partial<Project> | ((p: Project) => Partial<Project>)) => void };

export function Panel({ id, ...props }: PanelProps & { id: PanelId }) {
  return (
    <ScrollView style={styles.panel} contentContainerStyle={styles.panelBody} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {id === 'captions' ? <CaptionsPanel {...props} /> : null}
      {id === 'voice' ? <VoicePanel {...props} /> : null}
      {id === 'music' ? <MusicPanel {...props} /> : null}
      {id === 'layout' ? <LayoutPanel {...props} /> : null}
      {id === 'insights' ? <InsightsPanel {...props} /> : null}
    </ScrollView>
  );
}

/* ---------- Captions ---------- */

function CaptionsPanel({ project, update }: PanelProps) {
  const starts = segStarts(project.segments);
  const transcript = project.segments.map((s) => s.caption).filter(Boolean).join(' ');
  return (
    <>
      {project.tool === 'video-transcriber' ? (
        <PreviewNote>Sample transcript: listening to your video comes in a later version. Edit the lines to match what’s said.</PreviewNote>
      ) : null}
      <ToggleRow label="Show captions" value={project.captionsOn} onChange={(v) => update({ captionsOn: v })} />
      <Heading>Style</Heading>
      <View style={styles.chips}>
        {captionStyles.map((s) => (
          <Choice key={s.id} label={s.label} selected={project.captionStyle === s.id} onPress={() => update({ captionStyle: s.id, captionsOn: true })} />
        ))}
      </View>
      <Heading>Text by scene</Heading>
      {project.segments.map((s, i) => {
        const at = starts[i];
        return (
          <View key={s.id} style={styles.captionRow}>
            <Text style={styles.captionTime}>
              {i + 1} · {formatTime(at)}
            </Text>
            <TextInput
              value={s.caption}
              onChangeText={(text) => update((p) => ({ segments: p.segments.map((x) => (x.id === s.id ? { ...x, caption: text } : x)) }))}
              placeholder="No caption"
              placeholderTextColor="rgba(255,255,255,0.35)"
              style={styles.captionInput}
              multiline
              accessibilityLabel={`Caption for scene ${i + 1}`}
            />
          </View>
        );
      })}
      {transcript ? (
        <Tap onPress={() => Share.share({ message: transcript }).catch(() => {})} style={styles.secondaryBtn}>
          <Icon glyph={G.share} size={16} color="#fff" />
          <Text style={styles.secondaryText}>Share transcript</Text>
        </Tap>
      ) : null}
    </>
  );
}

/* ---------- Voice ---------- */

function VoicePanel({ project, update }: PanelProps) {
  const lang = getLanguage(project.language);
  const sample = project.segments.find((s) => s.caption.trim())?.caption ?? lang.sample;
  const defaultVoice = useSettings().settings.voice;
  return (
    <>
      <ToggleRow
        label="Voiceover"
        detail="The voice reads your captions, scene by scene."
        value={!!project.voice}
        onChange={(v) => {
          if (!v) stopSpeaking();
          update({ voice: v ? defaultVoice : null });
        }}
      />
      <Heading>Language</Heading>
      <View style={styles.chips}>
        {languages.map((l) => (
          <Choice
            key={l.id}
            label={l.name}
            selected={lang.id === l.id}
            onPress={() => {
              // Dubbing: the captions switch to the sample transcript in that language, so the
              // voice and the words on screen match. Other captions stay as they are.
              const dubbed = project.tool === 'dubbing' || project.tool === 'video-transcriber';
              update((p) => ({
                language: l.id,
                voice: p.voice ?? defaultVoice,
                segments: dubbed ? p.segments.map((s, i) => ({ ...s, caption: l.transcript[i % l.transcript.length] })) : p.segments,
                // Keep the automatic name in step with the language; a name the user typed stays.
                title: languages.some((x) => p.title === `Dubbed in ${x.name}`) ? `Dubbed in ${l.name}` : p.title,
              }));
              speak(l.sample, project.voice ?? defaultVoice, undefined, l.speech);
            }}
          />
        ))}
      </View>
      <Heading>Voices</Heading>
      {voices.map((v) => {
        const selected = project.voice === v.id;
        return (
          <View key={v.id} style={[styles.listRow, selected && styles.listRowOn]}>
            <Tap haptic="select" onPress={() => update({ voice: v.id })} style={styles.listMain} accessibilityState={{ selected }}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{v.name[0]}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.listTitle}>{v.name}</Text>
                <Text style={styles.listSub}>{v.tone}</Text>
              </View>
              {selected ? <Icon glyph={G.checkCircle} size={20} color={Colors.blueLight} /> : null}
            </Tap>
            <Tap onPress={() => speak(sample, v.id, undefined, lang.speech)} style={styles.iconBtn} accessibilityLabel={`Hear ${v.name}`}>
              <Icon glyph={G.play} size={16} color="#fff" />
            </Tap>
          </View>
        );
      })}
    </>
  );
}

/* ---------- Music ---------- */

function MusicPanel({ project, update }: PanelProps) {
  const levels: { label: string; value: number }[] = [
    { label: 'Low', value: 0.25 },
    { label: 'Medium', value: 0.5 },
    { label: 'High', value: 0.8 },
  ];
  return (
    <>
      <PreviewNote>Preview: tracks show on the timeline. Sound comes in a later version.</PreviewNote>
      <Tap haptic="select" onPress={() => update({ music: null })} style={[styles.listRow, styles.listMain, !project.music && styles.listRowOn]}>
        <Text style={[styles.listTitle, { flex: 1 }]}>No music</Text>
        {!project.music ? <Icon glyph={G.checkCircle} size={20} color={Colors.blueLight} /> : null}
      </Tap>
      {tracks.map((t) => {
        const selected = project.music === t.id;
        return (
          <Tap key={t.id} haptic="select" onPress={() => update({ music: t.id })} style={[styles.listRow, styles.listMain, selected && styles.listRowOn]}>
            <View style={[styles.avatar, { backgroundColor: 'rgba(48,164,108,0.35)' }]}>
              <Icon glyph={G.music} size={16} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.listTitle}>{t.name}</Text>
              <Text style={styles.listSub}>{t.mood}</Text>
            </View>
            {selected ? <Icon glyph={G.checkCircle} size={20} color={Colors.blueLight} /> : null}
          </Tap>
        );
      })}
      {project.music ? (
        <>
          <Heading>Music volume</Heading>
          <View style={styles.chips}>
            {levels.map((l) => (
              <Choice key={l.label} label={l.label} selected={project.musicVolume === l.value} onPress={() => update({ musicVolume: l.value })} />
            ))}
          </View>
        </>
      ) : null}
    </>
  );
}

/* ---------- Layout and format ---------- */

function LayoutPanel({ project, update }: PanelProps) {
  const layouts: { id: Layout; label: string; detail: string }[] = [
    { id: 'full', label: 'Full screen', detail: 'One clip fills the frame' },
    { id: 'split', label: 'Split screen', detail: project.clips.length < 2 ? 'Add a second clip first' : 'Two clips, top and bottom' },
    { id: 'ranking', label: 'Ranking', detail: 'Countdown numbers on each scene' },
  ];
  const setLayout = (id: Layout) => {
    if (id === 'split' && project.clips.length < 2) return;
    update((p) => ({
      layout: id,
      // Ranking: number scenes as a countdown if they aren't numbered yet.
      segments: id === 'ranking' && !p.segments.some((s) => s.rank) ? p.segments.map((s, i, all) => ({ ...s, rank: all.length - i })) : p.segments,
    }));
  };
  return (
    <>
      <Heading>Layout</Heading>
      {layouts.map((l) => {
        const selected = project.layout === l.id;
        const disabled = l.id === 'split' && project.clips.length < 2;
        return (
          <Tap key={l.id} haptic="select" disabled={disabled} onPress={() => setLayout(l.id)} style={[styles.listRow, styles.listMain, selected && styles.listRowOn, disabled && { opacity: 0.45 }]}>
            <LayoutIcon id={l.id} />
            <View style={{ flex: 1 }}>
              <Text style={styles.listTitle}>{l.label}</Text>
              <Text style={styles.listSub}>{l.detail}</Text>
            </View>
            {selected ? <Icon glyph={G.checkCircle} size={20} color={Colors.blueLight} /> : null}
          </Tap>
        );
      })}
      <Heading>Made for</Heading>
      <View style={styles.chips}>
        {(Object.keys(platformLabel) as Platform[]).map((k) => (
          <Choice key={k} label={platformLabel[k]} selected={project.platform === k} onPress={() => update({ platform: k })} />
        ))}
      </View>
      <Text style={styles.note}>All three use a 9:16 vertical frame.</Text>
    </>
  );
}

function LayoutIcon({ id }: { id: Layout }) {
  return (
    <View style={styles.layoutIcon}>
      {id === 'split' ? (
        <>
          <View style={[styles.layoutFill, { flex: 1 }]} />
          <View style={{ height: 2 }} />
          <View style={[styles.layoutFill, { flex: 1 }]} />
        </>
      ) : (
        <View style={[styles.layoutFill, { flex: 1 }]}>{id === 'ranking' ? <Text style={styles.layoutNum}>#1</Text> : null}</View>
      )}
    </View>
  );
}

/* ---------- Insights ---------- */

function InsightsPanel({ project }: PanelProps) {
  const { overall, items } = scoreProject(project);
  const tone = (n: number) => (n >= 85 ? '#30A46C' : n >= 65 ? '#F5A623' : '#E5484D');
  return (
    <>
      <View style={styles.scoreHead}>
        <View style={[styles.scoreRing, { borderColor: tone(overall) }]}>
          <Text style={styles.scoreNum}>{overall}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.listTitle}>{overall >= 85 ? 'Ready to post' : overall >= 65 ? 'Nearly there' : 'Needs work'}</Text>
          <Text style={styles.listSub}>Scores update as you edit. They’re estimates, checked on this phone.</Text>
        </View>
      </View>
      {items.map((i) => (
        <View key={i.label} style={styles.insight}>
          <View style={styles.insightTop}>
            <Text style={styles.listTitle}>{i.label}</Text>
            <Text style={[styles.insightScore, { color: tone(i.score) }]}>{i.score}</Text>
          </View>
          <View style={styles.bar}>
            <View style={[styles.barFill, { width: `${i.score}%`, backgroundColor: tone(i.score) }]} />
          </View>
          <Text style={styles.listSub}>{i.tip}</Text>
        </View>
      ))}
    </>
  );
}

/* ---------- Pieces ---------- */

/** Honest label for parts that are simulated in this UI-only build. */
function PreviewNote({ children }: { children: string }) {
  return (
    <View style={styles.previewNote}>
      <Text style={styles.previewText}>{children}</Text>
    </View>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <SectionHeader tone="dark" style={styles.heading}>
      {children}
    </SectionHeader>
  );
}

function ToggleRow({ label, detail, value, onChange }: { label: string; detail?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={[styles.listRow, styles.listMain]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.listTitle}>{label}</Text>
        {detail ? <Text style={styles.listSub}>{detail}</Text> : null}
      </View>
      <Switch value={value} onValueChange={onChange} trackOff="rgba(255,255,255,0.2)" accessibilityLabel={label} />
    </View>
  );
}

function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Tap haptic="select" onPress={onPress} style={[styles.choice, selected && styles.choiceOn]} accessibilityState={{ selected }}>
      <Text style={[styles.choiceText, selected && styles.choiceTextOn]}>{label}</Text>
    </Tap>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  panelBody: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 20, gap: 8 },
  heading: { marginTop: 12, marginBottom: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)' },
  choiceOn: { backgroundColor: Colors.blueDeep },
  choiceText: { color: 'rgba(255,255,255,0.8)', ...Font.medium, fontSize: 14 },
  choiceTextOn: { color: '#fff' },
  listRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.06)', minHeight: 52 },
  listRowOn: { backgroundColor: 'rgba(86,105,255,0.18)' },
  listMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 10 },
  listTitle: { color: '#fff', ...Font.semibold, fontSize: 15 },
  listSub: { color: 'rgba(255,255,255,0.55)', ...Font.regular, fontSize: 12, lineHeight: 16, marginTop: 1 },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(86,105,255,0.35)', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', ...Font.bold, fontSize: 15 },
  iconBtn: { width: 44, height: 44, marginRight: 4, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)' },
  captionRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 10 },
  captionTime: { color: 'rgba(255,255,255,0.45)', ...Font.medium, fontSize: 11, width: 50, paddingTop: 3 },
  captionInput: { flex: 1, color: '#fff', ...Font.regular, fontSize: 14, lineHeight: 19, padding: 0, minHeight: 20 },
  secondaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 46, borderRadius: 23, backgroundColor: 'rgba(255,255,255,0.1)', marginTop: 8 },
  secondaryText: { color: '#fff', ...Font.semibold, fontSize: 15 },
  note: { color: 'rgba(255,255,255,0.45)', ...Font.regular, fontSize: 12 },
  previewNote: { borderRadius: 10, backgroundColor: 'rgba(255,212,59,0.12)', paddingHorizontal: 12, paddingVertical: 8 },
  previewText: { color: '#FFD43B', ...Font.medium, fontSize: 12, lineHeight: 16 },
  layoutIcon: { width: 26, height: 40, borderRadius: 5, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)', padding: 2 },
  layoutFill: { borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'flex-start' },
  layoutNum: { color: '#fff', ...Font.bold, fontSize: 8, marginTop: 2 },
  scoreHead: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 6 },
  scoreRing: { width: 64, height: 64, borderRadius: 32, borderWidth: 5, alignItems: 'center', justifyContent: 'center' },
  scoreNum: { color: '#fff', ...Font.bold, fontSize: 22 },
  insight: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 12, gap: 6 },
  insightTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  insightScore: { ...Font.bold, fontSize: 15 },
  bar: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
});
