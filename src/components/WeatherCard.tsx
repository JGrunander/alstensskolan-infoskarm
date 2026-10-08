import { useEffect, useState, useRef, useId } from "react";
import { Cloud, ArrowDown, ArrowUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import sunsetIcon from "@/assets/sunset-icon-new.png";

interface DayWeather {
  temperature: number;
  feelsLike: number;
  weatherCode: number;
  description: string;
}

interface WeatherData {
  today: DayWeather;
  tomorrow: DayWeather;
}

// Internal codes preserve mixed precipitation, which has no dedicated WMO code.
const MIXED = 1001;
const MIXED_THUNDER = 1002;
const SNOW_THUNDER = 1003;

export const getWeatherDescription = (code: number, _temperature?: number): string => {
  if (code === 0) return "Klart";
  if (code === 1) return "Mestadels klart";
  if (code === 2) return "Delvis molnigt";
  if (code === 3) return "Mulet";
  if (code === 45 || code === 48) return "Dimma";
  if ([51, 53, 55].includes(code)) return "Duggregn";
  if ([56, 57].includes(code)) return "Underkylt duggregn";
  if ([61, 63, 65].includes(code)) return "Regn";
  if ([66, 67].includes(code)) return "Underkylt regn";
  if ([71, 73, 75].includes(code)) return "Snöfall";
  if (code === 77) return "Snökorn";
  if ([80, 81, 82].includes(code)) return "Regnskurar";
  if ([85, 86].includes(code)) return "Snöbyar";
  if (code === MIXED) return "Snöblandat regn";
  if (code === MIXED_THUNDER) return "Åska med snöblandat regn";
  if (code === SNOW_THUNDER) return "Åskväder med snö";
  if (code === 95) return "Åskväder";
  if ([96, 99].includes(code)) return "Åskväder med hagel";
  return "Okänt";
};

// Returns glow effect based on feels-like vs actual temperature difference — dark text with colored glow
const getFeelsLikeStyle = (feelsLike: number, actual: number): string => {
  const diff = feelsLike - actual;
  const base = 'text-foreground';
  
  if (diff <= -8) return `${base} [text-shadow:0_0_20px_rgba(96,165,250,1),0_0_40px_rgba(96,165,250,0.8),0_0_60px_rgba(59,130,246,0.5),0_0_80px_rgba(59,130,246,0.3)]`;
  if (diff <= -5) return `${base} [text-shadow:0_0_16px_rgba(96,165,250,0.9),0_0_32px_rgba(96,165,250,0.7),0_0_50px_rgba(59,130,246,0.4)]`;
  if (diff <= -3) return `${base} [text-shadow:0_0_12px_rgba(14,165,233,0.85),0_0_28px_rgba(14,165,233,0.6),0_0_40px_rgba(14,165,233,0.3)]`;
  if (diff <= -1) return `${base} [text-shadow:0_0_10px_rgba(8,145,178,0.8),0_0_22px_rgba(8,145,178,0.5),0_0_34px_rgba(8,145,178,0.3)]`;
  if (diff >= 8) return `${base} [text-shadow:0_0_20px_rgba(239,68,68,1),0_0_40px_rgba(239,68,68,0.8),0_0_60px_rgba(239,68,68,0.5),0_0_80px_rgba(239,68,68,0.3)]`;
  if (diff >= 5) return `${base} [text-shadow:0_0_16px_rgba(249,115,22,0.9),0_0_32px_rgba(249,115,22,0.7),0_0_50px_rgba(249,115,22,0.4)]`;
  if (diff >= 3) return `${base} [text-shadow:0_0_12px_rgba(245,158,11,0.85),0_0_28px_rgba(245,158,11,0.6),0_0_40px_rgba(245,158,11,0.3)]`;
  if (diff >= 1) return `${base} [text-shadow:0_0_10px_rgba(202,138,4,0.8),0_0_22px_rgba(202,138,4,0.5),0_0_34px_rgba(202,138,4,0.3)]`;
  return base;
};

const isClearWeather = (code: number): boolean => code >= 0 && code <= 2;

type WeatherFx = 'sun' | 'moon' | 'partly-cloudy' | 'night-cloudy' | 'clouds' | 'rain' | 'snow' | 'mixed' | 'hail';

export const getWeatherFx = (code: number, isAfterSunset: boolean): WeatherFx => {
  if (code === MIXED || code === MIXED_THUNDER) return 'mixed';
  if ([71, 73, 75, 77, 85, 86, SNOW_THUNDER].includes(code)) return 'snow';
  if ([96, 99].includes(code)) return 'hail';
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95].includes(code)) return 'rain';
  if (code === 3 || code === 45 || code === 48) return 'clouds';
  if (code === 2) return isAfterSunset ? 'night-cloudy' : 'partly-cloudy';
  if (isClearWeather(code)) return isAfterSunset ? 'moon' : 'sun';
  return 'clouds';
};

