/** Preliminary bearings from the supplied placement map; confirm on site. */
export type WindScreenId = 'main' | 1 | 2 | 3;
export const TV_SCREEN_TOP_BEARING: Record<WindScreenId, number> = {
  main: 0, 1: 290, 2: 20, 3: 95,
};
// Deliberately separate from getTvId: other schedules retain their TV1 default.
export const windScreenId = (search: string): WindScreenId => {
  const value = new URLSearchParams(search).get('tv');
  return value === '1' ? 1 : value === '2' ? 2 : value === '3' ? 3 : 'main';
};
export const getWindScreenId = (): WindScreenId =>
  windScreenId(typeof window === 'undefined' ? '' : window.location.search);
export const visualWindDegrees = (to: number, bearing: number) =>
  ((to - bearing) % 360 + 360) % 360;