import type { PhotoKey } from '@/content/media';
import { actors } from '@/content/models';
import { getLanguage, languages } from '@/content/languages';
import type { Tool } from '@/content/tools';
import { IMAGE_SECONDS } from '@/lib/picker';
import { sampleUri, segLength, totalLength, uid, type Clip, type Project, type ProjectDraft, type Segment } from '@/lib/projects';
import type { Settings } from '@/lib/settings';

/**
 * The "AI", simulated on the phone. There is no server: these functions turn what the
 * user gave (clips, a script, a prompt) into a ready-to-edit timeline with captions,
 * using simple, predictable rules. Swap them for real model calls later.
 */

export type GenerateInput = {
  clips: Clip[];
  script: string;
  prompt: string;
  /** Choices from the input screen, by option key (see Tool.options), plus `actor` for UGC Factory. */
  extras?: Record<string, string>;
  /** AI model id, for tools that generate footage. */
  model?: string;
};

/* ---------- Text ---------- */

export function sentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Reading time for a caption, in seconds. */
const readTime = (s: string) => clamp(words(s) * 0.42, 2, 6);

function topic(prompt: string) {
  const t = prompt.trim().replace(/[.!?]+$/, '');
  return t.length ? t : 'your idea';
}

/** A short script written from a one-line idea. */
export function writeScript(prompt: string): string {
  // The first line is the hook: kept short so the opening scene is under 3 seconds.
  return [
    'You need to see this.',
    `${topic(prompt)}.`,
    'Most people never notice the details.',
    'But once you do, you can’t unsee it.',
    'Watch what happens next.',
    'Follow for more like this.',
  ].join(' ');
}

/** Narration lines for footage when the user doesn't write any. */
function narrationFor(n: number): string[] {
  const lines = [
    'It started like any other day.',
    'Then everything picked up speed.',
    'This is the moment that made it.',
    'Small steps, big results.',
    'And that’s how it’s done.',
    'Stay until the end.',
  ];
  return Array.from({ length: n }, (_, i) => lines[i % lines.length]);
}

const transcriptLines = languages[0].transcript;

/** Faceless Video: a script per style, built around the topic. */
function facelessScript(topicText: string, style: string): string {
  const t = topic(topicText);
  switch (style) {
    case 'Facts':
      return [`3 facts about ${t.toLowerCase()} you didn’t know.`, 'Number one will surprise you.', 'Number two changes how you see it.', 'And number three? Most people get it wrong.', 'Follow for more facts.'].join(' ');
    case 'Motivation':
      return ['Nobody is coming to do it for you.', `${t}.`, 'Start before you feel ready.', 'Small steps, every single day.', 'Your future self is watching.'].join(' ');
    case 'Explainer':
      return [`${t}, explained in 30 seconds.`, 'Here’s the simple version.', 'First, the problem.', 'Then, the fix.', 'Now you know more than most.'].join(' ');
    default:
      return ['This is a story most people never hear.', `${t}.`, 'It started quietly.', 'Then everything changed.', 'And it’s still not over.'].join(' ');
  }
}

const hookLines = ['Wait for it…', 'Watch this', 'Didn’t expect that', 'The best part', 'One more time'];

/* ---------- Sample visuals (bundled, CC0 — see MEDIA_CREDITS.md) ---------- */

const keywordPhotos: [RegExp, PhotoKey[]][] = [
  [/surf|wave|ocean|sea|beach|water/i, ['surfWave', 'surfTube', 'duskWater']],
  [/skate|board|street|city|trick/i, ['skateStreet', 'skateIndoor']],
  [/mountain|hike|snow|peak|travel|nature|outdoor/i, ['greenPeaks', 'snowRange', 'lakeSunset']],
  [/podcast|voice|mic|music|studio|talk|record/i, ['studioMic', 'micKit']],
  [/sunset|lake|calm|relax|morning|evening/i, ['lakeSunset', 'duskWater']],
];
const allPhotos: PhotoKey[] = ['surfWave', 'skateStreet', 'greenPeaks', 'lakeSunset', 'studioMic', 'snowRange', 'surfTube', 'skateIndoor', 'duskWater', 'micKit'];