type IconRect = { left: number; right: number; top: number; bottom: number };

// The measured box is the visible motif, not the padded source-image square.
export const WEATHER_PNG_SCALE = 1;

export const getWeatherPngPath = (code: number, isAfterSunset: boolean): string | null => {
  const path = (name: string) => `/weather-icons/${name}.png`;
  if ([95, 96, 99, MIXED_THUNDER, SNOW_THUNDER].includes(code)) return path('08-aska');
  if (code === MIXED) return path('06-snoblandat-regn');
  if ([71, 73, 75, 77, 85, 86].includes(code)) return path('05-sno');
  if ([65, 67, 82].includes(code)) return path('07-kraftigt-regn');
  if ([51, 53, 55, 56, 57, 61, 63, 66, 80, 81].includes(code)) return path('04-regn');
  if ([3, 45, 48].includes(code)) return path('03-mulet');
  // The PNG collection has no night or standalone hail image; retain the SVG.
  if (isAfterSunset && isClearWeather(code)) return null;
  if (code === 2) return path('02-delvis-molnigt');
  if (code === 0 || code === 1) return path('01-sol');
  return null;
};

// Every text fragment is an obstacle, not the union of differently aligned lines.
// A centred rectangle collides only when BOTH axes overlap the expanded obstacle.
// Two successive 15% increases, bounded by the actual collision-free space.
// Keep the same anchor and never paint over actual glyphs.
export const WEATHER_ICON_GROW = 1.15 * 1.15;
export const WEATHER_TEXT_CLEARANCE = 2;

export const measureWeatherIcon = (bounds: IconRect, x: number, y: number, text: IconRect[], maxWidth: number, aspect = 1) => {
  const ratio = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const high = Math.max(0, Math.min(maxWidth,
    2 * Math.min(x - bounds.left, bounds.right - x),
    2 * Math.min(y - bounds.top, bounds.bottom - y) * ratio));
  // Test only text in this candidate's vertical band. A long description below
  // the motif cannot restrict its horizontal gap. Preserve the motif's ratio.
  const search = (clearance: number) => {
    let low = 0;
    let ceiling = high;
    for (let i = 0; i < 32; i++) {
      const width = (low + ceiling) / 2;
      const halfHeight = width / ratio / 2;
      const collision = text.some(rect =>
        y - halfHeight < rect.bottom + clearance && y + halfHeight > rect.top - clearance &&
        x - width / 2 < rect.right + clearance && x + width / 2 > rect.left - clearance);
      if (collision) ceiling = width;
      else low = width;
    }
    return low;
  };
  const base = search(5.5);
  const grown = search(WEATHER_TEXT_CLEARANCE);
  const width = Math.floor(Math.min(base * WEATHER_ICON_GROW, grown) * 100) / 100;
  return { width, height: width / ratio };
};

export const getWeatherAlphaBounds = (pixels: Uint8ClampedArray, width: number, height: number) => {
  let left = width, right = -1, top = height, bottom = -1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    // Ignore nearly invisible export noise, not rain/snow or soft visible edges.
    if (pixels[(y * width + x) * 4 + 3] <= 8) continue;
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (right < left) return null;
  return { left: Math.max(0, left - 2), top: Math.max(0, top - 2),
    right: Math.min(width, right + 3), bottom: Math.min(height, bottom + 3) };
};

