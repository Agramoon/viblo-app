import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Photo as SoftPhoto } from '@/components/photo';
import { Radius } from '@/constants/theme';
import type { PhotoKey } from '@/content/media';

/** A full-size bundled photo in a rounded tile. Loads softly: see `Photo` in photo.tsx. */
export function Photo({ name, style }: { name: PhotoKey; style?: StyleProp<ViewStyle> }) {
  return <SoftPhoto name={name} style={[styles.photo, style]} />;
}

const styles = StyleSheet.create({
  photo: { borderRadius: Radius.tile },
});
