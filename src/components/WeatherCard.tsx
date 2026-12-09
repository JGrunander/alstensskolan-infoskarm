
import type { HeaderPrecipitation } from "./SchoolHeaderV4";
import { smhiForecastUrl, parseSmhiSnow } from './smhiSnow.mjs';
import { TodayPrecipGauge } from "./TodayPrecipGauge";
import type { TodayPrecip } from "./todayPrecip.mjs";
import { usePrecipForecast } from "./usePrecipForecast";
import { blendCurrentSources } from './weatherSourceBlend.mjs';
import { tomorrowIconUrl } from './weather-summary/precipIcons.mjs';
import { summaryIconUrl } from "./weather-summary/summaryIcons.mjs";
import "./weather-summary/summaryIcons.css";
import { SCHOOL_LOCATION, weatherForecastUrl, parseWeatherResponse, isWeatherFresh, tomorrowLocalDate } from './weatherQuality.mjs';
import { useRadarNowcast } from './useRadarNowcast';
import { PrecipRiskTile } from "./PrecipRiskTile";
import { useEffect, useState, useRef } from "react";
import { Cloud, ArrowDown, ArrowUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { WindDisplay } from "./WindDisplay";
import sunriseIcon from "@/assets/icons/sunrise.svg";
import sunsetIcon from "@/assets/sunset-icon.png";

interface DayWeather {
  temperature: number;
  feelsLike: number;
  weatherCode: number;
  description: string;
  temperatureMin?: number;
  temperatureMax?: number;
  feelsLikeMin?: number;
  feelsLikeMax?: number;
  forecastSource?: string;
  period?: string;
  periodDate?: string;
  periodDescription?: string;
}

interface WeatherData {
  precipitationToday?: TodayPrecip | null;
  today: DayWeather;
  tomorrow: DayWeather;
  updatedAtMs?: number;
  source?: string;
  currentTypeSource?: string;
  temperatureComparison?: { values: Array<{source:string;temperatureC:number;validAtMs:number}>; spreadC:number|null };
  forecastTime?: string;
  forecastAtMs?: number;
  extras?: Extras;
  location?: {latitude: number; longitude: number};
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
  if (code === 97) return "Kraftigt åskväder";
  if ([96, 99].includes(code)) return "Åskväder med hagel";
  return "Okänt";
};
const isClearWeather = (code: number): boolean => code >= 0 && code <= 2;

// One of the 36 canonical icons in public/weather-icons/v36/, chosen from the
// shared WMO-like code (YR.no, SMHI and Open-Meteo all map into it).
export const getWeatherIconName = (code: number, isNight: boolean): string => {
  if (code === 0) return isNight ? '06_klart_natt' : '01_soligt';
  if (code === 1) return isNight ? '06_klart_natt' : '02_mestadels_klart';
  if (code === 2) return isNight ? '07_delvis_molnigt_natt' : '03_delvis_molnigt';
  const map: Record<number, string> = {
    3: '05_mulet', 45: '09_dimma', 48: '10_frostdimma',
    51: '11_latt_duggregn', 53: '12_duggregn', 55: '13_kraftigt_duggregn',
    56: '14_underkylt_duggregn', 57: '14_underkylt_duggregn',
    61: '15_latt_regn', 63: '16_regn', 65: '17_kraftigt_regn',
    66: '18_underkylt_regn', 67: '18_underkylt_regn',
    71: '22_latt_snofall', 73: '23_snofall', 75: '24_kraftigt_snofall', 77: '25_snokorn',
    80: '19_latta_regnskurar', 81: '20_regnskurar', 82: '21_kraftiga_regnskurar',
    85: '26_latta_snobyar', 86: '27_kraftiga_snobyar',
    95: '31_aska', 96: '34_aska_med_hagel', 99: '34_aska_med_hagel',
    [MIXED]: '28_snoblandat_regn', [MIXED_THUNDER]: '33_aska_med_regn', [SNOW_THUNDER]: '35_aska_med_sno',
  };
  return map[code] ?? '04_molnigt';
};

export const weatherIconUrl = (name: string) => `/weather-icons/v36/${name}.svg`;

const WIND_DIRS = ['N', 'NO', 'O', 'SO', 'S', 'SV', 'V', 'NV'];
export const windDirectionLabel = (deg: number): string => WIND_DIRS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];

// Färgkodning av "Känns som": kallare än temperaturen ger blå chip, varmare ger varm chip, lika ger neutral.
export const feelsLikeChipTone = (feels: number, temp: number): 'colder' | 'warmer' | 'same' =>
  feels < temp ? 'colder' : feels > temp ? 'warmer' : 'same';

