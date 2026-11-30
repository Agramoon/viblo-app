import type { ReactNode } from 'react';

/** On iOS and Android the real device provides the frame and safe areas. */
export function DeviceFrame({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
