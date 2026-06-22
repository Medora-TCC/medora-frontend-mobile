import { useCallback, useEffect, useState } from "react";

export const MAX_ATTEMPTS = 5;
export const WINDOW_MS = 15 * 60 * 1000;

export function useLoginAttempts() {
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  useEffect(() => {
    if (lockedUntil === null) return;
    const remaining = lockedUntil - Date.now();
    if (remaining <= 0) {
      setLockedUntil(null);
      setAttempts(0);
      return;
    }
    const timer = setTimeout(() => {
      setLockedUntil(null);
      setAttempts(0);
    }, remaining);
    return () => clearTimeout(timer);
  }, [lockedUntil]);

  const locked = lockedUntil !== null && Date.now() < lockedUntil;

  const registerFailure = useCallback(() => {
    setAttempts((prev) => {
      const next = prev + 1;
      if (next >= MAX_ATTEMPTS) setLockedUntil(Date.now() + WINDOW_MS);
      return next;
    });
  }, []);

  const registerSuccess = useCallback(() => {
    setAttempts(0);
    setLockedUntil(null);
  }, []);

  return { attempts, locked, lockedUntil, registerFailure, registerSuccess };
}