// Vindkylningsformeln gäller strikt under +10 °C, men med vind ger den en rimlig
// "känns som"-temperatur upp till +15 °C — utan detta visade rutan samma värde
// som temperaturen (t.ex. 11 °C och känns som 11 °C) och sade ingenting.
export const windChillFeelsLike = (tempC: number, windMs: number): number => {
  if (!(windMs > 0) || tempC > 15) return Math.round(tempC);
  const v = Math.pow(windMs * 3.6, 0.16);
  return Math.round(13.12 + 0.6215 * tempC - 11.37 * v + 0.3965 * tempC * v);
};

export type Nowcast = { text: string; kind: 'rain' | 'snow' | 'none' | 'thunder' };

// 15-minute steps are model forecasts, so times are given as "ca" and in whole quarters.
export const getNowcast = (precip: number[], snow: number[], thunder: boolean): Nowcast => {
  const wet = (i: number) => (precip[i] ?? 0) >= 0.1;
  const isSnow = (i: number) => (snow[i] ?? 0) > 0;
  const steps = precip.slice(0, 4);
  if (thunder && steps.some((_, i) => wet(i))) return { text: wet(0) ? 'Åska pågår' : 'Risk för åska', kind: 'thunder' };
  if (wet(0)) {
    const label = isSnow(0) ? 'Snö' : 'Regn';
    const stop = steps.findIndex((_, i) => !wet(i));
    return { text: stop > 0 ? `${label} slutar om ca ${stop * 15} min` : `${label} nästa timme`, kind: isSnow(0) ? 'snow' : 'rain' };
  }
  const start = steps.findIndex((_, i) => wet(i));
  if (start > 0) {
    const label = isSnow(start) ? 'Snö' : 'Regn';
    return { text: `${label} börjar om ca ${start * 15} min`, kind: isSnow(start) ? 'snow' : 'rain' };
  }
  return { text: 'Uppehåll', kind: 'none' };
};

export type SunDaily = { time: string[]; sunrise: string[]; sunset: string[] };

// Stockholm wall-clock "YYYY-MM-DDTHH:MM" for an instant, independent of the browser's time zone (handles DST).
export const stockholmStamp = (ms: number): string => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Stockholm', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
};

// Open-Meteo returns offset-free Stockholm local strings; compare them as strings against Stockholm "now"
// so the browser's time zone is never involved. Returns null if today's row is missing.
export const getSunState = (daily: SunDaily, nowMs: number): { isNight: boolean; next: 'sunrise' | 'sunset'; time: string | null } | null => {
  const now = stockholmStamp(nowMs);
  const i = daily.time.indexOf(now.slice(0, 10));
  const rise = daily.sunrise[i]?.slice(0, 16);
  const set = daily.sunset[i]?.slice(0, 16);
  if (i < 0 || !rise || !set) return null;
  const hm = (s?: string) => (s && s.length >= 16 ? s.slice(11, 16) : null);
  if (now < rise) return { isNight: true, next: 'sunrise', time: hm(rise) };
  if (now < set) return { isNight: false, next: 'sunset', time: hm(set) };
  return { isNight: true, next: 'sunrise', time: hm(daily.sunrise[i + 1]) };
};

type Extras = { wind: number | null; windRaw?: number; windDir: number; humidity: number };
// Legacy: getNowcast above is kept for older tests only; "Väder 1h framåt" uses usePrecipForecast.

const WEATHER_CACHE_KEY = `weather_v11_schoolday_${SCHOOL_LOCATION.latitude}_${SCHOOL_LOCATION.longitude}`;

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
    // Bound both receipt age and the source forecast time; never revive old symbols.
    if (Date.now() - timestamp < 20 * 60 * 1000 && isWeatherFresh(data?.updatedAtMs, Date.now(), data?.forecastAtMs, data?.source) && data?.location?.latitude === SCHOOL_LOCATION.latitude && data?.location?.longitude === SCHOOL_LOCATION.longitude) return data;
    return null;
  } catch { return null; }
};

const LAT = SCHOOL_LOCATION.latitude;
const LON = SCHOOL_LOCATION.longitude;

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
  return map[wsymb2] ?? -1;
};

