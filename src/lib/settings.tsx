import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { DEFAULT_MODEL } from '@/content/models';
import type { CaptionStyle, Platform } from '@/lib/projects';

/** Defaults every new project starts with. Changed in Settings. */
export type Settings = {
  platform: Platform;
  voice: string;
  captionStyle: CaptionStyle;
  captionsOn: boolean;
  autoVoice: boolean;
  /** AI video model new projects start with (content/models). */
  model: string;
};

const DEFAULTS: Settings = { platform: 'tiktok', voice: 'ava', captionStyle: 'bold', captionsOn: true, autoVoice: true, model: DEFAULT_MODEL };
const KEY = 'viblo.settings.v1';

const Ctx = createContext<{ settings: Settings; set: (patch: Partial<Settings>) => void } | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setSettings({ ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) }))
      .catch(() => {});
  }, []);

  const set = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => {
      const next = { ...s, ...patch };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(() => ({ settings, set }), [settings, set]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