// One stationary, measured container for every condition. Its square stays clear
// of text; tighter gaps use a fuller rectangular illustration at the same anchor.
const FaintWeatherIcon = ({ fx, pngPath, compact, large, cardRef }: {
  fx: WeatherFx; compact: boolean; large: boolean;
  pngPath: string | null;
  cardRef: React.RefObject<HTMLDivElement>;
}) => {
  const iconRef = useRef<HTMLDivElement>(null);
  const drawingRef = useRef<SVGGElement>(null);
  const gradientId = useId().replace(/:/g, '');
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [loadedPng, setLoadedPng] = useState<{ path: string; src: string; aspect: number } | null>(null);
  const [svgBox, setSvgBox] = useState({ x: 0, y: 0, width: 64, height: 64 });
  const [failedPng, setFailedPng] = useState<string | null>(null);
  const showPng = pngPath !== null && loadedPng?.path === pngPath && failedPng !== pngPath;
  useEffect(() => {
    if (!pngPath) return;
    let disposed = false;
    const image = new Image();
    image.onload = () => {
      if (disposed) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context) throw new Error('No image context');
        context.drawImage(image, 0, 0);
        const crop = getWeatherAlphaBounds(context.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
        if (!crop) throw new Error('Empty icon');
        const width = crop.right - crop.left, height = crop.bottom - crop.top;
        canvas.width = width; canvas.height = height;
        context.drawImage(image, crop.left, crop.top, width, height, 0, 0, width, height);
        setLoadedPng({ path: pngPath, src: canvas.toDataURL('image/png'), aspect: width / height });
      } catch {
        setFailedPng(pngPath);
      }
    };
    image.onerror = () => { if (!disposed) setFailedPng(pngPath); };
    image.src = pngPath;
    return () => { disposed = true; };
  }, [pngPath]);
  useEffect(() => {
    const card = cardRef.current;
    const icon = iconRef.current;
    if (!card || !icon) return;
    let disposed = false;
    let frame = 0;
    const measure = () => {
      if (disposed) return;
      const bounds = card.getBoundingClientRect();
      // Read the fixed CSS anchor, never the changing icon's dimensions.
      const x = bounds.left + card.clientLeft + card.clientWidth / 2;
      const y = bounds.top + card.clientTop + card.clientHeight * (compact ? 0.38 : 0.35) - 4 * 96 / 25.4;
      const text: IconRect[] = [];
      const textContext = document.createElement('canvas').getContext('2d');
      card.querySelectorAll('[data-weather-forecast] p, [data-weather-suntimes]').forEach(element => {
        if (element.matches('p') && textContext) {
          const style = getComputedStyle(element);
          textContext.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
          const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
          let node = walker.nextNode();
          while (node) {
            const range = document.createRange();
            range.selectNodeContents(node);
            const metrics = textContext.measureText(node.textContent || '');
            for (const rect of Array.from(range.getClientRects())) {
              if (rect.width <= 0 || rect.height <= 0) continue;
              // Range boxes include large unused font ascent/descent regions.
              // Protect actual glyph bounds (including italic overhang), not
              // that empty leading above/below the heading or temperature.
              const ascent = metrics.fontBoundingBoxAscent;
              text.push(Number.isFinite(ascent) ? {
                left: rect.left - Math.max(0, metrics.actualBoundingBoxLeft),
                right: rect.right + Math.max(0, metrics.actualBoundingBoxRight - metrics.width),
                top: rect.top + ascent - metrics.actualBoundingBoxAscent,
                bottom: rect.top + ascent + metrics.actualBoundingBoxDescent,
              } : rect);
            }
            node = walker.nextNode();
          }
        } else text.push(element.getBoundingClientRect());
      });
      const drawing = drawingRef.current?.getBBox();
      const box = drawing && drawing.width > 0 ? {
        x: drawing.x - 2.5, y: drawing.y - 2.5,
        width: drawing.width + 5, height: drawing.height + 5,
      } : { x: 0, y: 0, width: 64, height: 64 };
      setSvgBox(previous => previous.x === box.x && previous.y === box.y && previous.width === box.width && previous.height === box.height ? previous : box);
      const aspect = showPng && loadedPng ? loadedPng.aspect : box.width / box.height;
      const next = measureWeatherIcon(bounds, x, y, text, card.clientWidth, aspect);
      setSize(previous => Math.abs(previous.width - next.width) < 0.001 && Math.abs(previous.height - next.height) < 0.001 ? previous : next);
    };
    const schedule = () => {
      if (disposed) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(card);
    card.querySelectorAll('[data-weather-forecast] p, [data-weather-suntimes]').forEach(element => observer.observe(element));
    // Watch text/row insertion too: sun times may arrive after the first measure.
    // Icon size changes only style attributes, which are deliberately not observed.
    const mutations = new MutationObserver(schedule);
    mutations.observe(card, { childList: true, characterData: true, subtree: true });
    window.addEventListener('resize', schedule);
    schedule();
    document.fonts.ready.then(schedule);
    return () => { disposed = true; cancelAnimationFrame(frame); observer.disconnect(); mutations.disconnect(); window.removeEventListener('resize', schedule); };
  }, [cardRef, compact, large, fx, showPng, loadedPng]);

  const snow = fx === 'snow' || fx === 'mixed';
  const rain = fx === 'rain' || fx === 'mixed';
  const celestial = fx === 'sun' || fx === 'moon';
  const partly = fx === 'partly-cloudy' || fx === 'night-cloudy';
  const moon = fx === 'moon' || fx === 'night-cloudy';
  return (
    <div ref={iconRef} data-weather-icon={fx} aria-hidden="true"
      className="weather-symbol absolute pointer-events-none -translate-x-1/2 -translate-y-1/2"
      style={{ left: '50%', top: compact ? 'calc(38% - 4mm)' : 'calc(35% - 4mm)', width: size.width, height: size.height, visibility: Math.min(size.width, size.height) < 12 ? 'hidden' : 'visible' }}>
      <style>{`
        .weather-symbol { --weather-sun: 46 100% 65%; --weather-sun-warm: 32 98% 52%; --weather-sun-edge: 30 90% 40%; --weather-cloud: 211 22% 45%; --weather-cloud-fill: 210 35% 99%; --weather-cloud-shade: 212 30% 79%; --weather-rain: 205 95% 54%; --weather-rain-edge: 210 88% 36%; --weather-snow: 194 100% 88%; --weather-snow-edge: 203 76% 43%; --weather-moon: 48 100% 85%; --weather-moon-shade: 39 80% 62%; }
        .weather-symbol svg { display: block; width: 100%; height: 100%; }
      `}</style>
      {showPng && loadedPng && <img
        key={pngPath} src={loadedPng.src} alt="" draggable={false}
        className="absolute inset-0 w-full h-full object-contain"
        style={{ visibility: showPng ? 'inherit' : 'hidden' }}
        onError={() => { setLoadedPng(null); setFailedPng(pngPath); }}
      />}
      <svg style={{ visibility: showPng ? 'hidden' : 'inherit' }} viewBox={`${svgBox.x} ${svgBox.y} ${svgBox.width} ${svgBox.height}`} preserveAspectRatio="xMidYMid meet" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <linearGradient id={`${gradientId}-sun`} x1="0" y1="0" x2="0.8" y2="1">
            <stop stopColor="hsl(var(--weather-sun))" /><stop offset="1" stopColor="hsl(var(--weather-sun-warm))" />
          </linearGradient>
          <linearGradient id={`${gradientId}-cloud`} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="hsl(var(--weather-cloud-fill))" /><stop offset="1" stopColor="hsl(var(--weather-cloud-shade))" />
          </linearGradient>
          <linearGradient id={`${gradientId}-moon`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="hsl(var(--weather-moon))" /><stop offset="1" stopColor="hsl(var(--weather-moon-shade))" />
          </linearGradient>
        </defs>
        <g ref={drawingRef}>
        {(celestial || partly) && <g transform={partly ? 'translate(3 -2) scale(.72)' : undefined}>
          {moon ? <path d="M43 7A25 25 0 1 0 57 42C37 47 22 25 43 7Z" fill={`url(#${gradientId}-moon)`} stroke="hsl(var(--weather-sun-edge))" strokeWidth="2.5" /> : <>
            <g stroke="hsl(var(--weather-sun-warm))" strokeWidth="5">
              <path d="M32 4v6 M32 54v6 M4 32h6 M54 32h6 M12 12l4 4 M48 48l4 4 M12 52l4-4 M48 16l4-4" />
            </g>
            <circle cx="32" cy="32" r="18" fill={`url(#${gradientId}-sun)`} stroke="hsl(var(--weather-sun-edge))" strokeWidth="2" />
            <path d="M21 29a12 12 0 0 1 11-9" stroke="hsl(var(--weather-sun))" strokeWidth="3" />
          </>}
        </g>}
        {!celestial && <>
          <path d={fx === 'clouds' || partly ? 'M16 53h33a12 12 0 0 0 1-24 17 17 0 0 0-32-4 14 14 0 0 0-2 28Z' : 'M15 36h34a11 11 0 0 0 1-22 17 17 0 0 0-32-3 13 13 0 0 0-3 25Z'}
            fill={`url(#${gradientId}-cloud)`} stroke="hsl(var(--weather-cloud))" strokeWidth="2.5" />
          <path d={fx === 'clouds' || partly ? 'M22 29c3-7 14-9 20-2' : 'M22 15c3-7 14-9 20-2'} stroke="hsl(var(--weather-cloud-fill))" strokeWidth="3" />
          {rain && <g fill="hsl(var(--weather-rain))" stroke="hsl(var(--weather-rain-edge))" strokeWidth="1.5">
            {(fx === 'mixed' ? [17, 28] : [16, 32, 48]).map(x => <path key={x} d={`M${x + 2} 41c-2 4-7 8-7 12a4 4 0 0 0 8 1c1-4-1-9-1-13Z`} />)}
          </g>}
          {snow && <g stroke="hsl(var(--weather-snow-edge))" strokeWidth="4">
            {(fx === 'mixed' ? [46] : [19, 45]).map(x => <g key={x}>
              <path d={`M${x} 42v16 M${x - 7} 46l14 8 M${x - 7} 54l14-8`} />
              <path d={`M${x} 42v16 M${x - 7} 46l14 8 M${x - 7} 54l14-8`} stroke="hsl(var(--weather-snow))" strokeWidth="2" />
            </g>)}
          </g>}
          {fx === 'hail' && <g fill="hsl(var(--weather-snow))" stroke="hsl(var(--weather-snow-edge))" strokeWidth="2.5">
            <circle cx="16" cy="47" r="4.5" /><circle cx="32" cy="56" r="4.5" /><circle cx="48" cy="47" r="4.5" />
          </g>}
        </>}
        </g>
      </svg>
    </div>
  );
};

const WEATHER_CACHE_KEY = 'weather_cache';

const saveWeatherCache = (data: WeatherData) => {
  try {
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
  } catch {}
};

const loadWeatherCache = (): WeatherData | null => {
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const { data, timestamp } = JSON.parse(raw);
    // Accept cache up to 3 hours old
    if (Date.now() - timestamp < 3 * 60 * 60 * 1000) return data;
    return null;
  } catch { return null; }
};