const fetchFromOpenMeteo = async (): Promise<WeatherData> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(weatherForecastUrl(), {signal: controller.signal, cache: 'no-store'});
    if (!response.ok) throw new Error('Open-Meteo HTTP ' + response.status);
    const parsed = parseWeatherResponse(await response.json(), Date.now());
    return {
      today: {...parsed.today, description:getWeatherDescription(parsed.today.weatherCode)},
      tomorrow: {...parsed.tomorrow, description:parsed.tomorrow.periodDescription},
      precipitationToday: parsed.precipitationToday, extras: parsed.extras, source: parsed.source,
      updatedAtMs: parsed.receivedAtMs, forecastTime: parsed.forecastTime, forecastAtMs: parsed.forecastAtMs, location: SCHOOL_LOCATION,
    };
  } finally { clearTimeout(timer); }
};
const fetchFromSmhi = async (): Promise<WeatherData> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(smhiForecastUrl(), {signal: controller.signal, cache: 'no-store'});
    if (!response.ok) throw new Error(`SMHI HTTP ${response.status}`);
    const parsed = parseSmhiSnow(await response.json(), Date.now());
    return {...parsed,
      today:{...parsed.today, description:getWeatherDescription(parsed.today.weatherCode)},
      tomorrow:{...parsed.tomorrow, description:getWeatherDescription(parsed.tomorrow.weatherCode)}};
  } finally { clearTimeout(timer); }
};

// Keyless same-origin Cloudflare Worker endpoint for the free MET Norway source.
const fetchFromMet = async (): Promise<any> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch('/api/weather/met', {signal: controller.signal, cache:'no-store'});
    if (!response.ok) return null;
    const data = await response.json();
    return data?.source === 'MET Norway' ? data : null;
  } catch { return null; }
  finally { clearTimeout(timer); }
};

const isThunder = (code: number) => [95, 96, 99, MIXED_THUNDER, SNOW_THUNDER].includes(code);

// Measure intended text sizes against stable space so long weather labels do
// not increase the dashboard row height or push the meal menu off screen.
export const FIT_FLOOR = 0.68; // Räcker för "Åskväder med hagel"; ännu längre ord får radbryta i stället för att klippas

// Krympningen görs alltid i den avsedda storleken: bara så mycket som behövs för
// att få plats, aldrig mer än 1 och aldrig under golvet. Utan mått gäller ingen
// krympning, så en missad mätning aldrig kan göra texten mindre än avsett.
export const fitScale = (need: number, room: number): number =>
  need > 0 && room > 0 ? Math.min(1, Math.max(FIT_FLOOR, room / need)) : 1;

const useFitScale = (intendedEm: number, text: string, room: () => number) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const prevFs = el.style.fontSize;
        const prevWs = el.style.whiteSpace;
        el.style.fontSize = `${intendedEm}em`;
        el.style.whiteSpace = "nowrap";
        const need = el.getBoundingClientRect().width;
        el.style.fontSize = prevFs;
        el.style.whiteSpace = prevWs;
        const next = fitScale(need, room());
        setScale((s) => (Math.abs(s - next) < 0.005 ? s : next));
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    const card = el.closest("[data-weather-card]");
    if (card) ro.observe(card);
    const area = el.closest("[data-weather-fit-area]");
    if (area) ro.observe(area);
    let disposed = false;
    document.fonts.ready.then(() => { if (!disposed) measure(); });
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [intendedEm, text]);
  return { ref, scale };
};

function formatPeriodLines(description: string) {
  const lines = description.split("\n");
  const lastMorningWeather = lines[0].split(", sedan ").pop()?.replace(/^Förm: /, "").toLowerCase();
  if (lastMorningWeather === "duggregn" && lines[1]) {
    lines[1] = lines[1]
      .replace(/^Efterm: Tidvis duggregn(?=,|$)/, "Efterm: Fortsätter tidvis")
      .replace(/^Efterm: Duggregn(?=,|$)/, "Efterm: Fortsätter");
  }
  const transitions = lines.map(line => line.indexOf(", sedan "));
  const longest = lines.reduce((best, line, index) =>
    transitions[index] >= 0 && (best < 0 || line.length > lines[best].length) ? index : best, -1);
  if (longest >= 0) lines[longest] = lines[longest].replace(", sedan ", "\nsedan ");
  return lines.join("\n");
}

