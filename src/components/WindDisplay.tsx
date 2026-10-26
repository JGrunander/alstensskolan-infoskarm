import { useLayoutEffect, useRef, useState } from 'react';
import { WindCompass, windToLabel } from './WindCompass';
import { getWindScreenId, TV_SCREEN_TOP_BEARING } from '@/lib/tvWindOrientation';
import './WindDisplay.css';

/** One full-width child of the existing wind Tile. Dimensions use the card's base em. */
export function WindDisplay({ wind, fromDegrees, rawSpeedMs, iconSrc }: {
  wind: number | null | undefined;
  fromDegrees: number | null | undefined;
  rawSpeedMs?: number | null;
  iconSrc: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  const measureText = useRef<HTMLSpanElement>(null);
  const [layout, setLayout] = useState({ scale: 1, size: 0, overflow: false });
  const valid = typeof wind === 'number' && Number.isFinite(wind) && wind >= 0;
  const value = valid ? `${wind} m/s` : '–';
  const direction = windToLabel(fromDegrees, rawSpeedMs);
  const screen = getWindScreenId();
  useLayoutEffect(() => {
    const el = row.current, text = measureText.current;
    if (!el || !text) return;
    let frame = 0, disposed = false;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (disposed) return;
        const em = parseFloat(getComputedStyle(el).fontSize);
        const width = el.clientWidth, height = el.clientHeight;
        if (!(em > 0 && width > 0 && height > 0)) return;
        const need = text.getBoundingClientRect().width;
        const textHeight = text.getBoundingClientRect().height;
        const inset = 0.15 * em;
        const inlineIcon = getComputedStyle(el).getPropertyValue('--wind-inline-icon').trim() === '1';
        // The approved wide tile gives the original compass up to half the row,
        // using its full available height (including the external letters).
        const minimumCompass = Math.max(0, Math.min(width * (inlineIcon ? 0.48 : 0.43), height - 2 * inset));
        const picture = el.querySelector('.school-wind-picture');
        const pictureWidth = picture?.getBoundingClientRect().width ?? 0;
        const iconRoom = inlineIcon && pictureWidth > 0 ? pictureWidth + 0.3 * em : 0;
        const room = Math.max(0, width - minimumCompass - 2 * inset - iconRoom);
        const scale = need > 0 ? Math.min(1, room / need, Math.max(0, height - (inlineIcon ? 0.3 : 3) * em) / textHeight) : 1;
        const remainder = Math.max(0, width - need * scale - iconRoom);
        const size = inlineIcon ? minimumCompass : Math.max(0, Math.min(8 * em, remainder - 2 * inset, height - 2 * inset));
        const next = { scale, size, overflow: need * scale + iconRoom > width || size < minimumCompass - 1 };
        setLayout(old => Math.abs(old.scale - scale) < 0.001 && Math.abs(old.size - size) < 0.25 && old.overflow === next.overflow ? old : next);
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    document.fonts.ready.then(() => { if (!disposed) measure(); });
    return () => { disposed = true; cancelAnimationFrame(frame); observer.disconnect(); };
  }, [value, direction]);
  return <div ref={row} className="school-wind-row" data-wind-screen={screen} data-wind-layout-overflow={layout.overflow || undefined}>
    <span ref={measureText} className="school-wind-measure" aria-hidden="true"><span className="school-wind-speed">{value}</span><span className="school-wind-direction">{direction}</span></span>
    <div className="school-wind-left">
      <svg className="school-wind-picture" viewBox="0 0 144 144" aria-hidden="true" data-source={iconSrc}><path d="M14 47h90c24 0 20-31 0-26M22 73h92c22 0 17 28 1 25M17 99h50" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" /></svg>
      <div className="school-wind-value" style={{ fontSize: `${layout.scale}em` }}><span className="school-wind-speed">{value}</span><span className="school-wind-direction">{direction}</span></div>
    </div>
    <div className="school-wind-slot">
      {layout.size > 0 && <span className="school-wind-size" style={{ width: layout.size, height: layout.size }}>
        <WindCompass fromDegrees={fromDegrees} speedMs={rawSpeedMs} screenTopBearingDeg={TV_SCREEN_TOP_BEARING[screen]} />
      </span>}
    </div>
  </div>;
}
