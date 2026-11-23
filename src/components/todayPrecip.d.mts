export type TodayPrecip={date:string;rainMm:number;snowCm:number;throughMs:number;receivedAtMs:number;kind:'model';source:string;dominantKind?:'rain'|'snow'|null;confirmedKind?:'rain'|'snow'|null};
export function localStamp(ms:number):string;
export function normalizeUnixWeather(json:any):any;
export function sumTodayPrecip(json:any,nowMs:number):TodayPrecip|null;
export function isTodayPrecipFresh(d:TodayPrecip|null|undefined,nowMs:number):boolean;
export function amountText(n:number,unit:string):string;
export function gaugeItems(d:TodayPrecip):Array<{kind:'rain'|'snow';value:number;label:string}>;
export function gaugeScale(n:number):number;
export function gaugeFitScale(origin:{left:number;top:number}, size:{width:number;height:number}, obstacles:Array<{left:number;top:number;right:number;bottom:number}>, container:{right:number;bottom:number}):number|null;

export const RAIN_THRESHOLD_MM:number;
export const SNOW_THRESHOLD_CM:number;