function samplesFor(text: string, n: number): Clip[] {
  const picked: PhotoKey[] = [];
  for (const [re, keys] of keywordPhotos) if (re.test(text)) picked.push(...keys);
  for (const k of allPhotos) if (!picked.includes(k)) picked.push(k);
  return Array.from({ length: n }, (_, i) => ({
    id: uid(),
    kind: 'image' as const,
    uri: sampleUri(picked[i % picked.length]),
    duration: IMAGE_SECONDS,
    width: 1080,
    height: 1920,
  }));
}

/* ---------- Segments ---------- */

function seg(clip: Clip, start: number, length: number, caption: string, rank?: number): Segment {
  if (clip.kind === 'image') return { id: uid(), clipId: clip.id, in: 0, out: length, caption, rank };
  const len = Math.min(length, clip.duration);
  const s = clamp(start, 0, Math.max(0, clip.duration - len));
  return { id: uid(), clipId: clip.id, in: s, out: s + len, caption, rank };
}

/** One scene per line; visuals cycle through the clips, moving forward inside each video. */
function scenes(lines: string[], clips: Clip[]): Segment[] {
  const cursor = new Map<string, number>();
  return lines.map((line, i) => {
    const clip = clips[i % clips.length];
    const len = readTime(line);
    const at = cursor.get(clip.id) ?? 0;
    const next = at + len > clip.duration ? 0 : at;
    cursor.set(clip.id, next + len);
    return seg(clip, next, len, line);
  });
}

/**
 * A short project name from what the user wrote: the first clause, without a leading
 * "A"/"The", cut at a whole word and never ending on a filler word or "…".
 */
