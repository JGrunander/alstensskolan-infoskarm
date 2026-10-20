export type ForecastView = {
  text: string;
  kind: 'rain' | 'snow' | 'mixed' | 'none' | 'unknown';
  icon: string | null;
};
export const MAX_AGE_MS: number;
export function parseQuarterForecast(json: unknown, receivedAtMs: number): unknown;
export function parseYrForecast(json: unknown, receivedAtMs: number): unknown;
export function describeForecast(data: unknown, nowMs: number): ForecastView;
