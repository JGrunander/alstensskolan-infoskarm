export type FrameRect={x:number;y:number;width:number;height:number;rx:number};
export declare const WEEKEND_FRAME_COLORS:Readonly<Record<'host'|'vinter'|'var'|'sommar',string>>;
export declare function getWeekendFrame(viewBox:string):{outer:FrameRect;inner:FrameRect;picture:FrameRect};
