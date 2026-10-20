import { useEffect, useState, useRef } from "react";
import { Cloud, ArrowDown, ArrowUp, Droplet } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { WindCompass } from "./WindCompass";
import sunriseIcon from "@/assets/icons/sunrise.svg";
import sunsetIcon from "@/assets/sunset-icon.png";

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

type Extras = { wind: number | null; windRaw?: number; windDir: number; humidity: number; nowcast: Nowcast };

const fetchExtras = async (thunder: boolean): Promise<Extras> => {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=wind_speed_10m,wind_direction_10m,relative_humidity_2m&minutely_15=precipitation,snowfall&wind_speed_unit=ms&timezone=Europe/Stockholm&forecast_days=1&past_minutely_15=1&forecast_minutely_15=6`
  );
  if (!res.ok) throw new Error(`Open-Meteo extras ${res.status}`);
  const d = await res.json();
  const times: string[] = d.minutely_15?.time ?? [];
  const now = Date.now();
  // Slot containing "now" (local time strings, compared via Stockholm offset-free parse).
  let idx = times.findIndex((t, i) => {
    const next = times[i + 1];
    return next ? new Date(next).getTime() > now : true;
  });
  if (idx < 0) idx = 0;
  const precip = (d.minutely_15?.precipitation ?? []).slice(idx);
  const snow = (d.minutely_15?.snowfall ?? []).slice(idx);
  return {
    wind: Number.isFinite(d.current.wind_speed_10m) ? Math.round(d.current.wind_speed_10m) : null,
    windRaw: Number.isFinite(d.current.wind_speed_10m) ? d.current.wind_speed_10m : undefined,
    windDir: d.current.wind_direction_10m,
    humidity: Math.round(d.current.relative_humidity_2m),
    nowcast: getNowcast(precip, snow, thunder),
  };
};

const EXTRAS_CACHE_KEY = 'weather_extras_cache';

// Backup for wind/humidity/next-hour precipitation from YR when Open-Meteo is unavailable.
const fetchExtrasYr = async (thunder: boolean): Promise<Extras> => {
  const res = await fetch(
    `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=59.3293&lon=17.9504`,
    { headers: { 'User-Agent': 'AlstenskolanInfoskarm/1.0 github.com/lovable' } }
  );
  if (!res.ok) throw new Error(`YR extras ${res.status}`);
  const d = await res.json();
  const ts = d.properties.timeseries[0].data;
  const det = ts.instant.details;
  const p = ts.next_1_hours?.details?.precipitation_amount ?? 0;
  const sym: string = ts.next_1_hours?.summary?.symbol_code ?? '';
  const isSnow = /snow/.test(sym) && !/sleet/.test(sym);
  const quarter = p / 4;
  const precip = [quarter, quarter, quarter, quarter];
  const snow = isSnow ? precip : [0, 0, 0, 0];
  return {
    wind: Number.isFinite(det.wind_speed) ? Math.round(det.wind_speed) : null,
    windRaw: Number.isFinite(det.wind_speed) ? det.wind_speed : undefined,
    windDir: det.wind_from_direction,
    humidity: Math.round(det.relative_humidity),
    nowcast: getNowcast(precip, snow, thunder),
  };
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
    const feelsLike = windChillFeelsLike(instant.air_temperature, wind);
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
const fetchFromSmhi = async (): Promise<WeatherData> => {
  const response = await fetch(
    `https://opendata-download-metfcst.smhi.se/api/category/pmp3g/version/2/geotype/point/lon/${LON}/lat/${LAT}/data.json`
  );
  if (!response.ok) throw new Error(`SMHI returned ${response.status}`);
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
  const closest = (target: Date) => timeSeries.reduce((best: any, entry: any) =>
    Math.abs(new Date(entry.validTime).getTime() - target.getTime()) < Math.abs(new Date(best.validTime).getTime() - target.getTime()) ? entry : best);
  const parse = (entry: any): DayWeather => {
    const t = getParam(entry, 't');
    const ws = getParam(entry, 'ws');
    const wmo = smhiToWmo(getParam(entry, 'Wsymb2'));
    const feelsLike = windChillFeelsLike(t, ws);
    return { temperature: Math.round(t), feelsLike, weatherCode: wmo, description: getWeatherDescription(wmo, t) };
  };
  return { today: parse(closest(now)), tomorrow: parse(closest(tomorrow)) };
};

const isThunder = (code: number) => [95, 96, 99, MIXED_THUNDER, SNOW_THUNDER].includes(code);

