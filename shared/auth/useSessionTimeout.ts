import { useCallback, useEffect, useRef } from "react";

export const INACTIVITY_LIMIT_MS = 30 * 60 * 1000;

export function useSessionTimeout(onTimeout: () => void) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const arm = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(onTimeout, INACTIVITY_LIMIT_MS);
  }, [onTimeout]);

  const touch = useCallback(() => {
    arm();
  }, [arm]);

  useEffect(() => {
    arm();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [arm]);

  return { touch };
}
