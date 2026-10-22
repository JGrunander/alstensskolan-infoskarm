export type RiskKind = 'rain'|'hail'|'snow'|'mixed'|'none'|'generic'|'unknown';
export type RiskView = {percent: number|string|null; kind: RiskKind; text: string; basis: string; detail: string};
export type Location = {latitude:number; longitude:number};
export const SCHOOL_LOCATION: Readonly<Location>;
export const HOUR_MS: number;
export const MAX_AGE_MS: number;
export function riskUrl(location?: Location): string;
export function parseRisk(json: unknown, receivedAtMs: number, location?: Location): unknown;
export function describeRisk(data: unknown, nowMs: number, location?: Location): RiskView;
