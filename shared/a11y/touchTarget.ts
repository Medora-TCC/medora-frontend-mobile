export const MIN_TARGET = 44;

export function ensureHitSlop(width: number, height: number) {
  const dx = Math.max(0, MIN_TARGET - width) / 2;
  const dy = Math.max(0, MIN_TARGET - height) / 2;
  return { top: dy, bottom: dy, left: dx, right: dx };
}
