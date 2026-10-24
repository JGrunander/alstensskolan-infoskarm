export declare const SCHOOL_LOCATION: Readonly<{latitude:number;longitude:number}>;
export declare const WEATHER_MAX_AGE_MS:number;
export declare function weatherForecastUrl(location?:{latitude:number;longitude:number}):string;
export declare function stockholmStamp(ms:number):string;
export declare function tomorrowLocalDate(nowMs:number):string;
export declare function stockholmNoonTomorrow(nowMs:number):number;
export declare function reconcileCurrentCode(code:number,...unused:number[]):number|null;
export declare function isWeatherFresh(updatedAtMs:number|undefined,nowMs:number,forecastAtMs?:number,source?:string):boolean;
export declare function parseWeatherResponse(json:unknown,receivedAtMs:number):{
  precipitationToday?:import('./todayPrecip.mjs').TodayPrecip|null;
  today:{temperature:number;feelsLike:number;weatherCode:number};
  tomorrow:{temperature:number;feelsLike:number;weatherCode:number};
  extras?:{wind:number|null;windRaw?:number;windDir:number;humidity:number};
  source:string;forecastTime:string;forecastAtMs:number;receivedAtMs:number;
};