const DayColumn = ({ label, day, icon, onIconClick, precipitation, nowMs, large = false }: { large?: boolean; label: string; day: DayWeather; icon: string; onIconClick?: () => void; precipitation?: TodayPrecip | null; nowMs?: number }) => {
  // Use realistic, independent targets. Oversized nested em values previously
  // forced the height fitter to shrink the entire stack, including temperature.
  const descriptionEm = day.period ? (large ? 2.5875 : 2.185) : (large ? 2.25 : 1.9);
  const feelsEm = large ? 2.268 : 1.953; // Further 5% increase; existing width and height fitting stays unchanged.
  const colRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);
  const rowRef = useRef<HTMLDivElement | null>(null);
  const [heightScale, setHeightScale] = useState(1);
  // Measure an unfitted copy against the stable remaining row. The day label
  // and sun row keep their space; the full text stack, including chip padding,
  // must fit above the divider without changing the outer card geometry.
  useEffect(() => {
    const row = rowRef.current;
    const text = textRef.current;
    if (!row || !text) return;
    let frame = 0;
    let disposed = false;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const base = parseFloat(getComputedStyle(row).fontSize);
        const copy = text.cloneNode(true) as HTMLDivElement;
        Object.assign(copy.style, {
          position: "absolute", visibility: "hidden", pointerEvents: "none",
          width: `${text.clientWidth}px`, fontSize: `${base}px`,
          height: "auto", flex: "none",
        });
        // Reset horizontal fitting too, so it cannot feed back into height.
        (copy.children[0] as HTMLElement).style.fontSize = day.period ? '3.5em' : '4.7em';
        (copy.children[1] as HTMLElement).style.fontSize = `${descriptionEm}em`;
        (copy.children[2] as HTMLElement).style.fontSize = `${feelsEm}em`;
        row.appendChild(copy);
        const need = copy.getBoundingClientRect().height;
        copy.remove();
        const room = row.clientHeight - base * 0.35;
        const next = need > 0 && room > 0 ? Math.min(1, room / need) : 1;
        setHeightScale(previous => Math.abs(previous - next) < 0.002 ? previous : next);
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    measure();
    document.fonts.ready.then(() => { if (!disposed) measure(); });
    return () => { disposed = true; cancelAnimationFrame(frame); observer.disconnect(); };
  }, [day.temperature, day.feelsLike, day.temperatureMin, day.temperatureMax, day.feelsLikeMin, day.feelsLikeMax, day.periodDescription, day.description, descriptionEm, feelsEm]);
  // Utrymmet från textkolumnens vänsterkant till kolonnens högerkant.
  const room = () => {
    const txt = textRef.current;
    return txt ? txt.clientWidth - 2 : 0;
  };
  const description = day.periodDescription ? formatPeriodLines(day.periodDescription) : weatherDisplayText(day.description);
  const range = (min: number, max: number) => min === max ? String(min) : `${min}–${max}`;
  const temperatureText = `${day.temperatureMin !== undefined && day.temperatureMax !== undefined ? range(day.temperatureMin, day.temperatureMax) : day.temperature}°C`;
  const tomorrowFeelsValue = day.feelsLikeMin !== undefined && day.feelsLikeMax !== undefined
    ? (day.feelsLikeMin === day.feelsLikeMax ? String(day.feelsLikeMin) : `${day.feelsLikeMin} till ${day.feelsLikeMax}`)
    : String(day.feelsLike);
  const feelsText = day.period ? `Känns som ${tomorrowFeelsValue}°` : `Känns som ${day.feelsLike}°`;
  const temperatureEm = day.period ? 3.5 : 4.7;
  const temperature = useFitScale(temperatureEm, temperatureText, room);
  const desc = useFitScale(descriptionEm, description, room);
  const feels = useFitScale(feelsEm, feelsText, room);
  return (
    <div ref={colRef} className="weather-summary-v2 relative flex-1 min-w-0 flex flex-col items-center">
      {label === "Nu" && Math.abs(day.temperature) > 1 && <TodayPrecipGauge data={precipitation} nowMs={nowMs ?? Date.now()} />}
      <span style={{ fontSize: day.period ? "1.94964em" : "2.43705em" }} className="shrink-0 rounded-full px-[0.8em] py-[0.15em] font-bold leading-tight whitespace-nowrap text-[hsl(var(--weather-ink))] bg-[hsl(var(--weather-chip))]">{label}{day.period && <span className="ml-[0.4em]">07:00–18:00</span>}</span>
      <div ref={rowRef} className="weather-summary-v2__row flex items-center justify-center w-full min-w-0 min-h-0 mt-[0.05em] flex-1 pb-[0.35em]">
        <img src={icon} alt="" onClick={onIconClick} className="weather-summary-v2__icon" />
        <div ref={textRef} data-weather-fit-area style={{ fontSize: `${heightScale}em` }} className="min-w-0 flex-1 flex flex-col items-center text-center">
          <span ref={temperature.ref} style={{ fontSize: `${temperatureEm * temperature.scale}em` }} className="font-extrabold leading-none tracking-tight whitespace-nowrap text-[hsl(var(--weather-ink))]">{temperatureText}</span>
          <span ref={desc.ref} title={day.description} style={{ fontSize: `${descriptionEm * desc.scale}em` }} className="text-[2.222em] font-bold leading-tight text-[hsl(var(--weather-ink))] mt-[0.05em] whitespace-nowrap">{description.split("\n").map((line, index) => <span key={index} className="block">{line}</span>)}</span>
          <span ref={feels.ref} style={{ fontSize: `${feelsEm * feels.scale}em` }} className={`rounded-full px-[0.35em] py-[0.04em] font-semibold mt-[0.03em] text-[2.099em] whitespace-nowrap text-[hsl(var(--weather-ink))] ${feelsLikeChipTone(day.feelsLike, day.temperature) === 'colder' ? 'bg-[hsl(var(--weather-chip-colder))]' : feelsLikeChipTone(day.feelsLike, day.temperature) === 'warmer' ? 'bg-[hsl(var(--weather-chip-warmer))]' : 'bg-[hsl(var(--weather-chip))]'}`}>{feelsText}</span>
        </div>
      </div>
    </div>
  );
};