// All text i väderrutan är 15 % större än tidigare, men graderna i Idag/Imorgon är
// orörda: temperaturen 4.485em står kvar. Dagchip 1.6675→1.918em och därefter
// 2.11em (+10 %), vädertext 1.932→2.222em och känns-som-chip 1.825→2.099em. Chipens
// sidomarginal och ikongapet har minskats så att den större texten får plats.
//
// Långa ord som "Mestadels klart" eller "Åska med hagel" får inte byta rad, för då
// växer rutan ~34 px och knuffar ner matsedeln. Texten mäts därför i sin avsedda
// storlek och krymps bara så mycket som behövs för att få plats på en rad — aldrig
// under FIT_FLOOR, som motsvarar den gamla storleken. Eftersom mätningen alltid
// görs i den avsedda storleken blir faktorn oförändrad vid omräkning, så
// ResizeObserver kan inte svänga fram och tillbaka.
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

const DayColumn = ({ label, day, icon, onIconClick }: { label: string; day: DayWeather; icon: string; onIconClick?: () => void }) => {
  const colRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);
  // Utrymmet från textkolumnens vänsterkant till kolonnens högerkant.
  const room = () => {
    const txt = textRef.current;
    return txt ? txt.clientWidth - 2 : 0;
  };
  const description = weatherDisplayText(day.description);
  const feelsText = `Känns som ${day.feelsLike}°`;
  const desc = useFitScale(2.222, description, room);
  const feels = useFitScale(2.099, feelsText, room);
  return (
    <div ref={colRef} className="flex-1 min-w-0 flex flex-col items-center">
      <span className="rounded-full px-[0.8em] py-[0.15em] text-[2.11em] font-bold leading-tight text-[hsl(var(--weather-ink))] bg-[hsl(var(--weather-chip))]">{label}</span>
      <div className="flex items-center justify-center gap-[0.4em] w-full min-w-0 mt-[0.05em] flex-1">
        <img src={weatherIconUrl(icon)} alt="" onClick={onIconClick} className="w-[6.44em] h-[6.44em] shrink-0 object-contain" />
        <div ref={textRef} data-weather-fit-area className="min-w-0 flex-1 flex flex-col items-center text-center">
          <span className="text-[4.485em] font-extrabold leading-none tracking-tight text-[hsl(var(--weather-ink))]">{day.temperature}°C</span>
          <span ref={desc.ref} title={day.description} style={{ fontSize: `${2.222 * desc.scale}em` }} className="text-[2.222em] font-bold leading-tight text-[hsl(var(--weather-ink))] mt-[0.05em] whitespace-nowrap">{description}</span>
          <span ref={feels.ref} style={{ fontSize: `${2.099 * feels.scale}em` }} className={`mt-[0.1em] rounded-full px-[0.55em] py-[0.1em] text-[2.099em] font-semibold whitespace-nowrap text-[hsl(var(--weather-ink))] ${feelsLikeChipTone(day.feelsLike, day.temperature) === 'colder' ? 'bg-[hsl(var(--weather-chip-colder))]' : feelsLikeChipTone(day.feelsLike, day.temperature) === 'warmer' ? 'bg-[hsl(var(--weather-chip-warmer))]' : 'bg-[hsl(var(--weather-chip))]'}`}>{feelsText}</span>
        </div>
      </div>
    </div>
  );
};

// De tre nedersta rutornas texter är 15 % större än tidigare: rubrik 1.64→1.886em
// och nederbördstatus 1.62→1.863→2.142em. Rubrik och status mäts i sin avsedda
// storlek och krymps bara om de inte ryms på en rad — aldrig under FIT_FLOOR —
// så "Väder 1h framåt" varken radbryts eller klipps.
const TILE_TITLE_EM = 1.886;
// Presentation only: retain the original forecast/status in data and accessible titles.
export const weatherDisplayText = (text: string): string => text
  .replace('Åska med snöblandat regn', 'Åska, regn/snö')
  .replace('Åskväder med hagel', 'Åska med hagel')
  .replace('Åskväder med snö', 'Åska med snö')
  .replace('Underkylt duggregn', 'Underkylt regn');
export const nowcastDisplayText = (text: string): string => text
  .replace(' börjar om ca ', ' om ca ')
  .replace(' slutar om ca ', ' slutar ca ');
