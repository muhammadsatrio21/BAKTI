export type Tasbih = { count: number; target: number | null; vibrate: boolean };

export const DEFAULT_TASBIH: Tasbih = { count: 0, target: 33, vibrate: true };
export const MAX_COUNT = 1_000_000;
export const MAX_TARGET = 10_000;

export const isTarget = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= MAX_TARGET;

export function isTasbih({ count, target, vibrate }: Tasbih): boolean {
  const isCount = Number.isInteger(count) && count >= 0 && count <= MAX_COUNT;
  return isCount && (target === null || isTarget(target)) && typeof vibrate === "boolean";
}
