import { G, type Glyph } from '@/components/icon';

/**
 * The 12 tools from viblo.ai's feature suite, under the site's own names, as things the user can run.
 *
 * `input` decides what the new-project flow asks for:
 *  - clips:  pick photos/videos from the phone (min/max)
 *  - script: write or paste a script (clips optional)
 *  - prompt: describe the video in a sentence
 *  - none:   straight to an empty editor (pick clips there)
 */
export type ToolSlug =
  | 'video-ranking'
  | 'video-commentary'
  | 'ai-video-generator'
  | 'ai-image-generator'
  | 'auto-clipping'
  | 'split-screen'
  | 'project-editor'
  | 'auto-highlights'
  | 'ai-voiceover-generator'
  | 'ai-voice-narration'
  | 'video-transcriber'
  | 'video-ranking-insights';

export type ToolInput =
  | { kind: 'clips'; min: number; max: number; media: 'videos' | 'any'; scriptOptional?: boolean }
  | { kind: 'script'; clipsOptional: boolean }
  | { kind: 'prompt' }
  | { kind: 'none' };

export type Tool = {
  slug: ToolSlug;
  title: string;
  /** One or two words, for the tool grid on Create. */
  short: string;
  /** One line under the title in lists. */
  blurb: string;
  glyph: Glyph;
  input: ToolInput;
  /** What the input step tells the user to do. */
  ask: string;
  /** Steps shown while the (simulated) AI works. Empty = no processing step. */
  stages: string[];
  /** Editor panel to open first, if any. */
  openPanel?: 'captions' | 'voice' | 'layout' | 'insights';
};

export const tools: Tool[] = [
  {
    slug: 'video-ranking',
    title: 'Video Ranking',
    short: 'Ranking',
    blurb: 'Rank clips into a top-list video',
    glyph: G.ranking,
    input: { kind: 'clips', min: 2, max: 10, media: 'any' },
    ask: 'Pick 2–10 clips. #1 is your top pick and plays last; use the arrows to reorder.',
    stages: ['Reading your clips', 'Ordering the countdown', 'Adding rank badges', 'Timing captions'],
    openPanel: 'layout',
  },
  {
    slug: 'video-commentary',
    title: 'Video Commentary',
    short: 'Commentary',
    blurb: 'Turn a script into scenes',
    glyph: G.commentary,
    input: { kind: 'script', clipsOptional: true },
    ask: 'Write or paste your script. Each sentence becomes a scene.',
    stages: ['Splitting the script into scenes', 'Matching visuals', 'Recording the voice', 'Timing captions'],
  },
  {
    slug: 'ai-video-generator',
    title: 'AI Video Generator',
    short: 'AI video',
    blurb: 'Describe it, get a video',
    glyph: G.videoGen,
    input: { kind: 'prompt' },
    ask: 'Describe the video you want in a sentence or two.',
    stages: ['Understanding your idea', 'Writing the script', 'Building scenes', 'Adding voice and captions'],
  },
  {
    slug: 'ai-image-generator',
    title: 'AI Image Generator',
    short: 'AI images',
    blurb: 'Make visuals from a prompt',
    glyph: G.imageGen,
    input: { kind: 'prompt' },
    ask: 'Describe the images you want. They become a slideshow you can edit.',
    stages: ['Understanding your prompt', 'Generating images', 'Arranging the slideshow'],
  },
  {
    slug: 'auto-clipping',
    title: 'Auto Clipping',
    short: 'Auto clip',
    blurb: 'Cut a long video into short clips',
    glyph: G.clip,
    input: { kind: 'clips', min: 1, max: 1, media: 'videos' },
    ask: 'Pick one longer video. Viblo finds the best moments.',
    stages: ['Watching your video', 'Finding highlights', 'Cutting clips', 'Adding captions'],
  },
  {
    slug: 'split-screen',
    title: 'Split Screen Layouts',
    short: 'Split screen',
    blurb: 'Two clips, one frame',
    glyph: G.split,
    input: { kind: 'clips', min: 2, max: 2, media: 'any' },
    ask: 'Pick 2 clips: the first goes on top, the second below.',
    stages: ['Lining up both clips', 'Building the layout'],
    openPanel: 'layout',
  },
  {
    slug: 'project-editor',
    title: 'Project Editor',
    short: 'Editor',
    blurb: 'Edit freely on a timeline',
    glyph: G.editor,
    input: { kind: 'clips', min: 1, max: 20, media: 'any' },
    ask: 'Pick the clips to start with. You can add more later.',
    stages: [],
  },
  {
    slug: 'auto-highlights',
    title: 'Auto Highlights',
    short: 'Highlights',
    blurb: 'Best moments from many clips',
    glyph: G.highlights,
    input: { kind: 'clips', min: 1, max: 10, media: 'any' },
    ask: 'Pick the clips to search. Viblo keeps the best part of each.',
    stages: ['Watching your clips', 'Scoring each moment', 'Keeping the best parts'],
  },
  {
    slug: 'ai-voiceover-generator',
    title: 'AI Voiceover Generator',
    short: 'Voiceover',
    blurb: 'A natural voice reads your script',
    glyph: G.voice,
    input: { kind: 'script', clipsOptional: true },
    ask: 'Write the script to be read. Add clips if you have them.',
    stages: ['Reading the script', 'Generating the voice', 'Syncing to visuals'],
    openPanel: 'voice',
  },
  {
    slug: 'ai-voice-narration',
    title: 'AI Voice Narration',
    short: 'Narration',
    blurb: 'Narrate your own footage',
    glyph: G.narration,
    input: { kind: 'clips', min: 1, max: 10, media: 'any', scriptOptional: true },
    ask: 'Pick your footage. Next, write what the narrator says, or let Viblo write it.',
    stages: ['Watching your footage', 'Writing the narration', 'Generating the voice'],
    openPanel: 'voice',
  },
  {
    slug: 'video-transcriber',
    title: 'Video Transcriber',
    short: 'Transcribe',
    blurb: 'Speech to captions',
    glyph: G.transcribe,
    input: { kind: 'clips', min: 1, max: 1, media: 'videos' },
    ask: 'Pick a video with speech in it.',
    stages: ['Listening', 'Writing the transcript', 'Timing captions'],
    openPanel: 'captions',
  },
  {
    slug: 'video-ranking-insights',
    title: 'Video Ranking Insights',
    short: 'Insights',
    blurb: 'Score a video before you post',
    glyph: G.insights,
    input: { kind: 'clips', min: 1, max: 1, media: 'videos' },
    ask: 'Pick the video to score.',
    stages: ['Checking the hook', 'Measuring pacing', 'Scoring captions'],
    openPanel: 'insights',
  },
];

export const toolGroups: { title: string; slugs: ToolSlug[] }[] = [
  { title: 'Create with AI', slugs: ['ai-video-generator', 'video-commentary', 'video-ranking', 'ai-image-generator'] },
  { title: 'Edit faster', slugs: ['auto-clipping', 'auto-highlights', 'split-screen', 'project-editor'] },
  { title: 'Voice and text', slugs: ['ai-voiceover-generator', 'ai-voice-narration', 'video-transcriber', 'video-ranking-insights'] },
];

export function getTool(slug: string): Tool | undefined {
  return tools.find((t) => t.slug === slug);
}
