import { useId } from 'react';
import { getWeekendFrame, WEEKEND_FRAME_COLORS } from './weekendFrame.mjs';
import type { WeekendSeason } from '@/lib/weekendSchedule';

type Art = { id: string; src: string; width: number; height: number; viewBox: string };
export function WeekendBanner({item,season,active,onLoad,onError}: {
  item: Art; season: WeekendSeason; active: boolean; onLoad?: () => void; onError?: () => void;
}) {
  const instance=useId().replace(/:/g,'');
  const clipId=`weekend-picture-${instance}-${item.id}`;
  const frame=getWeekendFrame(item.viewBox);
  return <svg className={`alsten-weekend__banner ${active ? 'alsten-weekend__banner--active' : ''}`}
    viewBox={item.viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    <defs><clipPath id={clipId} clipPathUnits="userSpaceOnUse"><rect {...frame.picture}/></clipPath></defs>
    <rect {...frame.outer} fill={WEEKEND_FRAME_COLORS[season]}/>
    <rect {...frame.inner} fill="#fff4df"/>
    {/* Clip only the old light perimeter and corners; preserve the original image scale. */}
    <image href={item.src} x="0" y="0" width={item.width} height={item.height}
      clipPath={`url(#${clipId})`} onLoad={onLoad} onError={onError}/>
  </svg>;
}
