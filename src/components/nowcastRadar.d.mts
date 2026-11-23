import type {RiskView} from './precipRisk.mjs';
export type RadarView={available:boolean;currentWet:boolean;nearWet:boolean;kind:string;text:string;detail:string;source:string;receivedAtMs?:number;rateMmH?:number;upcomingKinds?:string[]};
export declare const NOWCAST_MAX_AGE_MS:number;
export declare function classifyRadarSymbol(symbol?:string):string;
export declare function describeNowcast(json:unknown,fetchedAtMs:number,nowMs:number):RadarView;
export declare function reconcileRadarRisk(risk:RiskView,radar:RadarView):RiskView;
export declare function radarWeatherCode(existing:number,radar:RadarView):number;
