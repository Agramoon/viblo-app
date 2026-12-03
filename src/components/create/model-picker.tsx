import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { G, Icon } from '@/components/icon';
import { Tap } from '@/components/ui';
import { Colors, Font, Radius, Type, WebTabBarHeight } from '@/constants/theme';
import { getModel, videoModels } from '@/content/models';
import { haptic } from '@/lib/haptics';

/** A small pill showing the AI model in use. Tapping it opens the model sheet. */
export function ModelPill({ model, onPress }: { model: string; onPress: () => void }) {
  const m = getModel(model);
  return (
    <Tap haptic="select" onPress={onPress} hitSlop={6} accessibilityLabel={`AI model: ${m.name}. Change model`} style={styles.pill}>
      <Icon glyph={G.model} size={14} color={Colors.accent} />
      <Text style={styles.pillText} numberOfLines={1}>
        {m.name}
      </Text>
      <Icon glyph={G.chevronDown} size={16} color={Colors.tertiary} />
    </Tap>
  );
}

/** Height the system tab bar covers above the home indicator (UITabBar is 49 pt). */
const TAB_BAR = Platform.OS === 'ios' ? 49 : WebTabBarHeight;

/**
 * Bottom sheet listing the AI video models. Drawn inside the screen (no system modal), so it
 * stays inside the web preview's phone frame too. Render it last in the screen's root view.
 */
export function ModelSheet({
  model,
  onPick,
  onClose,
  aboveTabBar,
}: {
  model: string;
  onPick: (id: string) => void;
  onClose: () => void;
  /** On a tab screen the sheet floats just above the tab bar, like the project menu. */
  aboveTabBar?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const place = aboveTabBar ? [styles.floating, { marginBottom: insets.bottom + TAB_BAR + 12, paddingBottom: 16 }] : { paddingBottom: insets.bottom + 16 };
  return (
    <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(160)} style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close models" />
      <Animated.View entering={SlideInDown.duration(260)} exiting={SlideOutDown.duration(200)} style={[styles.sheet, place]}>
        <View style={styles.grabber} />
        <Text style={styles.title} accessibilityRole="header">
          AI model
        </Text>
        <Text style={styles.sub}>Same prompt, any model. Pick the one that fits the shot.</Text>
        <View style={styles.list}>
          {videoModels.map((m, i) => {
            const selected = m.id === model;
            return (
              <Tap
                key={m.id}
                haptic="select"
                onPress={() => {
                  haptic.select();
                  onPick(m.id);
                  onClose();
                }}
                accessibilityLabel={`${m.name}. ${m.note}`}
                accessibilityState={{ selected }}
                style={[styles.row, i > 0 && styles.rowLine]}>
                <View style={styles.rowBody}>
                  <View style={styles.rowHead}>
                    <Text style={styles.name}>{m.name}</Text>
                    {m.isNew ? (
                      <View style={styles.newBadge}>
                        <Text style={styles.newText}>New</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.note}>{m.note}</Text>
                </View>
                {selected ? <Icon glyph={G.checkCircle} size={22} color={Colors.accent} /> : <View style={styles.ring} />}
              </Tap>
            );
          })}
        </View>
        <Text style={styles.foot}>Preview build: your pick is saved with the video. Generation connects later.</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 32,
    paddingLeft: 10,
    paddingRight: 8,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(124,147,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(124,147,255,0.28)',
  },
  pillText: { ...Font.semibold, fontSize: 13, color: Colors.ink },

  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 60, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: {
    backgroundColor: '#111827',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 16,
    paddingTop: 8,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  floating: { marginHorizontal: 10, borderRadius: 26 },
  grabber: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.22)', marginBottom: 14 },
  title: { ...Type.title, color: Colors.ink },
  sub: { ...Type.subhead, color: Colors.secondary, marginTop: 4 },
  list: { marginTop: 16, backgroundColor: Colors.card, borderRadius: Radius.card, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 16, paddingVertical: 10 },
  rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.separator },
  rowBody: { flex: 1, gap: 2 },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { ...Type.headline, color: Colors.ink },
  note: { ...Type.footnote, color: Colors.secondary },
  newBadge: { paddingHorizontal: 7, height: 18, borderRadius: 9, justifyContent: 'center', backgroundColor: '#2B4DEB' },
  newText: { ...Font.bold, fontSize: 10.5, color: '#fff' },
  ring: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.25)', marginRight: 1 },
  foot: { ...Type.footnote, color: Colors.tertiary, textAlign: 'center', marginTop: 12 },
});
