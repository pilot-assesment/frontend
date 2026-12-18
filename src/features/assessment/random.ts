export type Random = () => number;
export const integer = (r: Random, min: number, max: number) => min + Math.floor(r() * (max - min + 1));
export function shuffle<T>(values: readonly T[], r: Random): T[] {
  const a = [...values];
  for (let i = a.length - 1; i > 0; i--) {
    const j = integer(r, 0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
