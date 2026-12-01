import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LayoutAnimation, StyleSheet, Switch, Text, View } from 'react-native';

import { G, Icon } from '@/components/icon';
import { CaptionStylePicker } from '@/components/settings/caption-styles';
import { Group, LinkRow, rowStyles, Sep } from '@/components/settings/grouped';
import { Chevron, Logo, openSite, T, TabScreen, Tap, webSwitch } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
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
  const [open, setOpen] = useState<'platform' | 'voice' | null>(null);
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

  const toggle = (which: 'platform' | 'voice') => {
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
      <View style={styles.wrap}>
        <Group title="New projects" footer="Every new video starts with these. You can change them for each video in the editor.">
          <ExpandRow
            label="Platform"
            value={platformLabel[settings.platform]}
            expanded={open === 'platform'}
            onPress={() => toggle('platform')}
          />
          {open === 'platform'
            ? platformOrder.map((p) => (
                <View key={p}>
                  <Sep inset={32} />
                  <Tap
                    haptic="select"
                    onPress={() => set({ platform: p })}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: settings.platform === p }}
                    style={[rowStyles.row, styles.subRow]}>
                    <T style={rowStyles.label}>{platformLabel[p]}</T>
                    {settings.platform === p ? <Icon glyph={G.check} size={18} color={Colors.blueDeep} /> : null}
                  </Tap>
                </View>
              ))
            : null}

          <Sep />
          <ExpandRow
            label="Voice"
            value={getVoice(settings.voice)?.name ?? voices[0].name}
            expanded={open === 'voice'}
            onPress={() => toggle('voice')}
          />
          {open === 'voice'
            ? voices.map((v) => {
                const selected = settings.voice === v.id;
                const isPlaying = playing === v.id;
                return (
                  <View key={v.id}>
                    <Sep inset={32} />
                    <View style={[styles.voiceRow, styles.subRow]}>
                      <Tap
                        onPress={() => play(v.id, v.name)}
                        accessibilityLabel={isPlaying ? `Stop ${v.name}` : `Play a sample of ${v.name}`}
                        hitSlop={6}
                        style={[styles.playBtn, isPlaying && styles.playBtnOn]}>
                        <Icon glyph={isPlaying ? G.pause : G.play} size={14} color={isPlaying ? '#fff' : Colors.blueDeep} />
                      </Tap>
                      <Tap
                        haptic="select"
                        onPress={() => set({ voice: v.id })}
                        accessibilityRole="radio"
                        accessibilityLabel={`${v.name}, ${v.tone}`}
                        accessibilityState={{ selected }}
                        style={styles.voicePick}>
                        <View style={{ flex: 1 }}>
                          <T style={styles.voiceName}>{v.name}</T>
                          <T variant="small" style={styles.voiceTone}>
                            {v.tone}
                          </T>
                        </View>
                        {selected ? <Icon glyph={G.check} size={18} color={Colors.blueDeep} /> : null}
                      </Tap>
                    </View>
                  </View>
                );
              })
            : null}

          <Sep />
          <View style={styles.captionHead}>
            <T style={rowStyles.label}>Caption style</T>
          </View>
          <CaptionStylePicker value={settings.captionStyle} onChange={(captionStyle) => set({ captionStyle })} />

          <Sep />
          <SwitchRow
            label="Captions on by default"
            value={settings.captionsOn}
            onChange={(captionsOn) => set({ captionsOn })}
          />
          <Sep />
          <SwitchRow
            label="Add a voiceover automatically"
            value={settings.autoVoice}
            onChange={(autoVoice) => set({ autoVoice })}
          />
        </Group>

        <StorageGroup />

        <Group title="Help">
          <LinkRow first label="Questions and answers" onPress={() => router.push('/settings/faq')} />
          <LinkRow label="Show the intro again" onPress={replay} />
          <LinkRow link label="Support" onPress={() => openSite('/contact')} />
        </Group>

        <Group title="Legal">
          {links.legal.map((l, i) => (
            <LinkRow key={l.label} link first={i === 0} label={l.label} onPress={() => openSite(l.path)} />
          ))}
        </Group>

        <View style={styles.footer}>
          <Logo size={18} />
          <T variant="small" center style={styles.footerLine}>
            Version {Constants.expoConfig?.version ?? '1.0.0'}
          </T>
          <T variant="small" center style={styles.footerLine}>
            Your projects stay on this phone.
          </T>
        </View>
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
      <View style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }}>
        <Chevron />
      </View>
    </Tap>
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
        trackColor={{ true: Colors.blueDeep, false: 'rgba(120,120,128,0.32)' }}
        ios_backgroundColor="rgba(120,120,128,0.32)"
        accessibilityLabel={label}
        {...webSwitch}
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
      <Sep />
      <Tap
        onPress={press}
        haptic={count === 0 ? false : 'select'}
        disabled={count === 0}
        accessibilityState={{ disabled: count === 0 }}
        accessibilityHint={armed ? undefined : 'Tap twice to confirm'}
        style={[rowStyles.row, armed && styles.armed]}>
        <Icon glyph={G.trash} size={18} color={armed ? '#fff' : count === 0 ? Colors.ink45 : Colors.bad} />
        <Text style={[styles.danger, count === 0 && { color: Colors.ink45 }, armed && { color: '#fff' }]}>
          {armed ? `Tap again to delete ${count === 1 ? '1 project' : `all ${count} projects`}` : 'Delete all projects'}
        </Text>
      </Tap>
    </Group>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: Spacing.md },
  subRow: { paddingLeft: 32 },
  voiceRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingRight: 0 },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.tint,
  },
  playBtnOn: { backgroundColor: Colors.blueDeep },
  voicePick: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingRight: 16 },
  voiceName: { color: Colors.ink, fontSize: 16, lineHeight: 21, fontFamily: Fonts.medium },
  voiceTone: { color: Colors.ink45 },
  captionHead: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  armed: { backgroundColor: Colors.bad },
  danger: { flex: 1, color: Colors.bad, fontSize: 16, fontFamily: Fonts.medium },
  footer: { alignItems: 'center', marginTop: Spacing.xl, paddingHorizontal: Spacing.md, gap: 6 },
  footerLine: { color: Colors.ink45 },
});
