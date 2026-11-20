export declare function compareCurrentTemperatures(primary:any,smhi:any,twc:any,now?:number):{
  values:Array<{source:string;temperatureC:number;validAtMs:number}>;
  spreadC:number|null;
};
export declare function blendCurrentSources(primary:any,smhi:any,twc:any,now?:number):any;
