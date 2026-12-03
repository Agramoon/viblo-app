import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

import type { Clip } from '@/lib/projects';
import { uid } from '@/lib/projects';

/** How long a photo stays on screen by default, in seconds. */
export const IMAGE_SECONDS = 3;

/**
 * The picker reports video length in milliseconds on iOS and Android, but in seconds on web
 * (it reads HTMLVideoElement.duration). Unknown length: assume 10 s.
 */
function videoSeconds(duration: number | null | undefined) {
  if (!duration) return 10;
  return Platform.OS === 'web' ? duration : duration / 1000;
}

/**
 * Opens the system photo picker. Must be called straight from a tap (web requires it).
 * Returns [] if the user cancels.
 */
export async function pickClips({ media, limit }: { media: 'videos' | 'images' | 'any'; limit: number }): Promise<Clip[]> {
  // iOS asks for library access after a video is picked unless we ask first (see expo-image-picker docs).
  if (Platform.OS === 'ios' && media !== 'any') {
    await ImagePicker.requestMediaLibraryPermissionsAsync().catch(() => null);
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: media === 'videos' ? ['videos'] : media === 'images' ? ['images'] : ['images', 'videos'],
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
    orderedSelection: true,
    quality: 0.9,
  });
  if (result.canceled || !result.assets) return [];
  return result.assets.slice(0, limit).map((a) => {
    const isVideo = a.type === 'video' || a.type === 'pairedVideo' || (a.mimeType?.startsWith('video') ?? false);
    return {
      id: uid(),
      kind: isVideo ? 'video' : 'image',
      uri: a.uri,
      duration: isVideo ? Math.max(1, videoSeconds(a.duration)) : IMAGE_SECONDS,
      width: a.width || 1080,
      height: a.height || 1920,
      name: a.fileName ?? undefined,
    } satisfies Clip;
  });
}