function titleFrom(text: string, fallback: string) {
  const first = sentences(text)[0] ?? text;
  let t = first
    .replace(/[.!?]+$/, '')
    .split(/[,:;–—]/)[0]
    .replace(/^(a|an|the)\s+/i, '')
    .trim();
  if (t.length > 22) t = t.slice(0, 23).replace(/\s+\S*$/, '');
  for (let i = 0; i < 3; i++) t = t.replace(/\s+(a|an|the|and|or|of|to|in|on|for|with|one|every|that|like)$/i, '');
  if (!t) return fallback;
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/* ---------- Main ---------- */

export function buildProject(tool: Tool, input: GenerateInput, settings: Settings): ProjectDraft {
  const { prompt } = input;
  let clips = input.clips;
  let script = input.script.trim();
  let segments: Segment[] = [];
  let layout: Project['layout'] = 'full';
  let voice: string | null = settings.autoVoice ? settings.voice : null;
  let captionsOn = settings.captionsOn;
  let title = tool.title;
  let language: string | undefined;
  let exportQuality: Project['exportQuality'];
  const extras = { ...defaultExtras(tool), ...input.extras };

  switch (tool.slug) {
    case 'video-ranking': {
      // Countdown: the first pick is #1 and plays last.
      segments = clips
        // The rank badge shows the number; captions start empty for the user's own words.
        .map((c, i) => seg(c, c.kind === 'video' ? c.duration * 0.2 : 0, 4, '', i + 1))
        .reverse();
      layout = 'ranking';
      voice = null;
      title = `Top ${clips.length}`;
      break;
    }
    case 'video-commentary':
    case 'ai-voiceover-generator': {
      const lines = sentences(script);
      if (!clips.length) clips = samplesFor(script, Math.min(6, Math.max(3, lines.length)));
      segments = scenes(lines.length ? lines : [script], clips);
      voice = settings.voice;
      title = titleFrom(script, tool.title);
      break;
    }
    case 'ai-video-generator': {
      script = writeScript(prompt);
      clips = samplesFor(prompt, 5);
      segments = scenes(sentences(script), clips);
      voice = settings.voice;
      title = titleFrom(prompt, tool.title);
      break;
    }
    case 'ai-image-generator': {
      clips = samplesFor(prompt, 6);
      const t = topic(prompt);
      segments = clips.map((c, i) => seg(c, 0, 2.5, i === 0 ? t : ''));
      voice = null;
      title = titleFrom(prompt, tool.title);
      break;
    }
    case 'auto-clipping': {
      const v = clips[0];
      const len = clamp(v.duration / 5, 2, 7);
      const starts = v.duration < len * 2 ? [0] : [0.12, 0.42, 0.72].map((f) => v.duration * f);
      segments = starts.map((s, i) => seg(v, s, len, hookLines[i % hookLines.length]));
      voice = null;
      title = 'Auto clips';
      break;
    }
    case 'auto-highlights': {
      segments = clips.map((c, i) => {
        const len = c.kind === 'video' ? clamp(c.duration * 0.3, 1.5, 5) : IMAGE_SECONDS;
        return seg(c, c.kind === 'video' ? (c.duration - len) / 2 : 0, len, hookLines[i % hookLines.length]);
      });
      voice = null;
      title = 'Highlights';
      break;
    }
    case 'split-screen': {
      const [a] = clips;
      // Photos can show for any length, so only videos limit how long the split runs.
      const videoLengths = clips.filter((c) => c.kind === 'video').map((c) => c.duration);
      const len = clamp(videoLengths.length ? Math.min(...videoLengths) : 5, 3, 30);
      segments = [seg(a, 0, len, '')];
      layout = 'split';
      voice = null;
      captionsOn = false;
      title = 'Split screen';
      break;
    }
    case 'project-editor': {
      segments = clips.map((c) => seg(c, 0, c.kind === 'video' ? Math.min(c.duration, 30) : IMAGE_SECONDS, ''));
      voice = null;
      captionsOn = false;
      title = 'Untitled project';
      break;
    }
    case 'ai-voice-narration': {
      const lines = script ? sentences(script) : narrationFor(Math.max(clips.length, 3));
      if (!script) script = lines.join(' ');
      segments = scenes(lines, clips);
      voice = settings.voice;
      title = 'Narrated video';
      break;
    }
    case 'video-transcriber': {
      const v = clips[0];
      const n = clamp(Math.floor(v.duration / 3), 1, transcriptLines.length);
      const len = Math.min(3, v.duration / n);
      segments = Array.from({ length: n }, (_, i) => seg(v, i * len, len, transcriptLines[i]));
      script = segments.map((s) => s.caption).join(' ');
      voice = null;
      captionsOn = true;
      title = 'Transcript';
      break;
    }
    case 'photo-to-video': {
      // One still, shown as three slow push-ins: the editor's preview animates each scene.
      const p = clips[0];
      segments = [0, 1, 2].map((i) => seg(p, 0, 2.5, i === 0 && prompt.trim() ? topic(prompt) : ''));
      voice = null;
      captionsOn = !!prompt.trim();
      title = prompt.trim() ? titleFrom(prompt, tool.title) : 'Animated photo';
      break;
    }
    case 'video-to-video': {
      const v = clips[0];
      segments = [seg(v, 0, Math.min(v.duration, 15), topic(prompt))];
      voice = null;
      title = titleFrom(prompt, 'Restyled video');
      break;
    }
    case 'ugc-factory': {
      const actor = actors.find((a) => a.id === extras.actor) ?? actors[0];
      const lines = sentences(script);
      clips = samplesFor(script, Math.min(5, Math.max(3, lines.length)));
      segments = scenes(lines.length ? lines : [script], clips);
      voice = settings.voice;
      captionsOn = true;
      title = `${actor.name}: ${titleFrom(script, 'UGC ad')}`;
      break;
    }
    case 'cinema-studio': {
      clips = samplesFor(prompt, 4);
      const shot = [extras.camera, extras.lens, extras.light].filter(Boolean).join(', ');
      segments = clips.map((c, i) => seg(c, 0, 2.5, i === 0 ? shot : ''));
      voice = null;
      title = titleFrom(prompt, tool.title);
      break;
    }
    case 'ai-canvas': {
      const p = clips[0];
      const change = topic(prompt);
      segments = [1, 2, 3, 4].map((n) => seg(p, 0, 2.5, `Version ${n}: ${change}`));
      voice = null;
      captionsOn = true;
      title = titleFrom(prompt, 'Canvas edit');
      break;
    }
    case 'relight': {
      const c = clips[0];
      segments = [seg(c, 0, c.kind === 'video' ? Math.min(c.duration, 15) : 4, extras.light ?? '')];
      voice = null;
      captionsOn = false;
      title = `Relit: ${extras.light}`;
      break;
    }
    case 'faceless-video': {
      script = facelessScript(prompt, extras.style ?? 'Story');
      clips = samplesFor(prompt, 5);
      segments = scenes(sentences(script), clips);
      voice = settings.voice;
      captionsOn = true;
      title = titleFrom(prompt, tool.title);
      break;
    }
    case 'upscale': {
      const c = clips[0];
      segments = [seg(c, 0, c.kind === 'video' ? Math.min(c.duration, 30) : 4, '')];
      voice = null;
      captionsOn = false;
      exportQuality = extras.target === '1080p' ? '1080p' : '4k';
      title = `Upscaled to ${extras.target}`;
      break;
    }
    case 'dubbing': {
      const lang = getLanguage((extras.language ?? 'Spanish').toLowerCase());
      const v = clips[0];
      const n = clamp(Math.floor(v.duration / 3), 1, lang.transcript.length);
      const len = Math.min(3, v.duration / n);
      segments = Array.from({ length: n }, (_, i) => seg(v, i * len, len, lang.transcript[i]));
      script = segments.map((x) => x.caption).join(' ');
      voice = settings.voice;
      captionsOn = true;
      language = lang.id;
      title = `Dubbed in ${lang.name}`;
      break;
    }
    case 'video-ranking-insights': {
      const v = clips[0];
      segments = [seg(v, 0, Math.min(v.duration, 60), '')];
      voice = null;
      captionsOn = false;
      title = 'Scored video';
      break;
    }
  }

  return {
    title,
    tool: tool.slug,
    clips,
    segments,
    script,
    prompt,
    platform: settings.platform,
    captionsOn,
    captionStyle: settings.captionStyle,
    voice,
    music: null,
    musicVolume: 0.5,
    layout,
    model: tool.models ? (input.model ?? settings.model) : undefined,
    language,
    exportQuality,
    extras,
  };
}

/** First choice of each option, plus the first actor for UGC Factory. */
export function defaultExtras(tool: Tool): Record<string, string> {
  const out: Record<string, string> = {};
  for (const o of tool.options ?? []) out[o.key] = o.choices[0];
  if (tool.input.kind === 'script' && tool.input.actor) out.actor = actors[0].id;
  return out;
}

/* ---------- Insights: simple, explainable scores (0–100) ---------- */

export type Insight = { label: string; score: number; tip: string };

export function scoreProject(p: Project): { overall: number; items: Insight[] } {
  const total = totalLength(p);
  const lens = p.segments.map(segLength);
  const first = lens[0] ?? 0;
  const avg = lens.length ? total / lens.length : 0;
  const withCaption = p.segments.filter((s) => s.caption.trim()).length;
  const coverage = p.segments.length ? withCaption / p.segments.length : 0;

  const hook = first === 0 ? 0 : first <= 3 ? 92 : first <= 5 ? 74 : 48;
  const pacing = avg === 0 ? 0 : avg <= 3.5 ? 90 : avg <= 6 ? 72 : 45;
  const captions = !p.captionsOn ? 30 : Math.round(55 + coverage * 45);
  const length = total >= 15 && total <= 45 ? 94 : total >= 7 && total <= 60 ? 75 : total < 7 ? 50 : 40;
  const voice = p.voice ? 88 : 60;

  const items: Insight[] = [
    { label: 'Hook', score: hook, tip: hook >= 85 ? 'Opens fast — good.' : 'Cut the first scene to under 3 seconds.' },
    { label: 'Pacing', score: pacing, tip: pacing >= 85 ? 'Scenes change at a good rhythm.' : 'Split long scenes; aim for 2–4 s each.' },
    { label: 'Captions', score: captions, tip: captions >= 85 ? 'Every scene is captioned.' : 'Turn on captions — most people watch muted.' },
    { label: 'Length', score: length, tip: length >= 85 ? 'Right length for short-form.' : 'Aim for 15–45 seconds in total.' },
    { label: 'Voice', score: voice, tip: voice >= 85 ? 'Voiceover keeps attention.' : 'Add a voiceover to carry the story.' },
  ];
  const overall = Math.round(items.reduce((t, i) => t + i.score, 0) / items.length);
  return { overall, items };
}
