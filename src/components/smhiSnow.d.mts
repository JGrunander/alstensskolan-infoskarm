export declare function smhiForecastUrl(location?:{latitude:number;longitude:number}):string;
export declare function parseSmhiSnow(json:unknown,nowMs:number):{
 today:{temperature:number;feelsLike:number;weatherCode:number};
 tomorrow:{temperature:number;feelsLike:number;weatherCode:number};
 extras?:{wind:number;windRaw:number;windDir:number;humidity:number};
 source:string;location:{latitude:number;longitude:number};updatedAtMs:number;forecastAtMs:number;forecastTime:string;generatedAtMs:number;precipitationToday:null;
};
