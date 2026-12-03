import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { LayoutAnimation, StyleSheet, View } from 'react-native';

import { G, Icon } from '@/components/icon';
import { CaptionStylePicker } from '@/components/settings/caption-styles';
import { Group, GROUP_GAP, LinkRow, ROW_INSET, RowChevron, Rows, rowStyles } from '@/components/settings/grouped';
import { Logo, openSite, Switch, T, TabScreen, Tap } from '@/components/ui';
import { Colors, Font, Spacing } from '@/constants/theme';
import { getModel, videoModels } from '@/content/models';
import { links } from '@/content/site';
import { haptic } from '@/lib/haptics';
import { useOnboarding } from '@/lib/onboarding';
import { platformLabel, useProjects, type Platform } from '@/lib/projects';
import { useSettings } from '@/lib/settings';
import { getVoice, speak, stopSpeaking, voices } from '@/lib/voice';

const platformOrder: Platform[] = ['tiktok', 'reels', 'shorts'];

export default function SettingsScreen() {
  const { settings, set } = useSettings();
  const { replay } = useOnboarding();
  const [open, setOpen] = useState<'platform' | 'voice' | 'model' | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  // Leaving the tab stops any voice sample.
  useFocusEffect(
    useCallback(
      () => () => {
        stopSpeaking();
        setPlaying(null);
      },
      [],
    ),
  );

  const toggle = (which: 'platform' | 'voice' | 'model') => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (open === 'voice') {
      stopSpeaking();
      setPlaying(null);
    }
    setOpen(open === which ? null : which);
  };

  const play = (id: string, name: string) => {
    if (playing === id) {
      stopSpeaking();
      setPlaying(null);
      return;
    }
    setPlaying(id);
    speak(`Hi, I'm ${name}. This is how I sound.`, id, () => setPlaying((p) => (p === id ? null : p)));
  };

  return (
    <TabScreen title="Settings">
      <View style={styles.groups}>
        <Group title="New projects" footer="Every new video starts with these. You can change them for each video in the editor.">
          <ExpandRow label="AI model" value={getModel(settings.model).name} expanded={open === 'model'} onPress={() => toggle('model')} />
          {open === 'model' ? (
            <Choices label="AI model">
              {videoModels.map((m) => (
                <Tap
                  key={m.id}
                  haptic="select"
                  onPress={() => set({ model: m.id })}
                  accessibilityRole="radio"
                  accessibilityLabel={`${m.name}. ${m.note}`}
                  accessibilityState={{ selected: settings.model === m.id }}
                  style={rowStyles.row}>
                  <View style={styles.flex}>
                    <T style={rowStyles.label}>{m.name}</T>
                    <T variant="small">{m.note}</T>
                  </View>
                  {settings.model === m.id ? <Icon glyph={G.check} size={18} color={Colors.accent} /> : null}
                </Tap>
              ))}
            </Choices>
          ) : null}
          <ExpandRow
            label="Platform"
            value={platformLabel[settings.platform]}
            expanded={open === 'platform'}
            onPress={() => toggle('platform')}
          />
          {open === 'platform' ? (
            <Choices label="Platform">
              {platformOrder.map((p) => (
                <Tap
                  key={p}
                  haptic="select"
                  onPress={() => set({ platform: p })}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: settings.platform === p }}
                  style={rowStyles.row}>
                  <T style={rowStyles.label}>{platformLabel[p]}</T>
                  {settings.platform === p ? <Icon glyph={G.check} size={18} color={Colors.accent} /> : null}
                </Tap>
              ))}
            </Choices>
          ) : null}

          <ExpandRow
            label="Voice"
            value={getVoice(settings.voice)?.name ?? voices[0].name}
            expanded={open === 'voice'}
            onPress={() => toggle('voice')}
          />
          {open === 'voice' ? (
            <Choices label="Voice">
              {voices.map((v) => {
                const selected = settings.voice === v.id;
                const isPlaying = playing === v.id;
                return (
                  <View key={v.id} style={styles.voiceRow}>
                    <Tap
                      haptic="select"
                      onPress={() => set({ voice: v.id })}
                      accessibilityRole="radio"
                      accessibilityLabel={`${v.name}, ${v.tone}`}
                      accessibilityState={{ selected }}
                      style={styles.voicePick}>
                      <View style={styles.voiceText}>
                        <T style={styles.voiceName}>{v.name}</T>
                        <T variant="small" style={styles.voiceTone}>
                          {v.tone}
                        </T>
                      </View>
                      {selected ? <Icon glyph={G.check} size={18} color={Colors.accent} /> : null}
                    </Tap>
                    {/* The sample button sits on the right edge, so the voice's name starts at the row indent. */}
                    <Tap
                      onPress={() => play(v.id, v.name)}
                      accessibilityLabel={isPlaying ? `Stop ${v.name}` : `Play a sample of ${v.name}`}
                      hitSlop={6}
                      style={[styles.playBtn, isPlaying && styles.playBtnOn]}>
                      <Icon glyph={isPlaying ? G.pause : G.play} size={14} color={isPlaying ? '#fff' : Colors.accent} />
                    </Tap>
                  </View>
                );
              })}
            </Choices>
          ) : null}

          <View>
            <View style={styles.captionHead}>
              <T style={rowStyles.label}>Caption style</T>
            </View>
            <CaptionStylePicker value={settings.captionStyle} onChange={(captionStyle) => set({ captionStyle })} />
          </View>

          <SwitchRow
            label="Captions on by default"
            value={settings.captionsOn}
            onChange={(captionsOn) => set({ captionsOn })}
          />
          <SwitchRow
            label="Add a voiceover automatically"
            value={settings.autoVoice}
            onChange={(autoVoice) => set({ autoVoice })}
          />
        </Group>

        <StorageGroup />

        <Group title="Help">
          <LinkRow label="Questions and answers" onPress={() => router.push('/settings/faq')} />
          <LinkRow label="Show the intro again" onPress={replay} />
        </Group>

        <Group title="Legal">
          {links.legal.map((l) => (
            <LinkRow key={l.label} link label={l.label} onPress={() => openSite(l.path)} />
          ))}
        </Group>
      </View>

      <View style={styles.footer}>
        <Logo size={18} />
        <T variant="small" center style={styles.footerLine}>
          Version {Constants.expoConfig?.version ?? '1.0.0'}
        </T>
        <T variant="small" center style={styles.footerLine}>
          Your projects stay on this phone.
        </T>
      </View>
    </TabScreen>
  );
}

