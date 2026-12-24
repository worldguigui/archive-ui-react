export { useValue } from '../../foundations/interaction/useValue';
export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}