const LAT = 59.3293;
const LON = 17.9504;

const fetchFromYrNo = async (): Promise<WeatherData> => {
  const res = await fetch(
    `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`,
    { headers: { 'User-Agent': 'AlstenskolanInfoskarm/1.0 github.com/lovable' } }
  );
  if (!res.ok) throw new Error(`YR.no returned ${res.status}`);
  const data = await res.json();
  const timeseries = data.properties.timeseries;

  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(12, 0, 0, 0);

  const findClosest = (target: Date) => timeseries.reduce((best: any, entry: any) => {
    const diff = Math.abs(new Date(entry.time).getTime() - target.getTime());
    const bestDiff = Math.abs(new Date(best.time).getTime() - target.getTime());
    return diff < bestDiff ? entry : best;
  });

  const todayEntry = findClosest(now);
  const tomorrowEntry = findClosest(tomorrow);

  const parseEntry = (entry: any): DayWeather => {
    const instant = entry.data.instant.details;
    const temp = Math.round(instant.air_temperature);
    const wind = instant.wind_speed || 0;
    // Wind chill calculation
    const feelsLike = temp <= 10 && wind > 0
      ? Math.round(13.12 + 0.6215 * instant.air_temperature - 11.37 * Math.pow(wind * 3.6, 0.16) + 0.3965 * instant.air_temperature * Math.pow(wind * 3.6, 0.16))
      : temp;
    // YR.no symbol_code to WMO mapping
    const symbolCode: string = entry.data.next_1_hours?.summary?.symbol_code || entry.data.next_6_hours?.summary?.symbol_code || 'cloudy';
    const wmoCode = yrSymbolToWmo(symbolCode);
    return { temperature: temp, feelsLike, weatherCode: wmoCode, description: getWeatherDescription(wmoCode, temp) };
  };

  return { today: parseEntry(todayEntry), tomorrow: parseEntry(tomorrowEntry) };
};

