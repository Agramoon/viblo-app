import { Image, type ImageProps } from 'expo-image';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Media, Thumbs, Tint, type PhotoKey } from '@/content/media';

/** Shown behind a picked file, whose colour isn't known until it has loaded. */
const NEUTRAL = '#DADEE8';
const SAMPLE = 'sample:';

/**
 * Every photo in the app goes through this, so they all arrive the same way: the tile first
 * shows the photo's own colour, lightened (see `Tint`), and the picture fades in over it.
 * No dark block, no pop.
 *
 * Give it `name` for a bundled photo, or `uri` for a clip (`sample:<PhotoKey>` or a picked
 * file). `thumb` uses the small file, which is the photo's 9:16 centre crop: right for the
 * 9:16 tiles, but a box of another shape gets a tighter crop than the full photo would give.
 */
export function Photo({
  name,
  uri,
  thumb,
  sharpen,
  fade = 200,
  backdrop = true,
  style,
  imageStyle,
  children,
}: {
  name?: PhotoKey;
  uri?: string;
  /** Small file, for tiles. Picked files have none and are shown as they are. */
  thumb?: boolean;
  /** Full size only, in a 9:16 box: show the small file at once and sharpen into the full one. */
  sharpen?: boolean;
  /** Fade-in, in ms. 0 shows the picture the moment it is ready. */
  fade?: number;
  /** false leaves the tile clear, for dark screens where a light tile would flash. */
  backdrop?: boolean;
  style?: StyleProp<ViewStyle>;
  imageStyle?: ImageProps['style'];
  children?: ReactNode;
}) {
  const key = name ?? (uri?.startsWith(SAMPLE) ? uri.slice(SAMPLE.length) : undefined);
  const bundled = key !== undefined && key in Tint ? (key as PhotoKey) : undefined;
  const small = bundled !== undefined && bundled in Thumbs ? (Thumbs[bundled as keyof typeof Thumbs] as number) : undefined;
  const source = bundled ? (thumb && small !== undefined ? small : (Media[bundled] as number)) : uri ? { uri } : null;

  return (
    <View style={[styles.tile, backdrop && { backgroundColor: bundled ? Tint[bundled] : NEUTRAL }, style]}>
      <Image
        source={source}
        placeholder={sharpen && !thumb ? small : undefined}
        placeholderContentFit="cover"
        contentFit="cover"
        transition={fade}
        style={[StyleSheet.absoluteFill, imageStyle]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { overflow: 'hidden' },
});
