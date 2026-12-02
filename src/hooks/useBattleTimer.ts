'use client';

import { useEffect, useRef, useState } from 'react';
import { calculateRemainingSeconds, isAlertTimeRemaining } from '@/domain';

export interface UseBattleTimerResult {
  remainingSeconds: number;
  isAlert: boolean;
  isExpired: boolean;
}

export function useBattleTimer(
  endsAtIso: string | null,
  onTimeout?: () => void,
  paused = false,
): UseBattleTimerResult {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    endsAtIso ? calculateRemainingSeconds(endsAtIso) : 0,
  );
  const timeoutFiredRef = useRef(false);
  const onTimeoutRef = useRef(onTimeout);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    timeoutFiredRef.current = false;
    if (!endsAtIso) {
      setRemainingSeconds(0);
      return;
    }

    const update = () => {
      const next = calculateRemainingSeconds(endsAtIso);
      setRemainingSeconds(next);
      if (next <= 0 && !timeoutFiredRef.current) {
        timeoutFiredRef.current = true;
        onTimeoutRef.current?.();
      }
    };

    update();
    if (paused) return;

    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [endsAtIso, paused]);

  return {
    remainingSeconds,
    isAlert: isAlertTimeRemaining(remainingSeconds),
    isExpired: Boolean(endsAtIso) && remainingSeconds <= 0,
  };
}
