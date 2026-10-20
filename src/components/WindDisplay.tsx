import { useLayoutEffect, useRef, useState } from 'react';
import { WindCompass } from './WindCompass';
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
        const afterImage = Math.max(0, width - 3.4 * em);
        const inset = 0.15 * em;
        const minimumCompass = Math.min(3.2 * em, Math.max(0, height - 2 * inset));
        const room = Math.max(0, afterImage - minimumCompass - 2 * inset);
        const scale = need > 0 ? Math.min(1, Math.max(0.68, room / need)) : 1;
        const remainder = Math.max(0, afterImage - need * scale);
        const size = Math.max(0, Math.min(5.2 * em, remainder - 2 * inset, height - 2 * inset));
        const next = { scale, size, overflow: need * scale > afterImage || size < minimumCompass - 1 };
        setLayout(old => Math.abs(old.scale - scale) < 0.001 && Math.abs(old.size - size) < 0.25 && old.overflow === next.overflow ? old : next);
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    document.fonts.ready.then(() => { if (!disposed) measure(); });
    return () => { disposed = true; cancelAnimationFrame(frame); observer.disconnect(); };
  }, [value]);
  return <div ref={row} className="school-wind-row" data-wind-layout-overflow={layout.overflow || undefined}>
    <span ref={measureText} className="school-wind-measure" aria-hidden="true">{value}</span>
    <img src={iconSrc} alt="" className="school-wind-picture" />
    <span className="school-wind-value" style={{ fontSize: `${2.473 * layout.scale}em` }}>{value}</span>
    <div className="school-wind-slot">
      {layout.size > 0 && <span className="school-wind-size" style={{ width: layout.size, height: layout.size }}>
        <WindCompass fromDegrees={fromDegrees} speedMs={rawSpeedMs} />
      </span>}
    </div>
  </div>;
}