// De tre nedersta rutornas texter är 15 % större än tidigare: rubrik 1.64→1.886em
// och nederbördstatus 1.62→1.863→2.142em. Rubrik och status mäts i sin avsedda
// storlek och krymps bara om de inte ryms på en rad — aldrig under FIT_FLOOR —
// så "Väder 1h framåt" varken radbryts eller klipps.
const TILE_TITLE_EM = 2.17833;
// Presentation only: retain the original forecast/status in data and accessible titles.
export const weatherDisplayText = (text: string): string => text
  .replace('Åska med snöblandat regn', 'Åska, regn/snö')
  .replace('Åskväder med hagel', 'Åska med hagel')
  .replace('Åskväder med snö', 'Åska med snö')
  .replace('Underkylt duggregn', 'Underkylt regn');
export const nowcastDisplayText = (text: string): string => text
  .replace(' börjar om ca ', ' om ca ')
  .replace(' slutar om ca ', ' slutar ca ')
  // Rubriken säger redan "1h framåt"; korta bara den visade texten så den ryms.
  .replace(' nästa timme', '')
  .replace(' väntas inom ca ', ' inom ca ')
  .replace(' i timprognosen', ' (timprognos)');
const Tile = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const isWind = title === 'Vind';
  const titleEm = isWind ? 2.26875 : TILE_TITLE_EM;
  const tileRef = useRef<HTMLDivElement | null>(null);
  const room = () => {
    const el = tileRef.current;
    if (!el) return 0;
    const style = getComputedStyle(el);
    return el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 2;
  };
  const fit = useFitScale(titleEm, title, room);
  return (
    <div ref={tileRef} data-weather-tile data-weather-fit-area className={`${isWind ? 'weather-wind-tile relative' : ''} min-w-0 min-h-0 rounded-[0.5em] bg-[hsl(var(--weather-tile))] px-[0.5em] py-[0.2em] flex flex-col items-center`}>
      <div style={isWind ? {height:'2.55em',width:'100%',position:'absolute',top:'0.2em',left:0,pointerEvents:'none'} : {height:'2.36775em'}} className="w-full shrink-0 flex justify-center items-start">
        <span ref={fit.ref} style={{ fontSize: `${titleEm * fit.scale}em`, fontFamily: 'inherit' }} className={`text-[1.886em] font-extrabold leading-tight text-[hsl(var(--weather-ink))] block text-center whitespace-nowrap shrink-0`}>{title}</span>
      </div>
      <div data-weather-tile-content className={`w-full flex items-center justify-center gap-[0.4em] flex-1 min-w-0 min-h-0 ${isWind ? '' : 'mt-[0.15em]'}`}>{children}</div>
    </div>
  );
};

