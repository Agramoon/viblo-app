import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Platform, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Colors } from '@/constants/theme';

import { ICON_PATHS, type IconName } from './icon-paths';

type SF = Extract<SymbolViewProps['name'], string>;

/** A glyph pair: SF Symbol on iOS, Material Symbol on Android and web. */
export type Glyph = { sf: SF; md: IconName };

/**
 * iOS draws the built-in SF Symbol. Android and web draw the Material Symbol from vector paths
 * that ship inside the app (src/components/icon-paths.ts), so there is no icon font to download
 * and an icon can never show up as an empty box.
 */
export function Icon({
  glyph,
  size = 22,
  color = Colors.ink,
  style,
}: {
  glyph: Glyph;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  if (Platform.OS === 'ios') {
    return <SymbolView name={glyph.sf} size={size} tintColor={color} style={[{ width: size, height: size }, style]} />;
  }
  return (
    <View style={[{ width: size, height: size }, style]} pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 960 960">
        <Path d={ICON_PATHS[glyph.md]} fill={color} />
      </Svg>
    </View>
  );
}

/** Every glyph the app uses, in one place so iOS and Android stay paired. */
export const G = {
  create: { sf: 'plus.circle', md: 'add_circle' },
  projects: { sf: 'film.stack', md: 'video_library' },
  settings: { sf: 'gearshape', md: 'settings' },
  sparkles: { sf: 'sparkles', md: 'auto_awesome' },
  ranking: { sf: 'list.number', md: 'format_list_numbered' },
  commentary: { sf: 'text.bubble', md: 'chat' },
  videoGen: { sf: 'wand.and.stars', md: 'movie_filter' },
  imageGen: { sf: 'photo.on.rectangle.angled', md: 'image' },
  clip: { sf: 'scissors', md: 'content_cut' },
  split: { sf: 'rectangle.split.1x2', md: 'splitscreen' },
  editor: { sf: 'slider.horizontal.below.rectangle', md: 'video_settings' },
  highlights: { sf: 'star.circle', md: 'stars' },
  voice: { sf: 'waveform', md: 'graphic_eq' },
  narration: { sf: 'mic', md: 'mic' },
  transcribe: { sf: 'captions.bubble', md: 'closed_caption' },
  insights: { sf: 'chart.bar.xaxis', md: 'insights' },
  photo: { sf: 'photo', md: 'image' },
  video: { sf: 'video', md: 'videocam' },
  play: { sf: 'play.fill', md: 'play_arrow' },
  pause: { sf: 'pause.fill', md: 'pause' },
  prev: { sf: 'backward.end.fill', md: 'skip_previous' },
  next: { sf: 'forward.end.fill', md: 'skip_next' },
  undo: { sf: 'arrow.uturn.backward', md: 'undo' },
  close: { sf: 'xmark', md: 'close' },
  back: { sf: 'chevron.left', md: 'chevron_left' },
  check: { sf: 'checkmark', md: 'check' },
  checkCircle: { sf: 'checkmark.circle.fill', md: 'check_circle' },
  trash: { sf: 'trash', md: 'delete' },
  duplicate: { sf: 'plus.square.on.square', md: 'content_copy' },
  splitAt: { sf: 'scissors', md: 'content_cut' },
  left: { sf: 'arrow.left', md: 'arrow_back' },
  right: { sf: 'arrow.right', md: 'arrow_forward' },
  minus: { sf: 'minus', md: 'remove' },
  plus: { sf: 'plus', md: 'add' },
  text: { sf: 'textformat', md: 'title' },
  music: { sf: 'music.note', md: 'music_note' },
  layout: { sf: 'rectangle.3.group', md: 'dashboard' },
  share: { sf: 'square.and.arrow.up', md: 'ios_share' },
  export: { sf: 'arrow.down.circle', md: 'download' },
  edit: { sf: 'pencil', md: 'edit' },
  more: { sf: 'ellipsis', md: 'more_horiz' },
  speaker: { sf: 'speaker.wave.2', md: 'volume_up' },
  info: { sf: 'info.circle', md: 'info' },
  help: { sf: 'questionmark.circle', md: 'help' },
  doc: { sf: 'doc.text', md: 'description' },
  replay: { sf: 'arrow.counterclockwise', md: 'replay' },
  lock: { sf: 'lock', md: 'lock' },
  photoVideo: { sf: 'photo.on.rectangle', md: 'motion_photos_on' },
  videoVideo: { sf: 'film', md: 'movie_edit' },
  ugc: { sf: 'person.crop.rectangle', md: 'recent_actors' },
  cinema: { sf: 'camera.aperture', md: 'theaters' },
  canvas: { sf: 'paintbrush.pointed', md: 'draw' },
  relight: { sf: 'sun.max', md: 'light_mode' },
  faceless: { sf: 'eye.slash', md: 'visibility_off' },
  upscale: { sf: 'arrow.up.left.and.arrow.down.right', md: 'high_quality' },
  dub: { sf: 'globe', md: 'translate' },
  chevronDown: { sf: 'chevron.down', md: 'expand_more' },
  model: { sf: 'cpu', md: 'memory' },
} as const satisfies Record<string, Glyph>;