const Tile = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const tileRef = useRef<HTMLDivElement | null>(null);
  const room = () => {
    const el = tileRef.current;
    if (!el) return 0;
    const style = getComputedStyle(el);
    return el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 2;
  };
  const fit = useFitScale(TILE_TITLE_EM, title, room);
  return (
    <div ref={tileRef} data-weather-tile data-weather-fit-area className="min-w-0 rounded-[0.5em] bg-[hsl(var(--weather-tile))] px-[0.5em] py-[0.2em] flex flex-col items-center">
      <div className="w-full h-[2.05em] shrink-0 flex justify-center items-start">
        <span ref={fit.ref} style={{ fontSize: `${TILE_TITLE_EM * fit.scale}em` }} className="text-[1.886em] font-semibold leading-tight text-[hsl(var(--weather-ink))] block text-center whitespace-nowrap shrink-0">{title}</span>
      </div>
      <div data-weather-tile-content className="w-full flex items-center justify-center gap-[0.4em] flex-1 min-w-0 mt-[0.15em]">{children}</div>
    </div>
  );
};

// Mäter nederbördstexten mot den fria bredden efter ikonen så t.ex.
// "Regn börjar om ca 15 min" krymps i stället för att radbrytas eller klippas.
const NOWCAST_EM = 2.142;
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

// Reserve compass space before fitting the unfitted value against the stable row.
const WIND_EM = 2.473;
const WindText = ({ wind, dirDeg, speedMs }: { wind: number | null; dirDeg?: number | null; speedMs?: number }) => {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const [compassSize, setCompassSize] = useState(0);
  const room = () => {
    const row = rowRef.current;
    if (!row) return 0;
    const base = parseFloat(getComputedStyle(row).fontSize);
    // 3em picture + original 0.4em gap + 3em compass + symmetric 0.2em safety.
    return row.clientWidth - (3 + 0.4 + 3 + 0.4) * base - 2;
  };
  const valueText = wind != null && Number.isFinite(wind) ? `${wind} m/s` : '–';
  const fit = useFitScale(WIND_EM, valueText, room);
  useEffect(() => {
    const slot = slotRef.current;
    const row = rowRef.current;
    if (!slot || !row) return;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const base = parseFloat(getComputedStyle(row).fontSize);
        const next = Math.max(0, Math.min(4.2 * base, slot.clientWidth - 0.4 * base, slot.clientHeight - 0.4 * base));
        setCompassSize(old => Math.abs(old - next) < 0.1 ? old : next);
      });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(row);
    ro.observe(slot);
    measure();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [valueText, fit.scale]);
  return (
    <div ref={rowRef} data-weather-fit-area className="school-wind-row">
      <img src={weatherIconUrl('36_vindbyar')} alt="" className="school-wind-picture" />
      <span ref={fit.ref} style={{ fontSize: `${WIND_EM * fit.scale}em` }} className="text-[2.473em] font-extrabold leading-none text-[hsl(var(--weather-ink))] whitespace-nowrap shrink-0 min-w-0">{valueText}</span>
      <div ref={slotRef} className="school-wind-slot">
        {compassSize > 0 && <span className="school-wind-size" style={{ width: compassSize, height: compassSize }}>
          <WindCompass fromDegrees={dirDeg} speedMs={speedMs} />
        </span>}
      </div>
    </div>
  );
};

