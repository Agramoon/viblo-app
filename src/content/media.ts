/**
 * Every bundled photo and video. None come from viblo.ai or any other website's own imagery;
 * all are CC0 / public domain (or made from them). Sources and licences: MEDIA_CREDITS.md.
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
  onboardFilm: require('@/assets/media/onboarding/onboard-film.jpg'),
  onboardEdit: require('@/assets/media/onboarding/onboard-edit.jpg'),
  onboardVoice: require('@/assets/media/onboarding/onboard-voice.jpg'),
  onboardReach: require('@/assets/media/onboarding/onboard-reach.jpg'),
  montage: require('@/assets/media/montage.mp4'),
} as const;

export type PhotoKey = Exclude<keyof typeof Media, 'montage'>;
