import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProjectCover } from '@/components/clip-thumb';
import { G, Icon, type Glyph } from '@/components/icon';
import { T, Tap } from '@/components/ui';
import { Colors, Fonts, WebTabBarHeight } from '@/constants/theme';
import { getTool } from '@/content/tools';
import { haptic } from '@/lib/haptics';
import { formatTime, totalLength, type Project } from '@/lib/projects';

/** Height the system tab bar covers above the home indicator (UITabBar is 49 pt). */
const TAB_BAR = Platform.OS === 'ios' ? 49 : WebTabBarHeight;

/**
 * In-screen action sheet for one project (no RN Modal, so it stays inside the web preview frame).
 * Floats above the tab bar; tapping the dimmed backdrop closes it.
 */
export function ProjectSheet({
  project,
  onClose,
  onRename,
  onDuplicate,
  onDelete,
}: {
  project: Project;
  onClose: () => void;
  onRename: (title: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(project.title);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  const tool = getTool(project.tool);
  const margin = insets.bottom + TAB_BAR + 12;
  const trimmed = name.trim();

  const save = () => {
    if (!trimmed) return;
    if (trimmed !== project.title) onRename(trimmed);
    haptic.success();
    onClose();
  };

  const pressDelete = () => {
    if (confirmDelete) {
      onDelete();
      return;
    }
    setConfirmDelete(true);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setConfirmDelete(false), 3500);
  };

  return (
    <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(160)} style={styles.overlay}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Close"
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        // Sits on top of the keyboard instead of above the tab bar while renaming.
        keyboardVerticalOffset={12 - margin}
        style={styles.avoid}>
        <Animated.View
          entering={SlideInDown.springify().damping(22).stiffness(220)}
          accessibilityViewIsModal
          style={[styles.sheet, { marginBottom: margin }]}>
          <View style={styles.header}>
            <ProjectCover project={project} style={styles.thumb} />
            <View style={{ flex: 1 }}>
              <T style={styles.headerTitle} numberOfLines={1}>
                {project.title || 'Untitled'}
              </T>
              <T variant="small" style={styles.headerSub} numberOfLines={1}>
                {[tool?.title, formatTime(totalLength(project)), project.status === 'exported' ? 'Exported' : 'Draft']
                  .filter(Boolean)
                  .join(' · ')}
              </T>
            </View>
            <Tap onPress={onClose} accessibilityLabel="Close" hitSlop={8} style={styles.close}>
              <Icon glyph={G.close} size={14} color={Colors.ink70} />
            </Tap>
          </View>

          <View style={styles.group}>
            {renaming ? (
              <View style={styles.renameRow}>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  autoFocus
                  selectTextOnFocus
                  maxLength={60}
                  returnKeyType="done"
                  onSubmitEditing={save}
                  placeholder="Project name"
                  placeholderTextColor={Colors.ink45}
                  accessibilityLabel="Project name"
                  style={styles.input}
                />
                <Tap
                  onPress={save}
                  haptic={false}
                  disabled={!trimmed}
                  accessibilityState={{ disabled: !trimmed }}
                  style={[styles.save, !trimmed && { opacity: 0.4 }]}>
                  <Text style={styles.saveText}>Save</Text>
                </Tap>
              </View>
            ) : (
              <Row glyph={G.edit} label="Rename" onPress={() => setRenaming(true)} />
            )}
            <View style={styles.sep} />
            <Row
              glyph={G.duplicate}
              label="Duplicate"
              onPress={onDuplicate}
            />
            <View style={styles.sep} />
            <Row
              glyph={G.trash}
              label={confirmDelete ? 'Tap again to delete' : 'Delete'}
              danger
              armed={confirmDelete}
              onPress={pressDelete}
            />
          </View>

          <Tap onPress={onClose} haptic={false} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Tap>
        </Animated.View>
      </KeyboardAvoidingView>
    </Animated.View>
  );
}

function Row({
  glyph,
  label,
  onPress,
  danger,
  armed,
}: {
  glyph: Glyph;
  label: string;
  onPress: () => void;
  danger?: boolean;
  armed?: boolean;
}) {
  const color = danger ? Colors.bad : Colors.ink;
  return (
    <Tap onPress={onPress} haptic={danger ? 'select' : 'light'} style={[styles.row, armed && styles.rowArmed]}>
      <Icon glyph={glyph} size={20} color={armed ? '#fff' : color} />
      <Text style={[styles.rowLabel, { color: armed ? '#fff' : color }]}>{label}</Text>
    </Tap>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50 },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,15,17,0.38)' },
  avoid: { flex: 1, justifyContent: 'flex-end', pointerEvents: 'box-none' },
  sheet: {
    marginHorizontal: 10,
    padding: 12,
    gap: 10,
    borderRadius: 26,
    backgroundColor: Colors.bg,
    boxShadow: '0 12px 40px rgba(0,0,0,0.25)',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 4, paddingTop: 2 },
  thumb: { width: 36, height: 64, borderRadius: 8 },
  headerTitle: { fontFamily: Fonts.semibold, fontSize: 17, lineHeight: 22, color: Colors.ink },
  headerSub: { color: Colors.ink45, marginTop: 1 },
  close: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(118,118,128,0.14)',
  },
  group: { backgroundColor: Colors.card, borderRadius: 16, overflow: 'hidden' },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.line, marginLeft: 50 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 52, paddingHorizontal: 16 },
  rowArmed: { backgroundColor: Colors.bad },
  rowLabel: { fontFamily: Fonts.medium, fontSize: 17 },
  renameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 52, paddingLeft: 16, paddingRight: 8 },
  input: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 17,
    color: Colors.ink,
    paddingVertical: 10,
  },
  save: {
    minHeight: 36,
    paddingHorizontal: 16,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.blueDeep,
  },
  saveText: { fontFamily: Fonts.semibold, fontSize: 15, color: '#fff' },
  cancel: {
    minHeight: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
  },
  cancelText: { fontFamily: Fonts.semibold, fontSize: 17, color: Colors.blueDeep },
});
