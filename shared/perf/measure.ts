type Sample = { name: string; ms: number; at: number };

const samples: Sample[] = [];

export async function measure<T>(name: string, fn: () => Promise<T> | T): Promise<T> {
  const now = (): number =>
    typeof globalThis.performance?.now === "function"
      ? globalThis.performance.now()
      : Date.now();
  const t0 = now();
  try {
    return await fn();
  } finally {
    const ms = now() - t0;
    samples.push({ name, ms, at: Date.now() });
    if (__DEV__) console.log(`[perf] ${name}: ${ms.toFixed(1)}ms`);
  }
}

export function getSamples(): readonly Sample[] {
  return samples;
}

export function p95(name: string): number | null {
  const values = samples.filter((s) => s.name === name).map((s) => s.ms).sort((a, b) => a - b);
  if (values.length === 0) return null;
  const idx = Math.min(values.length - 1, Math.floor(0.95 * values.length));
  return values[idx];
}

export function resetSamples(): void {
  samples.length = 0;
}