// Mäter nederbördstexten mot den fria bredden efter ikonen så t.ex.
// "Regn börjar om ca 15 min" krymps i stället för att radbrytas eller klippas.
const NOWCAST_EM = 2.47401;
const NowcastText = ({ text, active }: { text: string; active: boolean }) => {
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const room = () => {
    const el = wrapRef.current;
    const tile = el?.closest("[data-weather-tile]");
    if (!el || !tile) return 0;
    const group = el.parentElement;
    const icon = group?.firstElementChild;
    if (!group || !icon) return 0;
    return group.clientWidth - icon.getBoundingClientRect().width - parseFloat(getComputedStyle(group).columnGap) - 2;
  };
  const displayText = nowcastDisplayText(text);
  const fit = useFitScale(NOWCAST_EM, displayText, room);
  return (
    <span title={text} ref={(n) => { wrapRef.current = n; fit.ref.current = n; }} style={{ fontSize: `${NOWCAST_EM * fit.scale}em` }} className={`text-[2.142em] font-bold leading-tight min-w-0 shrink-0 whitespace-nowrap ${active ? 'text-[hsl(var(--weather-precip))]' : 'text-[hsl(var(--weather-ink))]'}`}>{displayText}</span>
  );
};


// Outdoor relative humidity: neutral blue 0–100 scale, with a genuinely data-driven needle.
// Deliberately no indoor comfort or good/bad humidity labels.
// A compact outdoor-humidity semicircle, visually distinct from the wind compass.
// Its scale is 0–100%; omit outside labels and keep the numeric value alongside.
const HumidityIcon = ({ value }: { value?: number }) => {
  const valid = typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
  const percent = valid ? value : 0;
  const angle = Math.PI * (1 - percent / 100);
  const cx = 60, cy = 67;
  const tipX = cx + 40 * Math.cos(angle), tipY = cy - 40 * Math.sin(angle);
  const ticks = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (1 - i / 8);
    const x1 = cx + 46 * Math.cos(a), y1 = cy - 46 * Math.sin(a);
    const x2 = cx + 52 * Math.cos(a), y2 = cy - 52 * Math.sin(a);
    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f5fcff" strokeWidth="2.3" strokeLinecap="round" />;
  });
  return <svg viewBox="0 0 120 82" className="w-[7em] h-[4.78em] max-w-[45%] shrink min-w-0" role="img"
    aria-label={valid ? `Luftfuktighet utomhus ${Math.round(percent)} procent` : 'Luftfuktighet saknas'}>
    <defs><linearGradient id="humidity-blue-scale" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stopColor="#bcecff" />
      <stop offset="55%" stopColor="#159fec" />
      <stop offset="100%" stopColor="#0653ac" />
    </linearGradient></defs>
    <path d="M 12 67 A 48 48 0 0 1 108 67" stroke="#d5e7df" strokeWidth="19" fill="none" strokeLinecap="round" />
    <path d="M 12 67 A 48 48 0 0 1 108 67" stroke="url(#humidity-blue-scale)" strokeWidth="16" fill="none" strokeLinecap="round" />
    {ticks}
    {valid && <>
      <line x1={cx} y1={cy} x2={tipX} y2={tipY} stroke="#df2634" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="6.5" fill="#34434b" stroke="#f4fafb" strokeWidth="1.7" />
    </>}
  </svg>;
};

const SNOW_WEATHER_CODES = new Set([71, 73, 75, 77, 85, 86, SNOW_THUNDER]);
function headerPrecipitation(today?: DayWeather): HeaderPrecipitation {
  if (!today || !Number.isFinite(today.temperature) || today.temperature >= -1) return "none";
  return SNOW_WEATHER_CODES.has(today.weatherCode) ? "snow" : "none";
}

