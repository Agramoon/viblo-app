import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const KEY = 'viblo.onboarding.done.v1';

type OnboardingState = {
  /** null while the saved flag is still loading. */
  done: boolean | null;
  finish: () => void;
  replay: () => void;
};

const OnboardingContext = createContext<OnboardingState | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [done, setDone] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => setDone(v === '1'))
      .catch(() => setDone(false));
  }, []);

  const finish = useCallback(() => {
    setDone(true);
    AsyncStorage.setItem(KEY, '1').catch(() => {});
  }, []);

  const replay = useCallback(() => {
    setDone(false);
    AsyncStorage.removeItem(KEY).catch(() => {});
  }, []);

  const value = useMemo(() => ({ done, finish, replay }), [done, finish, replay]);
  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return ctx;
}
