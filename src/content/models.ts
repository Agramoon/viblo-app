/**
 * The AI video models viblo.ai offers, shown by name so people can pick one. In this UI-only
 * build the choice is saved with the project; nothing is sent anywhere.
 */
export type VideoModel = { id: string; name: string; note: string; isNew?: boolean };

export const videoModels: VideoModel[] = [
  { id: 'seedance-2.5', name: 'Seedance 2.5', note: 'Best all-rounder, realistic motion', isNew: true },
  { id: 'kling-4.0', name: 'Kling 4.0', note: 'Cinematic shots and camera moves' },
  { id: 'wan-3.0', name: 'Wan 3.0', note: 'Fast drafts, great for testing ideas' },
  { id: 'minimax-h3', name: 'MiniMax H3', note: 'People, faces and expressions' },
  { id: 'grok-imagine-1.5', name: 'Grok Imagine 1.5', note: 'Bold, stylised looks' },
];

export const DEFAULT_MODEL = videoModels[0].id;
export const getModel = (id?: string | null) => videoModels.find((m) => m.id === id) ?? videoModels[0];

/** UGC Factory's digital actors. Drawn as initials on a colour, not photos of real people. */
export type Actor = { id: string; name: string; style: string; colors: readonly [string, string] };

export const actors: Actor[] = [
  { id: 'maya', name: 'Maya', style: 'Lifestyle', colors: ['#F59E8B', '#C2417A'] },
  { id: 'jonah', name: 'Jonah', style: 'Tech review', colors: ['#6EA8FF', '#3046D8'] },
  { id: 'sofia', name: 'Sofia', style: 'Beauty', colors: ['#F7B4D2', '#B14FBF'] },
  { id: 'dev', name: 'Dev', style: 'Fitness', colors: ['#7BE3B0', '#1E8C6B'] },
  { id: 'lena', name: 'Lena', style: 'Food', colors: ['#FFD27A', '#E0752D'] },
  { id: 'omar', name: 'Omar', style: 'Business', colors: ['#A8B4FF', '#4A3FC4'] },
];
