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

/**
 * The questions are the site's, minus those about plans, limits and cancelling.
 * The site's answers could not be read from the page, so these answers are drafts
 * written from facts stated elsewhere on it. Replace them with the official wording.
 */
export const faqs = [
  // Word for word from the FAQ on viblo.ai, in the site's order. Left out (no prices or plans in the
  // app): the video-limit question and both subscription-cancel questions, and the "Pro Plan" line
  // of the support answer.
  { q: 'Do I need video editing experience?', a: 'No. This platform is designed for anyone, from beginners to professionals. AI automates everything, so you can create high-quality content without prior editing skills.' },
  { q: 'How long does it take to create a video?', a: 'Most users generate fully-edited, ready-to-post videos in minutes—from idea to final cut.' },
  { q: 'Can I create videos without being on camera?', a: 'Yes. Viblo generates voiceovers, visuals, and captions with AI — so you can create professional videos without recording yourself.' },
  { q: 'Which platforms does this work for?', a: 'This tool is optimized for TikTok, Instagram Reels, YouTube Shorts, and Facebook, ensuring your videos perform well across all major platforms.' },
  { q: 'Is this tool easy to use, even if I have no video editing experience?', a: 'Yes, the platform is designed for anyone, whether you’re a complete beginner or an experienced content creator. The AI automates the entire process, from generating ideas and scripts to editing and formatting, so you can create professional-quality videos without any prior technical skills.' },
  { q: 'How long does it take to create a video?', a: 'Most users generate fully edited, ready-to-post videos in just a few minutes. The AI handles the entire workflow, allowing you to produce content faster than ever before. Instead of spending hours on editing, scripting, and voiceovers, you can have a high-quality video done in minutes.' },
  { q: 'What makes this different from other video editing tools?', a: 'Traditional video editing software requires manual effort, technical skills, and time-consuming work. This AI-powered platform eliminates the need for manual editing by automating the process, from script generation to voiceovers, auto-editing, and thumbnail creation. Instead of working with complex tools, you simply enter an idea, and the AI takes care of the rest.' },
  { q: 'Can I create videos without showing my face?', a: 'Yes. Viblo supports script-based, voiceover-driven, and AI-generated video formats — ideal for educational content, explainer videos, product reviews, and anyone who prefers to create without recording themselves.' },
  { q: 'How does AI Voiceover work?', a: 'AI Voiceover allows you to generate natural, human-like voiceovers instantly using a library of AI-generated voices — no recording equipment or microphone needed.' },
  { q: 'Does this tool work for TikTok, Instagram Reels, and YouTube Shorts?', a: 'Yes, the AI automatically formats and optimizes your videos for TikTok, Instagram Reels, YouTube Shorts, and Facebook, ensuring that your content is structured to perform well across all major short-form platforms.' },
  { q: 'Do I own the videos I create?', a: 'Yes, every video you create using the platform is entirely yours. You have full ownership and rights to use, distribute, and your content however you choose.' },
  { q: 'Can AI generate scripts for my videos, or do I have to write my own?', a: 'The platform includes an AI Ideation Generator and Script Enhancer, allowing you to either generate full video scripts based on trending topics and audience engagement or refine your existing ideas with AI-powered writing assistance.' },
  { q: 'Is there customer support if I need help?', a: 'Yes, all users have access to help resources, guides, and FAQs.' },
];

export const links = {
  legal: [
    { label: 'Privacy Policy', path: '/privacy' },
    { label: 'Terms of Use', path: '/terms-of-service' },
  ],
};
