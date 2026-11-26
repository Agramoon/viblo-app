/**
 * Every bundled photo and video. None come from the website;
 * sources and licences are listed in MEDIA_CREDITS.md at the project root.
 */
export const Media = {
  surfWave: require('@/assets/media/surf-wave.jpg'),
  surfTube: require('@/assets/media/surf-tube.jpg'),
  skateStreet: require('@/assets/media/skate-street.jpg'),
  skateIndoor: require('@/assets/media/skate-indoor.jpg'),
  lakeSunset: require('@/assets/media/lake-sunset.jpg'),
  greenPeaks: require('@/assets/media/green-peaks.jpg'),
  duskWater: require('@/assets/media/dusk-water.jpg'),
  snowRange: require('@/assets/media/snow-range.jpg'),
  studioMic: require('@/assets/media/studio-mic.jpg'),
  micKit: require('@/assets/media/mic-kit.jpg'),
  montage: require('@/assets/media/montage.mp4'),
} as const;

export type PhotoKey = Exclude<keyof typeof Media, 'montage'>;
