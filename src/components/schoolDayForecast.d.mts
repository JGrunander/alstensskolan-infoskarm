export interface SchoolDayForecast {
 temperature:number;feelsLike:number;weatherCode:number;
 temperatureMin:number;temperatureMax:number;feelsLikeMin:number;feelsLikeMax:number;
 period:string;periodDate:string;periodDescription:string;
}
export declare function summarizeSchoolDay(rows:Array<{time:string;temperature:number;feelsLike:number;weatherCode:number;precipitationCode?:number}>,date:string):SchoolDayForecast;
