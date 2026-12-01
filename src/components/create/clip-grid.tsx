import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ClipThumb } from '@/components/clip-thumb';
import { G, Icon, type Glyph } from '@/components/icon';
import { Tap } from '@/components/ui';
import { Colors, Fonts, Radius } from '@/constants/theme';
import type { Clip } from '@/lib/projects';

const COLS = 3;
const GAP = 10;

/**
 * Picked clips as 9:16 tiles with order badges and a remove button. With `ranked`, badges
 * read #1, #2… and each tile gets left/right buttons to change its place.
 * `onAdd` must open the picker directly (web needs the tap's user gesture).
 */
export function ClipGrid({
  clips,
  canAdd,
  ranked,
  addLabel,
  onAdd,
  onRemove,
  onMove,
}: {
  clips: Clip[];
  canAdd: boolean;
  ranked?: boolean;
  addLabel: string;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onMove: (index: number, by: -1 | 1) => void;
}) {
  const [width, setWidth] = useState(0);
  const tile = width ? Math.floor((width - GAP * (COLS - 1)) / COLS) : 0;
  const tileHeight = (tile * 16) / 9;

  return (
    <View
      style={styles.grid}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (Math.abs(w - width) > 0.5) setWidth(w);
      }}>
      {tile > 0
        ? clips.map((clip, i) => (
            <View key={clip.id} style={{ width: tile }}>
              <View style={[styles.tile, { width: tile, height: tileHeight }]}>
                <ClipThumb clip={clip} style={StyleSheet.absoluteFill} />
                <View style={[styles.order, ranked && styles.rank]}>
                  <Text style={styles.orderText}>{ranked ? `#${i + 1}` : i + 1}</Text>
                </View>
                <Tap
                  onPress={() => onRemove(clip.id)}
                  hitSlop={10}
                  accessibilityLabel={`Remove clip ${i + 1}`}
                  style={styles.remove}>
                  <Icon glyph={G.close} size={12} color="#fff" />
                </Tap>
              </View>
              {ranked ? (
                <View style={styles.moveRow}>
                  <MoveButton glyph={G.left} label={`Move clip ${i + 1} up the ranking`} disabled={i === 0} onPress={() => onMove(i, -1)} />
                  <MoveButton
                    glyph={G.right}
                    label={`Move clip ${i + 1} down the ranking`}
                    disabled={i === clips.length - 1}
                    onPress={() => onMove(i, 1)}
                  />
                </View>
              ) : null}
            </View>
          ))
        : null}
      {tile > 0 && canAdd ? (
        <Tap onPress={onAdd} accessibilityLabel={addLabel} style={[styles.add, { width: tile, height: tileHeight }]}>
          <View style={styles.addIcon}>
            <Icon glyph={G.plus} size={18} color={Colors.blueDeep} />
          </View>
          <Text style={styles.addText}>Add more</Text>
        </Tap>
      ) : null}
    </View>
  );
}

function MoveButton({ glyph, label, disabled, onPress }: { glyph: Glyph; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Tap
      onPress={onPress}
      disabled={disabled}
      haptic="select"
      hitSlop={4}
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={[styles.move, disabled && styles.moveOff]}>
      <Icon glyph={glyph} size={15} color={disabled ? Colors.ink45 : Colors.blueDeep} />
    </Tap>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  tile: { borderRadius: Radius.tile, overflow: 'hidden', backgroundColor: Colors.line },
  order: {
    position: 'absolute',
    top: 6,
    left: 6,
    minWidth: 24,
    height: 24,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(15,15,17,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rank: { backgroundColor: Colors.blueDeep },
  orderText: { fontFamily: Fonts.bold, fontSize: 12, color: '#fff' },
  remove: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(15,15,17,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moveRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  move: {
    flex: 1,
    height: 34,
    marginHorizontal: 2,
    borderRadius: 10,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moveOff: { backgroundColor: 'rgba(255,255,255,0.5)' },
  add: {
    borderRadius: Radius.tile,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.dash,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.blueDeep },
});
