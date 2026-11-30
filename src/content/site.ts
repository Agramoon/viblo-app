import type { PhotoKey } from './media';

/*
 * App rules: no log in, no sign up, no prices. Nothing below may mention plans, prices,
 * discounts, subscriptions, accounts or signing up.
 */

export const onboardingPages: { kicker: string; title: string; body: string; photo: PhotoKey }[] = [
  {
    kicker: 'Welcome to Viblo',
    title: 'Short-form video, made with AI',
    body: 'Auto-clip videos, generate voiceovers and captions, edit on a timeline and export ready-to-post.',
    photo: 'onboardFilm',
  },
  {
    kicker: 'Upload your footage',
    title: 'You bring ideas. AI does the heavy work',
    body: 'Drop in footage, a script or a prompt. Viblo finds the highlights and cuts them for you.',
    photo: 'onboardEdit',
  },
  {
    kicker: 'Voice & captions',
    title: 'Narration and captions in seconds',
    body: '35+ AI voices read your script while captions are timed for you — no microphone needed.',
    photo: 'onboardVoice',
  },
  {
    kicker: 'Post everywhere',
    title: 'Post more. Reach more',
    body: 'Ready for YouTube Shorts, Instagram Reels and TikTok. Consistency becomes easy.',
    photo: 'onboardReach',
  },
];

export const platforms = ['YouTube Shorts', 'Instagram Reels', 'TikTok'];

export const benefits = [
  { title: 'CREATE 4× FASTER', body: 'Go from idea to finished video in minutes instead of hours.' },
  { title: 'SAVE 10+ HOURS WEEKLY', body: 'Editing, captioning and pacing no longer slow you down.' },
  { title: 'CONSISTENCY BECOMES EASY', body: 'Publish more content → get more reach → grow faster.' },
  { title: 'WORKS WITH OR WITHOUT A CAMERA', body: 'Create with footage, scripts, prompts — or all three.' },
] as const;

export const steps: { title: string; body: string; photo: PhotoKey; caption: string }[] = [
  {
    title: 'Upload Your Footage',
    body: "Upload your footage and let Viblo's AI handle the rest.",
    photo: 'skateIndoor',
    caption: 'Upload your video',
  },
  {
    title: 'Generate Voice & Captions With AI',
    body: 'Viblo creates narration, captions, pacing and structure automatically.',
    photo: 'studioMic',
    caption: 'Generating voice',
  },
  {
    title: 'Edit And Export In Minutes',
    body: 'Auto-cut highlights, adjust timing, polish visuals and publish instantly.',
    photo: 'surfWave',
    caption: 'Ready to post',
  },
];

export type Feature = {
  slug: string;
  title: string;
  body: string;
  photo: PhotoKey;
  /** How the card illustrates the feature. */
  art: 'phone' | 'strip' | 'timeline' | 'split' | 'wave';
  points: string[];
};

export const featureGroups: { title: string; features: Feature[] }[] = [
  {
    title: 'Content creation tools (AI-powered)',
    features: [
      {
        slug: 'video-ranking',
        title: 'Video Ranking',
        body: 'Combine videos and rank them — perfect for top lists and comparison content.',
        photo: 'skateStreet',
        art: 'phone',
        points: ['Stack several clips into one ranked video', 'Numbered labels added for you', 'Built for top lists and comparisons'],
      },
      {
        slug: 'video-commentary',
        title: 'Video Commentary',
        body: 'Convert scripts into scenes.',
        photo: 'studioMic',
        art: 'phone',
        points: ['Paste a script, get a scene per beat', 'Narration and captions stay in sync', 'Adjust any scene before export'],
      },
      {
        slug: 'ai-video-generator',
        title: 'AI Video Generator',
        body: 'Generate visual footage from prompts.',
        photo: 'surfTube',
        art: 'strip',
        points: ['Describe the shot in plain words', 'Fast, Pro and Cinematic modes', 'Drop results straight onto the timeline'],
      },
      {
        slug: 'ai-image-generator',
        title: 'AI Image Generator',
        body: 'Create thumbnails and assets fast.',
        photo: 'greenPeaks',
        art: 'strip',
        points: ['Thumbnails and b-roll stills from a prompt', 'Several variations per request', 'Sized for vertical video'],
      },
    ],
  },
  {
    title: 'Editing speed + workflow automation',
    features: [
      {
        slug: 'auto-clipping',
        title: 'Auto Clipping',
        body: 'Detect highlights automatically.',
        photo: 'surfWave',
        art: 'timeline',
        points: ['Long video in, short clips out', 'Cuts land on natural pauses', 'Pick the clips worth posting'],
      },
      {
        slug: 'split-screen',
        title: 'Split Screen Layouts',
        body: 'Boost retention with multi-visual framing.',
        photo: 'skateIndoor',
        art: 'split',
        points: ['Two sources stacked in one vertical frame', 'Commentary on top, footage below', 'Layouts ready for Shorts, Reels and TikTok'],
      },
      {
        slug: 'project-editor',
        title: 'Project Editor',
        body: 'Trim, reorder and refine with timeline precision.',
        photo: 'duskWater',
        art: 'timeline',
        points: ['Trim and reorder on a timeline', 'Fine-tune caption timing', 'Export ready-to-post'],
      },
      {
        slug: 'auto-highlights',
        title: 'Auto Highlights',
        body: 'AI scans your footage and surfaces the most engaging moments automatically.',
        photo: 'snowRange',
        art: 'phone',
        points: ['Finds the strongest moments for you', 'Works on long recordings and streams', 'Review before anything is published'],
      },
    ],
  },
  {
    title: 'AI voice + text intelligence',
    features: [
      {
        slug: 'ai-voiceover-generator',
        title: 'AI Voiceover Generator',
        body: 'Narrate without recording.',
        photo: 'micKit',
        art: 'wave',
        points: ['35+ AI voices', 'No microphone needed', 'Regenerate a single line at any time'],
      },
      {
        slug: 'ai-voice-narration',
        title: 'AI Voice Narration',
        body: 'Generate voiceovers instantly.',
        photo: 'studioMic',
        art: 'wave',
        points: ['Script to narration in seconds', 'Pacing matched to your cuts', 'Captions generated alongside'],
      },
      {
        slug: 'video-transcriber',
        title: 'Video Transcriber',
        body: 'Convert videos into scripts & captions.',
        photo: 'lakeSunset',
        art: 'phone',
        points: ['Speech turned into editable text', 'Reuse the transcript as a script', 'Auto captions and subtitles'],
      },
      {
        slug: 'video-ranking-insights',
        title: 'Video Ranking Insights',
        body: 'See what performs and replicate it.',
        photo: 'greenPeaks',
        art: 'strip',
        points: ['Compare how your videos perform', 'Spot the formats that work', 'Repeat what gets reach'],
      },
    ],
  },
];

