import { useEffect, useState } from 'react';

export interface WakeLockState {
  isSupported: boolean;
  isActive: boolean;
}

export function useWakeLock(shouldKeepAwake: boolean): WakeLockState {
  const isSupported =
    typeof navigator !== 'undefined' && 'wakeLock' in navigator && navigator.wakeLock !== undefined;
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (!isSupported || !shouldKeepAwake) {
      setIsActive(false);
      return;
    }

    let released = false;
    let sentinel: WakeLockSentinel | null = null;

    const acquire = async () => {
      if (released || document.visibilityState !== 'visible') return;
      try {
        sentinel = await navigator.wakeLock.request('screen');
        if (released) {
          await sentinel.release().catch(() => undefined);
          return;
        }
        setIsActive(true);
        sentinel.addEventListener('release', () => {
          setIsActive(false);
        });
      } catch {
        setIsActive(false);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && shouldKeepAwake && !released) {
        void acquire();
      }
    };

    void acquire();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      released = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (sentinel) {
        void sentinel.release().catch(() => undefined);
      }
      setIsActive(false);
    };
  }, [isSupported, shouldKeepAwake]);

  return { isSupported, isActive };
}
