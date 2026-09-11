import { useEffect, useState, useRef } from "react";
import { Cloud, CloudRain, CloudSnow, Sun, CloudSun, ArrowDown, ArrowUp } from "lucide-react";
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

const getWeatherDescription = (code: number, temperature?: number): string => {
  if (code === 0) return "Klart";
  if (code === 1) return "Mestadels klart";
  if (code === 2) return "Delvis molnigt";
  if (code === 3) return "Mulet";
  if (code === 45 || code === 48) return "Dimma";
  
  // Precipitation codes — adjust description based on temperature
  const isPrecipitation = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || (code >= 71 && code <= 77) || (code >= 85 && code <= 86) || code >= 95;
  if (isPrecipitation && temperature !== undefined) {
    if (code >= 95) {
      if (temperature >= 1) return "Åskväder med regn";
      if (temperature === 0) return "Åskväder med snöblandat regn";
      return "Åskväder med snö";
    }
    if (temperature >= 1) return "Regn";
    if (temperature === 0) return "Snöblandat regn";
    return "Snöfall";
  }
  
  // Fallback without temperature
  if (code >= 51 && code <= 55) return "Duggregn";
  if (code >= 56 && code <= 57) return "Underkylt duggregn";
  if (code >= 61 && code <= 65) return "Regn";
  if (code >= 66 && code <= 67) return "Underkylt regn";
  if (code >= 71 && code <= 75) return "Snöfall";
  if (code === 77) return "Snökorn";
  if (code >= 80 && code <= 82) return "Regnskurar";
  if (code >= 85 && code <= 86) return "Snöbyar";
  if (code === 95) return "Åskväder";
  if (code >= 96 && code <= 99) return "Åskväder med hagel";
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

const WeatherIcon = ({ code, className }: { code: number; className?: string }) => {
  if (code === 0) return <Sun className={className} />;
  if (code >= 1 && code <= 2) return <CloudSun className={className} />;
  if (code === 3 || code === 45 || code === 48) return <Cloud className={className} />;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return <CloudRain className={className} />;
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return <CloudSnow className={className} />;
  return <Cloud className={className} />;
};

// Sol-effekten ligger kvar i den smala rutan i mitten. Moln, regn, snö och hagel
// ligger som en mycket svag överläggning över hela väderkortet, även över texten.
const CenterFxArea = ({ children }: { children: React.ReactNode }) => (
  <div
    className="absolute top-0 bottom-0 pointer-events-none overflow-hidden rounded-xl"
    style={{ left: '50%', transform: 'translateX(-50%)', width: '180px' }}
  >
    {children}
  </div>
);

const FullCardFxArea = ({ children }: { children: React.ReactNode }) => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl z-20">
    {children}
  </div>
);

const Sunshine = ({ compact = false }: { compact?: boolean }) => {
  const topOffset = compact ? 'calc(38%)' : 'calc(35%)';
  const leftOffset = '50%';
  return (
  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl">
    {/* Warm golden glow */}
    <div className="absolute -translate-x-1/2 -translate-y-1/2 w-40 h-40 2xl:w-56 2xl:h-56 rounded-full bg-yellow-300/20 blur-3xl animate-pulse" style={{ top: topOffset, left: leftOffset }} />
    {/* Sun rays rotating */}
    <div className="absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 2xl:w-32 2xl:h-32" style={{ top: topOffset, left: leftOffset }}>
      <div className="w-full h-full animate-[spin_20s_linear_infinite]">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute top-1/2 left-1/2 w-0.5 h-10 2xl:h-14 bg-gradient-to-b from-yellow-400/40 to-transparent origin-bottom"
            style={{ transform: `translate(-50%, -100%) rotate(${i * 45}deg)` }}
          />
        ))}
      </div>
    </div>
    {/* Corner sparkles */}
    <div className="absolute top-2 right-3 w-2 h-2 bg-yellow-400/60 rounded-full animate-ping" style={{ animationDuration: '3s' }} />
    <div className="absolute top-4 left-4 w-1.5 h-1.5 bg-amber-300/50 rounded-full animate-ping" style={{ animationDuration: '4s', animationDelay: '1s' }} />
  </div>
  );
};

const WeatherFxStyles = () => (
  <style>{`
    @keyframes wfx-drift { 0% { transform: translateX(-20%); } 100% { transform: translateX(120%); } }
    @keyframes wfx-fall { 0% { transform: translateY(-20%); opacity: 0; } 10% { opacity: 1; } 100% { transform: translateY(120%); opacity: 0; } }
    @keyframes wfx-snow { 0% { transform: translate(0, -20%); opacity: 0; } 10% { opacity: 1; } 100% { transform: translate(12px, 120%); opacity: 0; } }
  `}</style>
);