export const allFeatures = featureGroups.flatMap((g) => g.features);

export const before = [
  'Editing is slow',
  'Subtitles take forever',
  'Ideas pile up unused',
  'Posting is inconsistent',
  'Growth is unpredictable',
];

export const after = [
  'Videos assembled in minutes',
  'Captions & voice generated instantly',
  'More content → more reach → more consistency',
  'Consistency becomes effortless',
  'Creativity scales into output',
];

export const stats = [
  { value: '100K+', label: 'Videos Generated' },
  { value: '12K+', label: 'Active Creators' },
  { value: '340%', label: 'Faster Content Production' },
];

/** The site's testimonials. One that mentions a subscription is left out. */
export const testimonials = [
  { name: 'Tasha', text: 'I made my first real post in months because of Viblo. Not because I was motivated — just because it finally felt doable.' },
  { name: 'Mick', text: 'I used to spend hours editing one video. Now I can finish 4 in under 90 minutes. I finally have time to think about growing the brand instead of constantly scrambling to catch up.' },
  { name: 'Jen', text: 'Posted my first video and it hit 18k views in 2 days. I know that’s not viral, but it’s 18,000 more views than I had before. That gave me the confidence to keep going.' },
  { name: 'Brandon', text: 'Viblo helped me stop quitting on myself. I’d start content, stop, overthink… now I just open it, drop in my script, and post. It removed the friction that always made me give up.' },
  { name: 'Leo', text: "I'm managing content across 3 different channels now. Didn't plan to — just got so efficient that I couldn't stop." },
  { name: 'Sahil', text: "Viblo AI helped me create high-quality YouTube content consistently. The tool simplified my entire workflow and helped me grow my channel's reach significantly." },
  { name: 'Nia', text: 'Before Viblo, I’d open Premiere, sit there for 20 minutes, and close it. Now I open Viblo and actually create something. I forgot what that felt like.' },
  { name: 'Marina', text: 'I’m not trying to be a content creator full-time. I just wanted a simple way to build a little brand on the side. Viblo gave me a way to do that without turning it into a second job.' },
  { name: 'Kevin', text: 'Not gonna lie — I thought it was gonna be another overhyped AI tool. But it’s actually clean, simple, and fast. I used it on day one and was like, okay… this actually helps.' },
];

/**
 * The questions are the site's, minus those about plans, limits and cancelling.
 * The site's answers could not be read from the page, so these answers are drafts
 * written from facts stated elsewhere on it. Replace them with the official wording.
 */
export const faqs = [
  { q: 'Do I need video editing experience?', a: 'No. Upload footage or paste a script and the AI handles cutting, captions, voice and pacing. The timeline is there when you want finer control.' },
  { q: 'How long does it take to create a video?', a: 'Most short videos go from idea to export in a few minutes.' },
  { q: 'Can I create videos without being on camera?', a: 'Yes. Build videos from scripts, prompts, AI voiceovers and generated footage without showing your face.' },
  { q: 'Which platforms does this work for?', a: 'Exports are ready for YouTube Shorts, Instagram Reels and TikTok.' },
  { q: 'What makes this different from other video editing tools?', a: 'It is built only for short-form video: auto-clipping, AI voice, captions, split-screen layouts and a timeline in one place.' },
  { q: 'How does AI Voiceover work?', a: 'Type or paste your script, pick one of 35+ AI voices, and narration is generated and synced to your video.' },
  { q: 'Can AI generate scripts for my videos, or do I have to write my own?', a: 'Either. Start from your own script, or start from a prompt and edit what comes back.' },
  { q: 'Do I own the videos I create?', a: 'Draft answer — confirm with Viblo’s Terms of Use before release.' },
  { q: 'Is there customer support if I need help?', a: 'Yes. Reach the team from the Support page.' },
];

export const links = {
  info: [
    { label: 'Blog', path: '/blog/' },
    { label: 'Support', path: '/contact' },
    { label: 'About', path: '/about' },
  ],
  legal: [
    { label: 'Privacy Policy', path: '/privacy' },
    { label: 'Terms of Use', path: '/terms-of-service' },
  ],
};