const WeatherCard = ({ compact = false, large = false }: { compact?: boolean; large?: boolean }) => {
  const [weather, setWeather] = useState<WeatherData | null>(() => loadWeatherCache());
  const [loading, setLoading] = useState(!loadWeatherCache());
  const [extras, setExtras] = useState<Extras | null>(null);

  // Tillfälligt testläge: ?regn i adressen tvingar fram regn-vädret i förhandsvisningen.
  const forceRain = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("regn");
  const [sunDaily, setSunDaily] = useState<SunDaily | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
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
    const interval = setInterval(fetchSunTimes, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchWeather = async () => {
      let result: WeatherData | null = null;
      try {
        result = await fetchFromYrNo();
        console.log("Weather loaded from YR.no");
      } catch (yrError) {
        console.warn("YR.no failed, trying SMHI:", yrError);
        try {
          result = await fetchFromSmhi();
          console.log("Weather loaded from SMHI");
        } catch (smhiError) {
          console.warn("SMHI failed, trying Open-Meteo:", smhiError);
          try {
            result = await fetchFromOpenMeteo();
            console.log("Weather loaded from Open-Meteo (fallback)");
          } catch (fallbackError) {
            console.error("All weather sources failed:", fallbackError);
          }
        }
      }
      if (result) { setWeather(result); saveWeatherCache(result); }
      setLoading(false);
      const thunder = result ? isThunder(result.today.weatherCode) : false;
      let ex: Extras | null = null;
      try { ex = await fetchExtras(thunder); } catch (e) {
        console.warn("Open-Meteo extras failed, trying YR:", e);
        try { ex = await fetchExtrasYr(thunder); } catch (e2) { console.warn("YR extras failed:", e2); }
      }
      if (ex) {
        setExtras(ex);
        try { localStorage.setItem(EXTRAS_CACHE_KEY, JSON.stringify({ data: ex, timestamp: Date.now() })); } catch { /* ignore */ }
      } else {
        try {
          const c = JSON.parse(localStorage.getItem(EXTRAS_CACHE_KEY) || 'null');
          if (c && Date.now() - c.timestamp < 3 * 3600 * 1000) setExtras(c.data);
        } catch { /* ignore */ }
        retryTimer = setTimeout(fetchWeather, 60 * 1000);
      }
    };
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    fetchWeather();
    const interval = setInterval(fetchWeather, 10 * 60 * 1000);
    return () => { clearInterval(interval); if (retryTimer) clearTimeout(retryTimer); };
  }, []);

  if (loading) {
    return (
      <Card className="p-4 2xl:p-6 bg-card/80 backdrop-blur-sm border-border/50 shadow-lg flex items-center justify-center">
        <Cloud className="w-6 h-6 text-muted-foreground animate-pulse" />
      </Card>
    );
  }

  if (!weather) return null;

  const today: DayWeather = forceRain ? { ...weather.today, weatherCode: 63, description: 'Regn' } : weather.today;
  const sun = sunDaily ? getSunState(sunDaily, nowMs) : null;
  const todayIcon = getWeatherIconName(today.weatherCode, forceRain ? false : !!sun?.isNight);
  const tomorrowIcon = getWeatherIconName(weather.tomorrow.weatherCode, false);
  const sunUp = sun?.next === 'sunrise';
  const sunTime = sun?.time ?? null;
  const nowcast = forceRain ? { text: 'Regn nästa timme', kind: 'rain' as const } : extras?.nowcast;
  const nowcastIcon = nowcast?.kind === 'snow' ? '23_snofall' : nowcast?.kind === 'rain' ? '16_regn' : nowcast?.kind === 'thunder' ? '33_aska_med_regn' : todayIcon;

  // Everything scales from one font size: em-based layout keeps proportions in 3- and 4-card rows.
  const baseSize = compact ? 'clamp(8px, 0.56vw, 16px)' : large ? 'clamp(9px, 0.74vw, 22px)' : 'clamp(9px, 0.68vw, 20px)';

  return (
    <Card data-weather-card className="h-full bg-card/90 backdrop-blur-sm border-border/50 shadow-lg overflow-hidden" style={{ fontSize: baseSize }}>
      <div className="h-full flex flex-col px-[1em] pt-[0.2em] pb-[0.2em]">
        <div data-weather-forecast className="flex items-stretch gap-[1em] flex-1 min-h-0">
          <DayColumn label="Idag" day={today} icon={todayIcon} />
          <div className="w-px bg-border shrink-0" />
          <DayColumn label="Imorgon" day={weather.tomorrow} icon={tomorrowIcon} />
        </div>

        {sunTime && (
          <div data-weather-suntimes className="flex items-center justify-center gap-[0.5em] rounded-[0.5em] bg-[hsl(var(--weather-tile))] border-y border-border/70 my-[0.12em] py-[0.14em]">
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

        <div data-weather-extras className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-[0.6em] shrink-0 min-h-0 basis-[36%]">
          <Tile title="Väder 1h framåt">
            <img src={weatherIconUrl(nowcastIcon)} alt="" className="w-[3.9675em] h-[3.9675em] shrink-0" />
            <NowcastText text={nowcast?.text ?? '–'} active={!!nowcast && nowcast.kind !== 'none'} />
          </Tile>
          <Tile title="Vind">
            <WindText wind={extras ? extras.wind : null} dirDeg={extras?.windDir} speedMs={extras?.windRaw} />
          </Tile>
          <Tile title="Luftfuktighet">
            <Droplet className="w-[2.6em] h-[2.6em] shrink-0 text-[hsl(var(--weather-precip))]" strokeWidth={2.5} />
            <span className="text-[2.473em] font-extrabold text-[hsl(var(--weather-ink))] whitespace-nowrap">{extras ? `${extras.humidity}%` : '–'}</span>
          </Tile>
        </div>
      </div>
    </Card>
  );
};

export default WeatherCard;