const CloudsBg = ({ dark = false }: { dark?: boolean }) => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl">
    <WeatherFxStyles />
    {[
      { top: '12%', scale: 1, dur: 46, delay: 0 },
      { top: '40%', scale: 1.4, dur: 62, delay: -18 },
      { top: '68%', scale: 0.85, dur: 54, delay: -35 },
    ].map((c, i) => (
      <div
        key={i}
        className="absolute"
        style={{ top: c.top, animation: `wfx-drift ${c.dur}s linear infinite`, animationDelay: `${c.delay}s` }}
      >
        <Cloud
          className={dark ? 'text-slate-500/8' : 'text-slate-400/5'}
          style={{ width: `${70 * c.scale}px`, height: `${70 * c.scale}px` }}
          strokeWidth={1.2}
        />
      </div>
    ))}
  </div>
);

const PrecipitationBg = ({ snow = false, hail = false }: { snow?: boolean; hail?: boolean }) => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl">
    <WeatherFxStyles />
    <CloudsBg dark />
    {[...Array(snow ? 20 : hail ? 18 : 32)].map((_, i) => {
      const left = (i * 37) % 100;
      const dur = snow ? 6 + (i % 5) : hail ? 0.9 + (i % 3) * 0.2 : 1.1 + (i % 4) * 0.25;
      const delay = -((i * 0.37) % dur);
      return snow ? (
        <div
          key={i}
          className="absolute rounded-full bg-white/18"
          style={{
            left: `${left}%`,
            width: '5px',
            height: '5px',
            animation: `wfx-snow ${dur}s linear infinite`,
            animationDelay: `${delay}s`,
          }}
        />
      ) : hail ? (
        <div
          key={i}
          className="absolute rounded-full bg-white/22"
          style={{
            left: `${left}%`,
            width: '7px',
            height: '7px',
            boxShadow: '0 0 4px rgba(148,197,255,0.25)',
            animation: `wfx-fall ${dur}s linear infinite`,
            animationDelay: `${delay}s`,
          }}
        />
      ) : (
        <div
          key={i}
          className="absolute rounded-full bg-sky-400/8"
          style={{
            left: `${left}%`,
            width: '2px',
            height: '16px',
            animation: `wfx-fall ${dur}s linear infinite`,
            animationDelay: `${delay}s`,
          }}
        />
      );
    })}
  </div>
);

const isClearWeather = (code: number): boolean => code <= 2;

type WeatherFx = 'sun' | 'clouds' | 'rain' | 'snow' | 'hail' | 'none';

