import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { G, Icon } from '@/components/icon';
import { Tap } from '@/components/ui';
import { Colors, Font, Radius, Type } from '@/constants/theme';
import { actors } from '@/content/models';
import type { ToolOption } from '@/content/tools';

/** One labelled row of single-choice chips (camera move, lighting, language…). */
export function OptionRow({ option, value, onChange }: { option: ToolOption; value: string; onChange: (v: string) => void }) {
  return (
    <View style={styles.block}>
      <Text style={styles.label}>{option.label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.edge}>
        {option.choices.map((c) => {
          const on = c === value;
          return (
            <Tap
              key={c}
              haptic="select"
              onPress={() => onChange(c)}
              accessibilityLabel={`${option.label}: ${c}`}
              accessibilityState={{ selected: on }}
              style={[styles.chip, on && styles.chipOn]}>
              {on ? <Icon glyph={G.check} size={14} color="#fff" /> : null}
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{c}</Text>
            </Tap>
          );
        })}
      </ScrollView>
    </View>
  );
}

/** UGC Factory: the digital actors, as initials on a colour (no photos of real people). */
export function ActorPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <View style={styles.actorsBlock}>
      <Text style={styles.label}>Actor</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actors} style={styles.edge}>
        {actors.map((a) => {
          const on = a.id === value;
          return (
            <Tap
              key={a.id}
              haptic="select"
              onPress={() => onChange(a.id)}
              accessibilityLabel={`Actor ${a.name}, ${a.style}`}
              accessibilityState={{ selected: on }}
              style={styles.actor}>
              <View style={[styles.portraitRing, on && styles.portraitRingOn]}>
                <LinearGradient colors={a.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.portrait}>
                  <Text style={styles.initial}>{a.name[0]}</Text>
                </LinearGradient>
              </View>
              <Text style={[styles.actorName, on && styles.actorNameOn]}>{a.name}</Text>
              <Text style={styles.actorStyle}>{a.style}</Text>
            </Tap>
          );
        })}
      </ScrollView>
    </View>
  );
}

const PORTRAIT = 72;

const styles = StyleSheet.create({
  block: { marginTop: 20 },
  actorsBlock: { marginBottom: 20 },
  label: { ...Type.subhead, ...Font.semibold, color: Colors.ink, marginBottom: 10 },
  // Runs to the screen edges so a swipe reveals the rest.
  edge: { marginHorizontal: -20, flexGrow: 0 },
  chips: { paddingHorizontal: 20, gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: Radius.pill,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  chipOn: { backgroundColor: Colors.blueDeep, borderColor: Colors.blueDeep },
  chipText: { ...Font.medium, fontSize: 15, color: Colors.secondary },
  chipTextOn: { color: '#fff', ...Font.semibold },

  actors: { paddingHorizontal: 20, gap: 14 },
  actor: { width: PORTRAIT + 8, alignItems: 'center' },
  portraitRing: { padding: 3, borderRadius: (PORTRAIT + 6) / 2, borderWidth: 2, borderColor: 'transparent' },
  portraitRingOn: { borderColor: Colors.accent },
  portrait: { width: PORTRAIT, height: PORTRAIT, borderRadius: PORTRAIT / 2, alignItems: 'center', justifyContent: 'center' },
  initial: { ...Font.bold, fontSize: 28, color: '#fff' },
  actorName: { ...Type.subhead, ...Font.semibold, color: Colors.secondary, marginTop: 6 },
  actorNameOn: { color: Colors.ink },
  actorStyle: { ...Type.caption, color: Colors.tertiary },
});