export const yrSymbolToWmo = (symbol: string): number => {
  const base = symbol.replace(/_day|_night|_polartwilight/g, '');
  if (base.includes('sleet')) return base.includes('thunder') ? MIXED_THUNDER : MIXED;
  if (base.includes('snow') && base.includes('thunder')) return SNOW_THUNDER;
  const map: Record<string, number> = {
    clearsky: 0, fair: 1, partlycloudy: 2, cloudy: 3,
    fog: 45, lightrain: 61, rain: 63, heavyrain: 65,
    lightrainshowers: 80, rainshowers: 80, heavyrainshowers: 82,
    lightsleet: MIXED, sleet: MIXED, heavysleet: MIXED,
    lightsleetshowers: MIXED, sleetshowers: MIXED, heavysleetshowers: MIXED,
    lightsnow: 71, snow: 73, heavysnow: 75,
    lightsnowshowers: 85, snowshowers: 85, heavysnowshowers: 86,
    rainandthunder: 95, heavyrainandthunder: 95,
    sleetandthunder: 95, snowandthunder: 95,
    lightrainshowersandthunder: 95, rainshowersandthunder: 95, heavyrainshowersandthunder: 95,
    lightsleetshowersandthunder: 95, sleetshowersandthunder: 95, heavysleetshowersandthunder: 95,
    lightsnowshowersandthunder: 95, snowshowersandthunder: 95, heavysnowshowersandthunder: 95,
    lightrainandthunder: 95, lightsleetandthunder: 95, lightsnowandthunder: 95,
    heavysleetandthunder: 95, heavysnowandthunder: 95,
  };
  return map[base] ?? 3;
};

export const smhiToWmo = (wsymb2: number): number => {
  const map: Record<number, number> = {
    1: 0, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 45,
    8: 80, 9: 81, 10: 82, 11: 95,
    12: MIXED, 13: MIXED, 14: MIXED,
    15: 85, 16: 85, 17: 86,
    18: 61, 19: 63, 20: 65, 21: 95,
    22: MIXED, 23: MIXED, 24: MIXED,
    25: 71, 26: 73, 27: 75,
  };
  return map[wsymb2] ?? 3;
};

