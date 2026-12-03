import * as Speech from 'expo-speech';

/**
 * Voices are the phone's own text-to-speech (works offline, no server). Each preset
 * gives a different feel with pitch and speed.
 */
export type Voice = { id: string; name: string; tone: string; pitch: number; rate: number };

export const voices: Voice[] = [
  { id: 'ava', name: 'Ava', tone: 'Warm · friendly', pitch: 1.05, rate: 1.0 },
  { id: 'max', name: 'Max', tone: 'Deep · calm', pitch: 0.8, rate: 0.95 },
  { id: 'zoe', name: 'Zoe', tone: 'Bright · upbeat', pitch: 1.25, rate: 1.08 },
  { id: 'leo', name: 'Leo', tone: 'Clear · steady', pitch: 0.95, rate: 1.0 },
  { id: 'mia', name: 'Mia', tone: 'Soft · story', pitch: 1.1, rate: 0.9 },
  { id: 'kai', name: 'Kai', tone: 'Fast · energetic', pitch: 1.0, rate: 1.2 },
];

export const getVoice = (id: string | null) => voices.find((v) => v.id === id);

export function speak(text: string, voiceId: string | null, onDone?: () => void, language = 'en-US') {
  const v = getVoice(voiceId) ?? voices[0];
  Speech.stop();
  Speech.speak(text, { pitch: v.pitch, rate: v.rate, language, onDone, onStopped: onDone, onError: onDone });
}

export function stopSpeaking() {
  Speech.stop();
}

/** Background tracks: names and moods only — the editor shows them, nothing is downloaded. */
export const tracks = [
  { id: 'drive', name: 'Night Drive', mood: 'Lo-fi · 90 bpm' },
  { id: 'rise', name: 'Rise Up', mood: 'Upbeat · 120 bpm' },
  { id: 'calm', name: 'Still Water', mood: 'Ambient · 70 bpm' },
  { id: 'pulse', name: 'Pulse', mood: 'Electronic · 128 bpm' },
  { id: 'story', name: 'Paper Trail', mood: 'Acoustic · 100 bpm' },
];