const WeatherCard = ({ compact = false, large = false, onPrecipitationNowChange }: {
  compact?: boolean;
  large?: boolean;
  onPrecipitationNowChange?: (precipitation: HeaderPrecipitation) => void;
}) => {
  const [weather, setWeather] = useState<WeatherData | null>(() => loadWeatherCache());
  const [hasCurrentResponse, setHasCurrentResponse] = useState(false);
  const [loading, setLoading] = useState(!loadWeatherCache());
  const [extras, setExtras] = useState<Extras | null>(() => loadWeatherCache()?.extras ?? null);

  const [sunDaily, setSunDaily] = useState<SunDaily | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => { const t=setInterval(()=>setNowMs(Date.now()),30000); return ()=>clearInterval(t); }, []);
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

  useEffect(() => {
    const fetchSunTimes = async () => {
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&daily=sunset,sunrise&timezone=Europe/Stockholm&forecast_days=3`
        );
        if (!response.ok) throw new Error(`Open-Meteo sun ${response.status}`);
        const data = await response.json();
        const d = data.daily;
        // Keep the last valid data when the response is incomplete.
        if (Array.isArray(d?.time) && Array.isArray(d?.sunrise) && Array.isArray(d?.sunset)) {
          setSunDaily({ time: d.time, sunrise: d.sunrise, sunset: d.sunset });
        }
      } catch (error) {
        console.error("Failed to fetch sun times:", error);
      }
      setNowMs(Date.now());
    };
    fetchSunTimes();
    const interval = setInterval(fetchSunTimes, 6 * 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let disposed = false, busy = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const fetchWeather = async () => {
      if (disposed || busy) return;
      busy = true;
      let result: WeatherData | null = null;
      // Compare independent providers even when Open-Meteo succeeds. A fresh,
      // explicit MET/SMHI snow classification can correct the NU type. Temperatures
      // are retained by source for diagnostics; main temperature is not guessed.
      const [open, smhi, met] = await Promise.allSettled([
        fetchFromOpenMeteo(), fetchFromSmhi(), fetchFromMet(),
      ]);
      const main = open.status === 'fulfilled' ? open.value : smhi.status === 'fulfilled' ? smhi.value : null;
      if (main) {
        const smhiData = smhi.status === 'fulfilled' ? smhi.value : null;
        const metData = met.status === 'fulfilled' ? met.value : null;
        result = blendCurrentSources(main, smhiData, metData, Date.now());
        if (result) result.today.description = getWeatherDescription(result.today.weatherCode);
      }
      busy = false;
      if (disposed) return;
      setHasCurrentResponse(Boolean(result));
      if (result) { setWeather(result); saveWeatherCache(result); setExtras(result.extras ?? null); }
      else { if (retryTimer) clearTimeout(retryTimer); retryTimer = setTimeout(fetchWeather, 60000); }
      setLoading(false);
      setNowMs(Date.now());
    };
    fetchWeather();
    const interval = setInterval(fetchWeather, 5 * 60 * 1000);
    const visible = () => { if (!document.hidden) fetchWeather(); };
    document.addEventListener('visibilitychange', visible);
    return () => { disposed = true; clearInterval(interval); if (retryTimer) clearTimeout(retryTimer); document.removeEventListener('visibilitychange', visible); };
  }, []);

  const {risk:forecast, daily} = usePrecipForecast();
  const radar = useRadarNowcast();
  const baseSize = compact ? 'clamp(8px, 0.56vw, 16px)' : large ? 'clamp(9px, 0.74vw, 22px)' : 'clamp(9px, 0.68vw, 20px)';

  const currentWeather = hasCurrentResponse && weather && isWeatherFresh(weather.updatedAtMs, nowMs, weather.forecastAtMs, weather.source) ? weather : null;
  const precipitationNow = headerPrecipitation(loading ? undefined : currentWeather?.today);
  useEffect(() => { onPrecipitationNowChange?.(precipitationNow); }, [onPrecipitationNowChange, precipitationNow]);

  if (loading) {
    return (
      <Card className="p-4 2xl:p-6 bg-card/80 backdrop-blur-sm border-border/50 shadow-lg flex items-center justify-center">
        <Cloud className="w-6 h-6 text-muted-foreground animate-pulse" />
      </Card>
    );
  }

  if (!weather || !currentWeather) {
    return <Card data-weather-card style={{fontSize: baseSize}} className="h-full bg-card/90 border-border/50 shadow-lg flex items-center justify-center p-4" aria-live="polite">
      <div className="w-full h-full flex flex-col min-h-0"><div className="flex-1 flex items-center justify-center text-muted-foreground font-bold text-center">Väderprognos tillfälligt otillgänglig</div><div className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-[0.6em] basis-[36%] shrink-0"><PrecipRiskTile large={large && !compact} forecast={forecast} radar={radar} /><Tile title="Vind"><WindDisplay wind={null} fromDegrees={null} iconSrc={weatherIconUrl("36_vindbyar")} /></Tile><Tile title="Luftfuktighet"><span className="text-muted-foreground">–</span></Tile></div></div>
    </Card>;
  }

  const today: DayWeather = {...weather.today, description:getWeatherDescription(weather.today.weatherCode)};
  const sun = sunDaily ? getSunState(sunDaily, nowMs) : null;
  const todayIcon = summaryIconUrl(today.weatherCode, !!sun?.isNight);
  const tomorrowIsCurrent = weather.tomorrow.periodDate === tomorrowLocalDate(nowMs);
  const tomorrowIcon = tomorrowIconUrl(weather.tomorrow.weatherCode);
  const sunUp = sun?.next === 'sunrise';
  const sunTime = sun?.time ?? null;

  // Everything scales from one font size: em-based layout keeps proportions in 3- and 4-card rows.
  return (
    <Card data-weather-card className="h-full bg-card/90 backdrop-blur-sm border-border/50 shadow-lg overflow-hidden" style={{ fontSize: baseSize }}
      title={`Modellprognos från ${weather.source || 'vädertjänsten'}, hämtad ${new Date(weather.updatedAtMs ?? nowMs).toLocaleTimeString('sv-SE', {timeZone:'Europe/Stockholm',hour:'2-digit',minute:'2-digit'})}. Nu avser aktuell modellprognos; Imorgon avser kl 07–18 svensk tid: temperatur- och känns-som-spann samt en sammanfattande symbol. Nederbörd under delar av perioden anges som tidvis. NU-symbolen följer färsk explicit nederbördstyp från MET Norway i första hand, därefter SMHI vid snö, annars huvudkällan. Radar och risk visas separat. Ingen lokal markobservation. Temperaturjämförelse: ${weather.temperatureComparison?.values?.map(v => `${v.source} ${v.temperatureC}°C`).join(', ') || 'saknas'}. Skillnad: ${weather.temperatureComparison?.spreadC == null ? 'saknas' : `${weather.temperatureComparison.spreadC}°C`}. NU-typkälla: ${weather.currentTypeSource || weather.source || 'okänd'}. MET Norway-väderdata (när tillgängliga): CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. Väderbeskrivningen är bearbetad av Ålstensskolans infoskärm.`}>
      <div className="h-full flex flex-col px-[1em] pt-[0.2em] pb-[0.2em]">
        <div data-weather-forecast className="flex items-stretch gap-[1em] flex-1 min-h-0">
          <DayColumn large={large && !compact} label="Nu" day={today} icon={todayIcon} precipitation={daily && (!weather.precipitationToday || daily.throughMs > weather.precipitationToday.throughMs || (daily.throughMs === weather.precipitationToday.throughMs && daily.receivedAtMs > weather.precipitationToday.receivedAtMs)) ? daily : weather.precipitationToday} nowMs={nowMs} />
          <div className="w-px bg-border shrink-0" />
          {tomorrowIsCurrent ? (
            <DayColumn large={large && !compact} label="Imorgon" day={{...weather.tomorrow, description:weather.tomorrow.periodDescription ?? weather.tomorrow.description}} icon={tomorrowIcon} />
          ) : (
            <div className="flex-1 self-center text-center font-bold">Morgondagens prognos uppdateras</div>
          )}
        </div>

        {sunTime && (
          <div data-weather-suntimes className="shrink-0 flex items-center justify-center gap-[0.5em] rounded-[0.5em] bg-[hsl(var(--weather-tile))] border-y border-border/70 my-[0.12em] py-[0.14em]">
            {/* Solnedgång = den gamla bilden (solen över havet), soluppgång = den nya ikonen; ikon, pil och tid växlar i synk via sunUp. */}
            <img src={sunUp ? sunriseIcon : sunsetIcon} alt={sunUp ? "Soluppgång" : "Solnedgång"} className="w-[2.99em] h-[2.07em] shrink-0 object-contain rounded-[0.4em]" />
            <span onClick={handleSunClick} className="text-[2.473em] font-bold text-[hsl(var(--weather-ink))] whitespace-nowrap flex items-center gap-[0.3em] cursor-pointer">
              Solen går
              {sunUp
                ? <ArrowUp className="w-[0.95em] h-[0.95em] text-[hsl(var(--weather-sun))] [filter:drop-shadow(0_0_4px_rgba(251,191,36,0.6))]" strokeWidth={3.5} />
                : <ArrowDown className="w-[0.95em] h-[0.95em] text-[hsl(var(--weather-ink))]" strokeWidth={3.5} />}
              {sunTime}
            </span>
          </div>
        )}

        <div data-weather-extras className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-[0.6em] shrink-0 min-h-0 basis-[29%]">
          <PrecipRiskTile large={large && !compact} forecast={forecast} radar={radar} />
          <Tile title="Vind">
            <WindDisplay wind={extras?.wind} fromDegrees={extras?.windDir} rawSpeedMs={extras?.windRaw} iconSrc={weatherIconUrl("36_vindbyar")} />
          </Tile>
          <Tile title="Luftfuktighet">
            <HumidityIcon value={extras?.humidity} />
            <span className="text-[2.856315em] font-extrabold text-[hsl(var(--weather-ink))] whitespace-nowrap">{extras ? `${extras.humidity}%` : '–'}</span>
          </Tile>
        </div>
      </div>
    </Card>
  );
};

export default WeatherCard;

