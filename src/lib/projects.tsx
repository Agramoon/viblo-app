import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import type { PhotoKey } from '@/content/media';
import type { ToolSlug } from '@/content/tools';

/**
 * Projects live on this phone only (no accounts, no server). Everything the editor shows
 * is in here, so a project reopens exactly as it was left.
 */

/** A piece of media: one the user picked from their phone, or a bundled sample photo. */
export type Clip = {
  id: string;
  kind: 'video' | 'image';
  /** Picked from the phone: a file uri. Bundled sample: `sample:<PhotoKey>`. */
  uri: string;
  /** Seconds. Images get a default length. */
  duration: number;
  width: number;
  height: number;
  name?: string;
};

/** One block on the timeline: a stretch of a clip, with its caption. */
export type Segment = {
  id: string;
  clipId: string;
  /** Seconds into the clip. For images, `in` is 0 and `out` is how long it shows. */
  in: number;
  out: number;
  caption: string;
  /** Video Ranking: the number shown on this segment, e.g. 3, 2, 1. */
  rank?: number;
};

export type Platform = 'tiktok' | 'reels' | 'shorts';
export type CaptionStyle = 'bold' | 'clean' | 'karaoke' | 'boxed';
export type Layout = 'full' | 'split' | 'ranking';

export type Project = {
  id: string;
  title: string;
  tool: ToolSlug;
  createdAt: number;
  updatedAt: number;
  clips: Clip[];
  segments: Segment[];
  script: string;
  prompt: string;
  platform: Platform;
  captionsOn: boolean;
  captionStyle: CaptionStyle;
  /** Voice id from lib/voice, or null for no voiceover. */
  voice: string | null;
  music: string | null;
  musicVolume: number;
  layout: Layout;
  status: 'draft' | 'exported';
  exportedAt?: number;
  exportQuality?: '720p' | '1080p' | '4k';
  /** AI model picked for generated footage (content/models). */
  model?: string;
  /** Voice and caption language (content/languages). English when missing. */
  language?: string;
  /** Choices made on the input screen, by option key (camera, light, actor…). */
  extras?: Record<string, string>;
};

export type ProjectDraft = Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'status'>;

const KEY = 'viblo.projects.v1';

type Store = {
  /** null while loading from storage. */
  projects: Project[] | null;
  get: (id: string) => Project | undefined;
  create: (draft: ProjectDraft) => Project;
  update: (id: string, patch: Partial<Project> | ((p: Project) => Partial<Project>)) => void;
  remove: (id: string) => void;
  duplicate: (id: string) => Project | undefined;
};

const Ctx = createContext<Store | null>(null);

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const ref = useRef<Project[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const list = raw ? (JSON.parse(raw) as Project[]) : [];
        ref.current = list;
        setProjects(list);
      })
      .catch(() => {
        ref.current = [];
        setProjects([]);
      });
  }, []);

  const commit = useCallback((next: Project[]) => {
    ref.current = next;
    setProjects(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const get = useCallback((id: string) => ref.current.find((p) => p.id === id), []);

  const create = useCallback(
    (draft: ProjectDraft) => {
      const now = Date.now();
      const p: Project = { ...draft, id: uid(), createdAt: now, updatedAt: now, status: 'draft' };
      commit([p, ...ref.current]);
      return p;
    },
    [commit],
  );

  const update = useCallback<Store['update']>(
    (id, patch) => {
      commit(
        ref.current.map((p) =>
          p.id === id ? { ...p, ...(typeof patch === 'function' ? patch(p) : patch), updatedAt: Date.now() } : p,
        ),
      );
    },
    [commit],
  );

  const remove = useCallback((id: string) => commit(ref.current.filter((p) => p.id !== id)), [commit]);

  const duplicate = useCallback(
    (id: string) => {
      const src = ref.current.find((p) => p.id === id);
      if (!src) return undefined;
      const now = Date.now();
      const copy: Project = { ...src, id: uid(), title: `${src.title} copy`, createdAt: now, updatedAt: now, status: 'draft' };
      delete copy.exportedAt;
      commit([copy, ...ref.current]);
      return copy;
    },
    [commit],
  );

  const value = useMemo(() => ({ projects, get, create, update, remove, duplicate }), [projects, get, create, update, remove, duplicate]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProjects() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useProjects must be used inside ProjectsProvider');
  return ctx;
}

/** Live project by id (re-renders on change). */
export function useProject(id: string | undefined) {
  const { projects } = useProjects();
  return projects?.find((p) => p.id === id);
}

/* ---------- Helpers ---------- */

export const segLength = (s: Segment) => Math.max(0.1, s.out - s.in);
/** Start time of each segment on the timeline. */
export function segStarts(segments: Segment[]): number[] {
  const out: number[] = [];
  let t = 0;
  for (const s of segments) {
    out.push(t);
    t += segLength(s);
  }
  return out;
}
export const totalLength = (p: Pick<Project, 'segments'>) => p.segments.reduce((t, s) => t + segLength(s), 0);

export function formatTime(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function sampleUri(key: PhotoKey) {
  return `sample:${key}`;
}

export function isSample(uri: string): uri is `sample:${PhotoKey}` {
  return uri.startsWith('sample:');
}

export const platformLabel: Record<Platform, string> = {
  tiktok: 'TikTok',
  reels: 'Instagram Reels',
  shorts: 'YouTube Shorts',
};