const fetchFromOpenMeteo = async (): Promise<WeatherData> => {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,apparent_temperature,weather_code&hourly=temperature_2m,apparent_temperature,weather_code&timezone=Europe/Stockholm&forecast_days=2`
  );
  const data = await res.json();

  const todayTemp = Math.round(data.current.temperature_2m);
  const todayFeels = Math.round(data.current.apparent_temperature);
  const todayCode = data.current.weather_code;

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(12, 0, 0, 0);
  const tomorrowIdx = data.hourly.time.reduce((best: number, t: string, i: number) => {
    const diff = Math.abs(new Date(t).getTime() - tomorrow.getTime());
    const bestDiff = Math.abs(new Date(data.hourly.time[best]).getTime() - tomorrow.getTime());
    return diff < bestDiff ? i : best;
  }, 0);

  const tomorrowTemp = Math.round(data.hourly.temperature_2m[tomorrowIdx]);
  const tomorrowFeels = Math.round(data.hourly.apparent_temperature[tomorrowIdx]);
  const tomorrowCode = data.hourly.weather_code[tomorrowIdx];

  return {
    today: { temperature: todayTemp, feelsLike: todayFeels, weatherCode: todayCode, description: getWeatherDescription(todayCode, todayTemp) },
    tomorrow: { temperature: tomorrowTemp, feelsLike: tomorrowFeels, weatherCode: tomorrowCode, description: getWeatherDescription(tomorrowCode, tomorrowTemp) },
  };
};

const WeatherCard = ({ compact = false, large = false }: { compact?: boolean; large?: boolean }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [weather, setWeather] = useState<WeatherData | null>(() => loadWeatherCache());
  const [loading, setLoading] = useState(!loadWeatherCache());

  // Tillfälligt testläge: ?regn i adressen tvingar fram regn-vädret i förhandsvisningen.
  // Tas bort när testet är klart. Påverkar inte publicerade skärmar utan parametern.
  const forceRain = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("regn");
  const [isAfterSunset, setIsAfterSunset] = useState(false);
  const [sunsetTime, setSunsetTime] = useState<string | null>(null);
  const [sunriseTime, setSunriseTime] = useState<string | null>(null);
  const navigate = useNavigate();
  const clickCountRef = useRef(0);
  const clickTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Triple-click handler for sun icon - navigates to icon gallery
  const handleSunClick = () => {
    clickCountRef.current += 1;
    if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
    if (clickCountRef.current >= 3) {
      clickCountRef.current = 0;
      navigate("/ikoner");
    } else {
      clickTimeoutRef.current = setTimeout(() => { clickCountRef.current = 0; }, 500);
    }
  };

  // Fetch sun times (sunset + tomorrow's sunrise)
  useEffect(() => {
    const fetchSunTimes = async () => {
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&daily=sunset,sunrise&timezone=Europe/Stockholm&forecast_days=2`
        );
        const data = await response.json();
        if (data.daily) {
          if (data.daily.sunset?.[0]) {
            const timeOnly = data.daily.sunset[0].split("T")[1];
            setSunsetTime(timeOnly);
            const [h, m] = timeOnly.split(":").map(Number);
            const now = new Date();
            const sunsetDate = new Date(now);
            sunsetDate.setHours(h, m, 0, 0);
            setIsAfterSunset(now > sunsetDate);
          }
          if (data.daily.sunrise?.[1]) {
            setSunriseTime(data.daily.sunrise[1].split("T")[1]);
          }
        }
      } catch (error) {
        console.error("Failed to fetch sun times:", error);
      }
    };
    fetchSunTimes();
    const interval = setInterval(fetchSunTimes, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchWeather = async () => {
      // Try YR.no first (most accurate for Nordics)
      try {
        const yrData = await fetchFromYrNo();
        setWeather(yrData);
        saveWeatherCache(yrData);
        console.log("Weather loaded from YR.no");
        setLoading(false);
        return;
      } catch (yrError) {
        console.warn("YR.no failed, trying SMHI:", yrError);
      }

      // Fallback 1: SMHI
      try {
        const response = await fetch(
          `https://opendata-download-metfcst.smhi.se/api/category/pmp3g/version/2/geotype/point/lon/${LON}/lat/${LAT}/data.json`
        );
        const data = await response.json();
        
        const timeSeries = data.timeSeries;
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(12, 0, 0, 0);
        
        const getParam = (entry: any, name: string): number => {
          const param = entry.parameters.find((p: any) => p.name === name);
          return param ? param.values[0] : 0;
        };
        
        const todayEntry = timeSeries.reduce((closest: any, entry: any) => {
          const entryTime = new Date(entry.validTime);
          const closestTime = new Date(closest.validTime);
          return Math.abs(entryTime.getTime() - now.getTime()) < Math.abs(closestTime.getTime() - now.getTime())
            ? entry : closest;
        });
        
        const tomorrowEntry = timeSeries.reduce((closest: any, entry: any) => {
          const entryTime = new Date(entry.validTime);
          const closestTime = new Date(closest.validTime);
          return Math.abs(entryTime.getTime() - tomorrow.getTime()) < Math.abs(closestTime.getTime() - tomorrow.getTime())
            ? entry : closest;
        });
        
        const todayTemp = Math.round(getParam(todayEntry, 't'));
        const todayWsymb = getParam(todayEntry, 'Wsymb2');
        const todayWmo = smhiToWmo(todayWsymb);
        
        const tomorrowTemp = Math.round(getParam(tomorrowEntry, 't'));
        const tomorrowWsymb = getParam(tomorrowEntry, 'Wsymb2');
        const tomorrowWmo = smhiToWmo(tomorrowWsymb);
        
        const calcFeelsLike = (entry: any): number => {
          const t = getParam(entry, 't');
          const ws = getParam(entry, 'ws');
          if (t <= 10 && ws > 0) {
            return Math.round(13.12 + 0.6215 * t - 11.37 * Math.pow(ws * 3.6, 0.16) + 0.3965 * t * Math.pow(ws * 3.6, 0.16));
          }
          return Math.round(t);
        };
        
        const weatherData: WeatherData = {
          today: {
            temperature: todayTemp,
            feelsLike: calcFeelsLike(todayEntry),
            weatherCode: todayWmo,
            description: getWeatherDescription(todayWmo, todayTemp),
          },
          tomorrow: {
            temperature: tomorrowTemp,
            feelsLike: calcFeelsLike(tomorrowEntry),
            weatherCode: tomorrowWmo,
            description: getWeatherDescription(tomorrowWmo, tomorrowTemp),
          },
        };
        
        setWeather(weatherData);
        saveWeatherCache(weatherData);
        console.log("Weather loaded from SMHI");
      } catch (smhiError) {
        console.warn("SMHI failed, trying Open-Meteo:", smhiError);
        
        // Fallback 2: Open-Meteo
        try {
          const fallbackData = await fetchFromOpenMeteo();
          setWeather(fallbackData);
          saveWeatherCache(fallbackData);
          console.log("Weather loaded from Open-Meteo (fallback)");
        } catch (fallbackError) {
          console.error("All weather sources failed:", fallbackError);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <Card className="p-4 2xl:p-6 bg-card/80 backdrop-blur-sm border-border/50 shadow-lg flex items-center justify-center">
        <Cloud className="w-6 h-6 text-muted-foreground animate-pulse" />
      </Card>
    );
  }

  if (!weather) return null;

  const effectiveTodayCode = forceRain ? 63 : weather.today.weatherCode;
  const fx = getWeatherFx(effectiveTodayCode, forceRain ? false : isAfterSunset);
  const showSun = fx === 'sun' || fx === 'partly-cloudy';

  return (
    <Card ref={cardRef} className={`px-3 pt-0 pb-3 2xl:px-4 2xl:pt-0 2xl:pb-4 backdrop-blur-sm border-border/50 shadow-lg h-full relative overflow-hidden ${showSun ? 'bg-gradient-to-br from-amber-50/80 via-card/80 to-card/80' : fx === 'rain' || fx === 'snow' ? 'bg-gradient-to-br from-slate-200/70 via-card/80 to-card/80' : 'bg-card/80'}`}>
      <FaintWeatherIcon fx={fx} pngPath={getWeatherPngPath(effectiveTodayCode, forceRain ? false : isAfterSunset)} compact={compact} large={large} cardRef={cardRef} />
      <div data-weather-forecast className={`flex items-start justify-center relative z-10 ${compact ? 'gap-4 2xl:gap-8' : 'gap-12 2xl:gap-16'}`} style={{ marginTop: '-1mm' }}>
        {/* Today's weather */}
        <div className="flex items-center gap-2">
          <div className="text-center leading-[1.15]">
            <p className={`${compact ? 'text-[2rem] 2xl:text-[2.75rem]' : large ? 'text-[2.75rem] 2xl:text-[3.8rem]' : 'text-[2.5rem] 2xl:text-[3.5rem]'} text-foreground font-bold leading-[1.15]`} style={compact ? { marginBottom: '2mm' } : undefined}>Idag</p>
            <p className={`${compact ? 'text-[2rem] 2xl:text-[2.75rem]' : large ? 'text-[2.75rem] 2xl:text-[3.8rem]' : 'text-[2.5rem] 2xl:text-[3.5rem]'} font-bold text-foreground leading-[1.15]`} style={compact ? { marginBottom: '2mm' } : undefined}>
              {weather.today.temperature}°C
            </p>
            <p className={`${compact ? 'text-[1.1rem] 2xl:text-[1.55rem]' : large ? 'text-[1.65rem] 2xl:text-[2.25rem]' : 'text-[1.5rem] 2xl:text-[2.1rem]'} font-extrabold italic leading-[1.15] whitespace-nowrap ${!forceRain && !isAfterSunset && isClearWeather(weather.today.weatherCode) ? 'bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]' : 'text-foreground'}`} style={compact ? { marginBottom: '2mm' } : undefined}>
              {forceRain ? 'Regn' : weather.today.description}
            </p>
            <p className={`${compact ? 'text-[1rem] 2xl:text-[1.35rem]' : large ? 'text-[1.5rem] 2xl:text-[2.05rem]' : 'text-[1.36rem] 2xl:text-[1.92rem]'} font-extrabold italic leading-[1.15] whitespace-nowrap ${getFeelsLikeStyle(weather.today.feelsLike, weather.today.temperature)}`} style={{ marginTop: '-0.5mm', marginBottom: compact ? '2.5mm' : '0.5mm' }}>
              Känns som {weather.today.feelsLike}°
            </p>
          </div>
        </div>




        {/* Tomorrow's weather */}
        <div className="flex items-center gap-2">
          <div className="text-center leading-[1.15]">
            <p className={`${compact ? 'text-[2rem] 2xl:text-[2.75rem]' : large ? 'text-[2.75rem] 2xl:text-[3.8rem]' : 'text-[2.5rem] 2xl:text-[3.5rem]'} text-foreground font-bold leading-[1.15]`} style={compact ? { marginBottom: '2mm' } : undefined}>Imorgon</p>
            <p className={`${compact ? 'text-[2rem] 2xl:text-[2.75rem]' : large ? 'text-[2.75rem] 2xl:text-[3.8rem]' : 'text-[2.5rem] 2xl:text-[3.5rem]'} font-bold text-foreground leading-[1.15]`} style={compact ? { marginBottom: '2mm' } : undefined}>
              {weather.tomorrow.temperature}°C
            </p>
            <p className={`${compact ? 'text-[1.1rem] 2xl:text-[1.55rem]' : large ? 'text-[1.65rem] 2xl:text-[2.25rem]' : 'text-[1.5rem] 2xl:text-[2.1rem]'} font-extrabold italic leading-[1.15] whitespace-nowrap ${isClearWeather(weather.tomorrow.weatherCode) ? 'bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]' : 'text-foreground'}`} style={compact ? { marginBottom: '2mm' } : undefined}>
              {weather.tomorrow.description}
            </p>
            <p className={`${compact ? 'text-[1rem] 2xl:text-[1.35rem]' : large ? 'text-[1.5rem] 2xl:text-[2.05rem]' : 'text-[1.36rem] 2xl:text-[1.92rem]'} font-extrabold italic leading-[1.15] whitespace-nowrap ${getFeelsLikeStyle(weather.tomorrow.feelsLike, weather.tomorrow.temperature)}`} style={{ marginTop: '-0.5mm', marginBottom: compact ? '2.5mm' : '0.5mm' }}>
              Känns som {weather.tomorrow.feelsLike}°
            </p>
          </div>
        </div>
      </div>
      {/* Sun time display */}
      {isAfterSunset && sunriseTime ? (
        <div data-weather-suntimes className="flex items-center justify-center gap-2 relative z-10" style={{ marginTop: '1mm' }}>
          <img 
            src={sunsetIcon} 
            alt="Soluppgång"
            className={`${compact ? 'w-[48px] 2xl:w-[66px]' : 'w-[70px] 2xl:w-[92px]'} h-auto rounded-xl cursor-pointer hover:scale-110 transition-transform`}
            onClick={handleSunClick}
          />
          <span className={`${compact ? 'text-[1.2rem] 2xl:text-[1.65rem]' : large ? 'text-[1.85rem] 2xl:text-[2.7rem]' : 'text-[1.7rem] 2xl:text-[2.5rem]'} text-muted-foreground font-semibold flex items-center gap-1.5 whitespace-nowrap`}>
            <span className="font-bold bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]">Solen</span> går <ArrowUp className="w-8 h-8 2xl:w-11 2xl:h-11 text-yellow-500 [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]" strokeWidth={4} style={{ marginTop: '2mm' }} /> <span className="font-semibold underline">{sunriseTime}</span>
          </span>
        </div>
      ) : sunsetTime ? (
        <div data-weather-suntimes className="flex items-center justify-center gap-2 relative z-10" style={{ marginTop: '3mm' }}>
          <img 
            src={sunsetIcon} 
            alt="Solnedgång" 
            className={`${compact ? 'w-[53px] 2xl:w-[73px]' : 'w-[77px] 2xl:w-[102px]'} h-auto rounded-xl cursor-pointer hover:scale-110 transition-transform`}
            onClick={handleSunClick}
          />
          <span className={`${compact ? 'text-[1.2rem] 2xl:text-[1.65rem]' : large ? 'text-[1.85rem] 2xl:text-[2.7rem]' : 'text-[1.7rem] 2xl:text-[2.5rem]'} text-muted-foreground font-semibold flex items-center gap-1.5 whitespace-nowrap`}>
            <span className="font-bold bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]">Solen</span> går <ArrowDown className="w-8 h-8 2xl:w-11 2xl:h-11 text-foreground" strokeWidth={4} style={{ marginTop: '2mm' }} /> <span className="font-semibold underline">{sunsetTime}</span>
          </span>
        </div>
      ) : null}
    </Card>
  );
};

export default WeatherCard;
