import type { ToolSlug } from '@/content/tools';

/** One-line ideas for the prompt box. Topics match the bundled sample photos. */
export const videoPrompts = [
  'A sunrise surf session, told like a nature documentary',
  '3 skate tricks every beginner should learn',
  'Why a mountain morning beats any alarm clock',
];

/** The same ideas with short labels, for chips inside the idea box (the full idea is what gets filled in). */
export const videoIdeas: { label: string; prompt: string }[] = [
  { label: 'Surf at sunrise', prompt: videoPrompts[0] },
  { label: 'Skate tricks', prompt: videoPrompts[1] },
  { label: 'Mountain morning', prompt: videoPrompts[2] },
];

const imagePrompts = [
  'Golden hour over a calm mountain lake',
  'Surfers at dawn with a soft film look',
  'A cozy podcast studio with warm lights',
];

const shotPrompts = [
  'A surfer carving a wave at sunrise, spray in the air',
  'A skateboarder landing a kickflip on an empty street',
  'Fog rolling over pine forest mountains at dawn',
];

const topicPrompts = ['Why the ocean is salty', 'How skateboarding became an Olympic sport', 'The habit that changed my mornings'];

export function examplesFor(slug: ToolSlug): string[] {
  if (slug === 'ai-image-generator') return imagePrompts;
  if (slug === 'cinema-studio') return shotPrompts;
  if (slug === 'faceless-video') return topicPrompts;
  return videoPrompts;
}

export const sampleScript =
  'Most surfers wait hours for one good wave. Today it took three minutes. ' +
  'The trick is reading the water before it breaks. Paddle early, stand late, and trust your feet. ' +
  'This is the ride that made the whole trip worth it.';