/** Row that opens a list of choices underneath it; the chevron turns to point down while open. */
function ExpandRow({
  label,
  value,
  expanded,
  onPress,
}: {
  label: string;
  value: string;
  expanded: boolean;
  onPress: () => void;
}) {
  return (
    <Tap
      onPress={onPress}
      haptic="select"
      accessibilityLabel={`${label}, ${value}`}
      accessibilityState={{ expanded }}
      style={rowStyles.row}>
      <T style={rowStyles.label}>{label}</T>
      <T style={rowStyles.value}>{value}</T>
      <RowChevron down={expanded} />
    </Tap>
  );
}

/**
 * The choices that open under an ExpandRow. They keep the same text indent and the same
 * separators as every other row; a faint fill, not an indent, shows they belong to the row above.
 */
function Choices({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.choices} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Rows>{children}</Rows>
    </View>
  );
}

function SwitchRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={rowStyles.row}>
      <T style={rowStyles.label}>{label}</T>
      <Switch
        value={value}
        onValueChange={(v) => {
          haptic.select();
          onChange(v);
        }}
        accessibilityLabel={label}
      />
    </View>
  );
}

function StorageGroup() {
  const { projects, remove } = useProjects();
  const [armed, setArmed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const count = projects?.length ?? 0;

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const press = () => {
    if (!projects || count === 0) return;
    if (timer.current) clearTimeout(timer.current);
    if (!armed) {
      setArmed(true);
      timer.current = setTimeout(() => setArmed(false), 3500);
      return;
    }
    projects.map((p) => p.id).forEach(remove);
    setArmed(false);
    haptic.success();
  };

  return (
    <Group title="Storage">
      <View style={rowStyles.row}>
        <T style={rowStyles.label}>Projects on this phone</T>
        <T style={rowStyles.value}>{projects === null ? '–' : count}</T>
      </View>
      {/* No icon on the left: the label starts where every other row's label starts. Red marks it as destructive. */}
      <Tap
        onPress={press}
        haptic={count === 0 ? false : 'select'}
        disabled={count === 0}
        accessibilityState={{ disabled: count === 0 }}
        accessibilityHint={armed ? undefined : 'Tap twice to confirm'}
        style={[rowStyles.row, armed && styles.armed]}>
        <T style={[rowStyles.label, styles.danger, count === 0 && styles.dangerOff, armed && styles.dangerArmed]}>
          {armed ? `Tap again to delete ${count === 1 ? '1 project' : `all ${count} projects`}` : 'Delete all projects'}
        </T>
      </Tap>
    </Group>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  groups: { paddingHorizontal: Spacing.md, paddingTop: 20, gap: GROUP_GAP },
  choices: { backgroundColor: 'rgba(255,255,255,0.03)' },
  voiceRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingRight: ROW_INSET },
  voicePick: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingVertical: 10,
    paddingLeft: ROW_INSET,
  },
  voiceText: { flex: 1 },
  voiceName: { color: Colors.ink, fontSize: 16, lineHeight: 21, ...Font.medium },
  voiceTone: { color: Colors.ink45 },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.tint,
  },
  playBtnOn: { backgroundColor: Colors.blueDeep },
  captionHead: { paddingHorizontal: ROW_INSET, paddingTop: 14, paddingBottom: 8 },
  armed: { backgroundColor: Colors.bad },
  danger: { color: Colors.bad },
  dangerOff: { color: Colors.ink45 },
  dangerArmed: { color: '#fff' },
  footer: { alignItems: 'center', marginTop: Spacing.xl, paddingHorizontal: Spacing.xl, gap: 6 },
  footerLine: { color: Colors.ink45 },
});