const getWeatherFx = (code: number, isAfterSunset: boolean): WeatherFx => {
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return 'snow';
  if (code >= 96 && code <= 99) return 'hail';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return 'rain';
  if (code === 3 || code === 45 || code === 48) return 'clouds';
  if (code === 2) return isAfterSunset ? 'clouds' : 'sun';
  if (code <= 2) return isAfterSunset ? 'none' : 'sun';
  return 'clouds';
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

const yrSymbolToWmo = (symbol: string): number => {
  const base = symbol.replace(/_day|_night|_polartwilight/g, '');
  const map: Record<string, number> = {
    clearsky: 0, fair: 1, partlycloudy: 2, cloudy: 3,
    fog: 45, lightrain: 61, rain: 63, heavyrain: 65,
    lightrainshowers: 80, rainshowers: 80, heavyrainshowers: 82,
    lightsleet: 66, sleet: 66, heavysleet: 67,
    lightsleetshowers: 66, sleetshowers: 66, heavysleetshowers: 67,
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

const WeatherCard = ({ compact = false }: { compact?: boolean }) => {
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
        
        const smhiToWmo = (wsymb2: number): number => {
          const map: Record<number, number> = {
            1: 0, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3,
            7: 3, 8: 61, 9: 61, 10: 65,
            11: 80, 12: 61, 13: 65,
            14: 80, 15: 71, 16: 71, 17: 75,
            18: 71, 19: 71, 20: 75,
            21: 95, 22: 71, 23: 71, 24: 71,
            25: 65, 26: 75, 27: 75,
          };
          return map[wsymb2] ?? 3;
        };
        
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
  const showSun = fx === 'sun';

  return (
    <Card className={`px-3 pt-0 pb-3 2xl:px-4 2xl:pt-0 2xl:pb-4 backdrop-blur-sm border-border/50 shadow-lg h-full relative overflow-hidden ${showSun ? 'bg-gradient-to-br from-amber-50/80 via-card/80 to-card/80' : fx === 'rain' || fx === 'snow' ? 'bg-gradient-to-br from-slate-200/70 via-card/80 to-card/80' : 'bg-card/80'}`}>
      {showSun && <CenterFxArea><Sunshine compact={compact} /></CenterFxArea>}
      {fx === 'clouds' && <FullCardFxArea><CloudsBg /></FullCardFxArea>}
      {fx === 'rain' && <FullCardFxArea><PrecipitationBg /></FullCardFxArea>}
      {fx === 'snow' && <FullCardFxArea><PrecipitationBg snow /></FullCardFxArea>}
      {fx === 'hail' && <FullCardFxArea><PrecipitationBg hail /></FullCardFxArea>}
      <div className="flex items-start justify-center gap-6 2xl:gap-8 relative z-10" style={{ marginTop: '-1mm' }}>
        {/* Today's weather */}
        <div className="flex items-center gap-2">
          <div className="text-center leading-[1.15]">
            <p className="text-[2.5rem] 2xl:text-[3.5rem] text-foreground font-bold leading-[1.15]">Idag</p>
            <p className="text-[2.5rem] 2xl:text-[3.5rem] font-bold text-foreground leading-[1.15]">
              {weather.today.temperature}°C
            </p>
            <p className={`text-[1.5rem] 2xl:text-[2.1rem] font-extrabold italic leading-[1.15] whitespace-nowrap ${!forceRain && !isAfterSunset && isClearWeather(weather.today.weatherCode) ? 'bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]' : 'text-foreground'}`}>
              {forceRain ? 'Regn' : weather.today.description}
            </p>
            <p className={`text-[1.36rem] 2xl:text-[1.92rem] font-extrabold italic tracking-wide leading-[1.15] ${getFeelsLikeStyle(weather.today.feelsLike, weather.today.temperature)}`} style={{ marginTop: '-2.5mm', marginBottom: '0.5mm' }}>
              Känns som {weather.today.feelsLike}°
            </p>
          </div>
        </div>




        {/* Tomorrow's weather */}
        <div className="flex items-center gap-2">
          <div className="text-center leading-[1.15]">
            <p className="text-[2.5rem] 2xl:text-[3.5rem] text-foreground font-bold leading-[1.15]">Imorgon</p>
            <p className="text-[2.5rem] 2xl:text-[3.5rem] font-bold text-foreground leading-[1.15]">
              {weather.tomorrow.temperature}°C
            </p>
            <p className={`text-[1.5rem] 2xl:text-[2.1rem] font-extrabold italic leading-[1.15] whitespace-nowrap ${isClearWeather(weather.tomorrow.weatherCode) ? 'bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]' : 'text-foreground'}`}>
              {weather.tomorrow.description}
            </p>
            <p className={`text-[1.36rem] 2xl:text-[1.92rem] font-extrabold italic tracking-wide leading-[1.15] ${getFeelsLikeStyle(weather.tomorrow.feelsLike, weather.tomorrow.temperature)}`} style={{ marginTop: '-2.5mm', marginBottom: '0.5mm' }}>
              Känns som {weather.tomorrow.feelsLike}°
            </p>
          </div>
        </div>
      </div>
      {/* Sun time display */}
      {isAfterSunset && sunriseTime ? (
        <div className="flex items-center justify-center gap-2 relative z-10" style={{ marginTop: '-4mm' }}>
          <img 
            src={sunsetIcon} 
            alt="Soluppgång"
            className={`${compact ? 'w-[48px] 2xl:w-[66px]' : 'w-[70px] 2xl:w-[92px]'} h-auto rounded-xl cursor-pointer hover:scale-110 transition-transform`}
            onClick={handleSunClick}
          />
          <span className="text-[1.7rem] 2xl:text-[2.5rem] text-muted-foreground font-semibold flex items-center gap-1.5 whitespace-nowrap">
            <span className="font-bold bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]">Solen</span> går <ArrowUp className="w-8 h-8 2xl:w-11 2xl:h-11 text-yellow-500 [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]" strokeWidth={4} style={{ marginTop: '2mm' }} /> <span className="font-semibold underline">{sunriseTime}</span>
          </span>
        </div>
      ) : sunsetTime ? (
        <div className="flex items-center justify-center gap-2 relative z-10" style={{ marginTop: '3mm' }}>
          <img 
            src={sunsetIcon} 
            alt="Solnedgång" 
            className={`${compact ? 'w-[53px] 2xl:w-[73px]' : 'w-[77px] 2xl:w-[102px]'} h-auto rounded-xl cursor-pointer hover:scale-110 transition-transform`}
            onClick={handleSunClick}
          />
          <span className="text-[1.7rem] 2xl:text-[2.5rem] text-muted-foreground font-semibold flex items-center gap-1.5 whitespace-nowrap">
            <span className="font-bold bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]">Solen</span> går <ArrowDown className="w-8 h-8 2xl:w-11 2xl:h-11 text-foreground" strokeWidth={4} style={{ marginTop: '2mm' }} /> <span className="font-semibold underline">{sunsetTime}</span>
          </span>
        </div>
      ) : null}
    </Card>
  );
};

export default WeatherCard;
