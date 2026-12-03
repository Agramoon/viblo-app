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
  | 'video-ranking-insights'
  | 'photo-to-video'
  | 'video-to-video'
  | 'ugc-factory'
  | 'cinema-studio'
  | 'ai-canvas'
  | 'relight'
  | 'faceless-video'
  | 'upscale'
  | 'dubbing';

export type ToolInput =
  | {
      kind: 'clips';
      min: number;
      max: number;
      media: 'videos' | 'images' | 'any';
      scriptOptional?: boolean;
      /** A text field under the picked clips, e.g. "Describe the new look". */
      prompt?: { label: string; placeholder: string; optional?: boolean };
    }
  | { kind: 'script'; clipsOptional: boolean; /** UGC Factory: pick a digital actor first. */ actor?: boolean }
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
  /** Generates new footage, so the AI model can be picked. */
  models?: boolean;
  /** One-tap choices on the input screen (camera move, lighting, language…). The first is the default. */
  options?: ToolOption[];
};

export type ToolOption = { key: string; label: string; choices: string[] };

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
    models: true,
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
  {
    slug: 'photo-to-video',
    title: 'Photo to Video',
    short: 'Photo to video',
    blurb: 'Bring a still photo to life',
    glyph: G.photoVideo,
    input: { kind: 'clips', min: 1, max: 1, media: 'images', prompt: { label: 'Motion', placeholder: 'Describe the motion, e.g. waves rolling in, slow push-in…', optional: true } },
    ask: 'Pick a photo. Viblo animates it into a short clip.',
    stages: ['Reading your photo', 'Planning the motion', 'Animating frames', 'Smoothing the loop'],
    models: true,
  },
  {
    slug: 'video-to-video',
    title: 'Video to Video',
    short: 'Video to video',
    blurb: 'Restyle a video with a prompt',
    glyph: G.videoVideo,
    input: { kind: 'clips', min: 1, max: 1, media: 'videos', prompt: { label: 'New look', placeholder: 'Describe the new look, e.g. anime, film noir, claymation…' } },
    ask: 'Pick a video and describe how it should look. The motion stays, the style changes.',
    stages: ['Tracking the motion', 'Applying the new look', 'Rendering frames'],
    models: true,
  },
  {
    slug: 'ugc-factory',
    title: 'UGC Factory',
    short: 'UGC actors',
    blurb: 'A digital actor presents your script',
    glyph: G.ugc,
    input: { kind: 'script', clipsOptional: false, actor: true },
    ask: 'Pick an actor, then write what they say. Great for ads and product videos.',
    stages: ['Casting your actor', 'Reading the script', 'Recording the performance', 'Adding captions'],
    openPanel: 'voice',
  },
  {
    slug: 'cinema-studio',
    title: 'Cinema Studio',
    short: 'Cinema',
    blurb: 'Direct the camera, lens and light',
    glyph: G.cinema,
    input: { kind: 'prompt' },
    ask: 'Describe the shot, then set the camera like a director.',
    stages: ['Blocking the shot', 'Setting the camera', 'Lighting the scene', 'Rendering'],
    models: true,
    options: [
      { key: 'camera', label: 'Camera move', choices: ['Dolly in', 'Orbit', 'Crane up', 'Handheld', 'Static'] },
      { key: 'lens', label: 'Lens', choices: ['35mm', 'Wide 18mm', 'Portrait 85mm'] },
      { key: 'light', label: 'Lighting', choices: ['Golden hour', 'Neon night', 'Overcast', 'Studio'] },
    ],
  },
  {
    slug: 'ai-canvas',
    title: 'AI Canvas',
    short: 'AI canvas',
    blurb: 'Edit a picture by typing',
    glyph: G.canvas,
    input: { kind: 'clips', min: 1, max: 1, media: 'images', prompt: { label: 'Change', placeholder: 'What should change? e.g. make it sunset, add snow…' } },
    ask: 'Pick a photo and say what to change. Viblo makes four versions to compare.',
    stages: ['Reading your photo', 'Applying the change', 'Making four versions'],
  },
  {
    slug: 'relight',
    title: 'Relight',
    short: 'Relight',
    blurb: 'Change the lighting after the shoot',
    glyph: G.relight,
    input: { kind: 'clips', min: 1, max: 1, media: 'any' },
    ask: 'Pick a photo or video, then choose the light you want.',
    stages: ['Mapping the scene', 'Moving the light', 'Matching shadows'],
    options: [{ key: 'light', label: 'Lighting', choices: ['Golden hour', 'Blue hour', 'Neon', 'Softbox', 'Candlelight'] }],
  },
  {
    slug: 'faceless-video',
    title: 'Faceless Video',
    short: 'Faceless',
    blurb: 'Videos without being on camera',
    glyph: G.faceless,
    input: { kind: 'prompt' },
    ask: 'Give a topic. Viblo writes it, finds visuals and adds a voice. No camera needed.',
    stages: ['Researching the topic', 'Writing the script', 'Finding visuals', 'Adding voice and captions'],
    models: true,
    options: [{ key: 'style', label: 'Style', choices: ['Story', 'Facts', 'Motivation', 'Explainer'] }],
  },
  {
    slug: 'upscale',
    title: 'Upscale to 4K',
    short: 'Upscale 4K',
    blurb: 'Sharper, cleaner, up to 4K',
    glyph: G.upscale,
    input: { kind: 'clips', min: 1, max: 1, media: 'any' },
    ask: 'Pick a photo or video to sharpen.',
    stages: ['Analysing detail', 'Rebuilding edges', 'Upscaling'],
    options: [{ key: 'target', label: 'Target', choices: ['4K', '1080p'] }],
  },
  {
    slug: 'dubbing',
    title: 'Voiceover & Dubbing',
    short: 'Dubbing',
    blurb: 'Your video in another language',
    glyph: G.dub,
    input: { kind: 'clips', min: 1, max: 1, media: 'videos' },
    ask: 'Pick a video with speech, then choose the language.',
    stages: ['Listening', 'Translating', 'Recording the new voice', 'Timing captions'],
    openPanel: 'voice',
    options: [{ key: 'language', label: 'Language', choices: ['Spanish', 'French', 'German', 'Portuguese', 'Italian'] }],
  },
];

export const toolGroups: { title: string; slugs: ToolSlug[] }[] = [
  { title: 'Create with AI', slugs: ['photo-to-video', 'video-to-video', 'ugc-factory', 'cinema-studio', 'faceless-video', 'ai-image-generator', 'ai-canvas', 'video-commentary'] },
  { title: 'Edit and enhance', slugs: ['auto-clipping', 'video-ranking', 'auto-highlights', 'split-screen', 'project-editor', 'relight', 'upscale'] },
  { title: 'Voice and text', slugs: ['ai-voiceover-generator', 'ai-voice-narration', 'dubbing', 'video-transcriber', 'video-ranking-insights'] },
];

export function getTool(slug: string): Tool | undefined {
  return tools.find((t) => t.slug === slug);
}
