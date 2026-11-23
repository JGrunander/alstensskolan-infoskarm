export type RiskView={percent:number|string|null;level:string;kind:string;text:string;estimated?:boolean;outlook?:'wet'|'dry'|'mixed'|'unknown';basis:string;detail:string};
export declare const SCHOOL_LOCATION:Readonly<{latitude:number;longitude:number}>;
export declare const HOUR_MS:number; export declare const MAX_AGE_MS:number;
export declare function riskUrl(location?:{latitude:number;longitude:number}):string;
export declare function parseRisk(json:unknown,receivedAtMs:number,location?:{latitude:number;longitude:number}):unknown;
export declare function describeRisk(data:unknown,nowMs:number,location?:{latitude:number;longitude:number}):RiskView;
export declare function kindFor(slot:{code?:number;rain?:number;showers?:number;snow?:number}):string;

export declare function supplementRiskTypes(data:any,json:unknown,nowMs:number,location?:{latitude:number;longitude:number}):any;

export declare function temperatureKind(value:unknown):string;

export declare function describeOngoingPrecip(risk:RiskView,code:number):RiskView;

export declare function confirmRiskType(risk:RiskView,currentKind:string,upcomingKinds?:string[]):RiskView;

export declare function describeTargetRisk(data:unknown,nowMs:number):RiskView;
