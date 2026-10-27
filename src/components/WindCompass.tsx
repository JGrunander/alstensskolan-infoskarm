import { useEffect, useId, useRef } from 'react';
import './WindCompass.css';
import { visualWindDegrees } from '@/lib/tvWindOrientation';

export const normalizeDegrees = (degrees: number) => ((degrees % 360) + 360) % 360;
export const windToDegrees = (from: number | null | undefined): number | null =>
  typeof from === 'number' && Number.isFinite(from) ? normalizeDegrees(from + 180) : null;
export const nearestRotation = (previous: number, target: number) =>
  previous + normalizeDegrees(target - normalizeDegrees(previous) + 180) - 180;

export const windArrowVisible = (from: number | null | undefined, speed?: number | null) =>
  windToDegrees(from) !== null && (speed == null || (Number.isFinite(speed) && speed > 0));

export const windToLabel = (from: number | null | undefined, speed?: number | null) => {
  if (typeof speed === 'number' && speed === 0) return 'Vindstilla';
  const to = windToDegrees(from);
  if (to === null || !windArrowVisible(from, speed)) return 'Blåser mot –';
  return `Blåser mot ${['N', 'NO', 'Ö', 'SO', 'S', 'SV', 'V', 'NV'][Math.round(to / 45) % 8]}`;
};

/** fromDegrees is meteorological FROM direction. speedMs must be unrounded. */
export function WindCompass({ fromDegrees, speedMs, className = '', stale = false, screenTopBearingDeg = 0 }: {
  fromDegrees: number | null | undefined;
  speedMs?: number | null;
  className?: string;
  stale?: boolean;
  screenTopBearingDeg?: number;
}) {
  const id = useId().replace(/:/g, '');
  const to = windToDegrees(fromDegrees);
  const target = to === null ? null : visualWindDegrees(to, screenTopBearingDeg);
  const validSpeed = typeof speedMs === 'number' && Number.isFinite(speedMs) && speedMs >= 0;
  const calm = validSpeed && speedMs === 0;
  const visible = windArrowVisible(fromDegrees, speedMs);
  const arrow = useRef<SVGGElement>(null);
  const rotation = useRef<number | null>(null);
  useEffect(() => {
    if (!visible || target === null) { rotation.current = null; return; }
    const element = arrow.current;
    if (!element) return;
    const first = rotation.current === null;
    const next = first ? target : nearestRotation(rotation.current ?? target, target);
    element.style.transition = first ? 'none' : '';
    element.style.transform = `rotate(${next}deg)`;
    rotation.current = next;
  }, [target, visible]);
  const label = calm ? 'Vindstilla' : to === null ? 'Vindriktning saknas' : `Vinden blåser mot ${Math.round(to)} grader`;
  return <svg className={`school-wind-compass ${className}`} viewBox="-110 -110 620 620" role="img" data-screen-bearing={screenTopBearingDeg} aria-label={`${label}${stale ? ', sparad väderdata' : ''}`}>
    <defs><filter id={`${id}-glow`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2" /></filter></defs>
    <circle cx="200" cy="200" r="193" fill="var(--wind-compass-face)" />
    <circle cx="200" cy="200" r="187" fill="none" stroke="var(--wind-compass-glow)" strokeWidth="4" filter={`url(#${id}-glow)`} />
    <circle cx="200" cy="200" r="187" fill="none" stroke="var(--wind-compass-rim)" strokeWidth="1.5" />
    <g transform={`rotate(${-screenTopBearingDeg} 200 200)`}>
    {Array.from({length:72},(_,i)=><line key={i} x1="200" y1="20.5" x2="200" y2={i%18===0?33.5:i%6===0?30.5:27} transform={`rotate(${i*5} 200 200)`} stroke="var(--wind-compass-ticks)" strokeWidth={i%18===0?3:i%6===0?1.5:1} />)}
    <circle cx="200" cy="200" r="92.5" fill="none" stroke="var(--wind-compass-ring)" strokeWidth="0.75" />
    {Array.from({length:8},(_,i)=><path key={i} d="M197.5 200L200 80L202.5 200Z" transform={`rotate(${i*45} 200 200)`} fill="var(--wind-compass-rose)" />)}
    </g>
    <g fill="var(--wind-compass-letters)" stroke="var(--wind-compass-letters)" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" fontFamily="system-ui,sans-serif" fontSize="100" fontWeight="900" textAnchor="middle" dominantBaseline="central">
      {['N','Ö','S','V'].map((letter, i) => {
        const angle = (i * 90 - screenTopBearingDeg) * Math.PI / 180;
        return <text key={letter} x={200 + 248 * Math.sin(angle)} y={200 - 248 * Math.cos(angle)}>{letter}</text>;
      })}
    </g>
    <g ref={arrow} className="school-wind-compass__arrow" style={{opacity:visible?1:0}}>
      <g stroke="var(--wind-compass-arrow)" fill="var(--wind-compass-arrow)"><path d="M200 340V94" fill="none" strokeWidth="32.2" strokeLinecap="round" /><path d="M200 52L254.1 120Q257.5 127 247.2 124L200 110L152.9 124Q142.5 127 145.9 120Z" stroke="none" /></g>
    </g>
    {!visible && <circle cx="200" cy="200" r={calm?6.5:2.5} fill="var(--wind-compass-muted)" />}
  </svg>;
}

