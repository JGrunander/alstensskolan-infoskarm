import { useEffect, useState } from "react";
import { Cloud, CloudRain, CloudSnow, Sun, CloudSun } from "lucide-react";
import { Card } from "@/components/ui/card";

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

const getWeatherDescription = (code: number): string => {
  if (code === 0) return "Klart";
  if (code === 1) return "Mestadels klart";
  if (code === 2) return "Delvis molnigt";
  if (code === 3) return "Mulet";
  if (code === 45 || code === 48) return "Dimma";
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

// Returns glow effect based on temperature - black text with colored glow for readability
const getTemperatureGlow = (temp: number): string => {
  const baseStyle = "text-foreground"; // Svart/mörk text som bas
  if (temp <= -15) return `${baseStyle} [text-shadow:0_0_20px_rgba(147,197,253,1),0_0_40px_rgba(147,197,253,0.8),0_0_60px_rgba(147,197,253,0.5)]`; // Extremt kallt - stark isblå glöd
  if (temp <= -10) return `${baseStyle} [text-shadow:0_0_16px_rgba(103,232,249,0.9),0_0_32px_rgba(103,232,249,0.7),0_0_48px_rgba(103,232,249,0.4)]`; // Mycket kallt - cyan glöd
  if (temp <= -5) return `${baseStyle} [text-shadow:0_0_14px_rgba(56,189,248,0.85),0_0_28px_rgba(56,189,248,0.6),0_0_42px_rgba(56,189,248,0.35)]`; // Kallt - ljusblå glöd
  if (temp <= 0) return `${baseStyle} [text-shadow:0_0_12px_rgba(14,165,233,0.8),0_0_24px_rgba(14,165,233,0.5)]`; // Runt fryspunkten - sky glöd
  if (temp <= 5) return `${baseStyle} [text-shadow:0_0_10px_rgba(8,145,178,0.7),0_0_20px_rgba(8,145,178,0.4)]`; // Kyligt - cyan-600 glöd
  if (temp <= 10) return `${baseStyle} [text-shadow:0_0_10px_rgba(20,184,166,0.7),0_0_20px_rgba(20,184,166,0.4)]`; // Svalt - teal glöd
  if (temp <= 15) return `${baseStyle} [text-shadow:0_0_10px_rgba(16,185,129,0.7),0_0_20px_rgba(16,185,129,0.4)]`; // Behagligt - grön glöd
  if (temp <= 20) return `${baseStyle} [text-shadow:0_0_12px_rgba(234,179,8,0.8),0_0_24px_rgba(234,179,8,0.5)]`; // Varmt - gul glöd
  if (temp <= 25) return `${baseStyle} [text-shadow:0_0_14px_rgba(251,146,60,0.85),0_0_28px_rgba(251,146,60,0.6),0_0_42px_rgba(251,146,60,0.35)]`; // Mycket varmt - orange glöd
  if (temp <= 30) return `${baseStyle} [text-shadow:0_0_16px_rgba(234,88,12,0.9),0_0_32px_rgba(234,88,12,0.7),0_0_48px_rgba(234,88,12,0.4)]`; // Hett - stark orange glöd
  return `${baseStyle} [text-shadow:0_0_20px_rgba(239,68,68,1),0_0_40px_rgba(239,68,68,0.8),0_0_60px_rgba(239,68,68,0.5)]`; // Extremt varmt - röd glöd
};

const WeatherIcon = ({ code, className }: { code: number; className?: string }) => {
  if (code === 0) return <Sun className={className} />;
  if (code >= 1 && code <= 2) return <CloudSun className={className} />;
  if (code === 3 || code === 45 || code === 48) return <Cloud className={className} />;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return <CloudRain className={className} />;
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return <CloudSnow className={className} />;
  return <Cloud className={className} />;
};

const Sunshine = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl">
    {/* Warm golden glow */}
    <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-40 h-40 2xl:w-56 2xl:h-56 rounded-full bg-yellow-300/20 blur-3xl animate-pulse" />
    {/* Sun rays rotating */}
    <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-24 h-24 2xl:w-32 2xl:h-32">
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

const isClearWeather = (code: number): boolean => code <= 1;

const WeatherCard = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        // Ålsten/Bromma, Stockholm coordinates for SMHI
        const lat = 59.34;
        const lon = 17.95;
        
        // SMHI PMP3g API - official Swedish meteorological data
        const response = await fetch(
          `https://opendata-download-metfcst.smhi.se/api/category/pmp3g/version/2/geotype/point/lon/${lon}/lat/${lat}/data.json`
        );
        const data = await response.json();
        
        const timeSeries = data.timeSeries;
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(12, 0, 0, 0);
        
        // Helper to extract parameter value from SMHI time series entry
        const getParam = (entry: any, name: string): number => {
          const param = entry.parameters.find((p: any) => p.name === name);
          return param ? param.values[0] : 0;
        };
        
        // Find closest entry to now for today's weather
        const todayEntry = timeSeries.reduce((closest: any, entry: any) => {
          const entryTime = new Date(entry.validTime);
          const closestTime = new Date(closest.validTime);
          return Math.abs(entryTime.getTime() - now.getTime()) < Math.abs(closestTime.getTime() - now.getTime())
            ? entry : closest;
        });
        
        // Find closest entry to tomorrow noon
        const tomorrowEntry = timeSeries.reduce((closest: any, entry: any) => {
          const entryTime = new Date(entry.validTime);
          const closestTime = new Date(closest.validTime);
          return Math.abs(entryTime.getTime() - tomorrow.getTime()) < Math.abs(closestTime.getTime() - tomorrow.getTime())
            ? entry : closest;
        });
        
        // SMHI Wsymb2 codes to WMO-style codes for our existing description/icon system
        const smhiToWmo = (wsymb2: number): number => {
          const map: Record<number, number> = {
            1: 0, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, // Clear to overcast
            7: 3, // Fog
            8: 61, 9: 61, 10: 65, // Rain
            11: 80, 12: 61, 13: 65, // Rain variants
            14: 80, 15: 71, 16: 71, 17: 75, // Snow
            18: 71, 19: 71, 20: 75, // Snow variants
            21: 95, 22: 71, 23: 71, 24: 71, // Thunder/sleet
            25: 65, 26: 75, 27: 75, // Heavy
          };
          return map[wsymb2] ?? 3;
        };
        
        const todayTemp = Math.round(getParam(todayEntry, 't'));
        const todayWsymb = getParam(todayEntry, 'Wsymb2');
        const todayWmo = smhiToWmo(todayWsymb);
        
        const tomorrowTemp = Math.round(getParam(tomorrowEntry, 't'));
        const tomorrowWsymb = getParam(tomorrowEntry, 'Wsymb2');
        const tomorrowWmo = smhiToWmo(tomorrowWsymb);
        
        // Calculate feels-like using wind chill / heat index approximation
        const calcFeelsLike = (entry: any): number => {
          const t = getParam(entry, 't');
          const ws = getParam(entry, 'ws'); // wind speed m/s
          if (t <= 10 && ws > 0) {
            // Wind chill formula
            return Math.round(13.12 + 0.6215 * t - 11.37 * Math.pow(ws * 3.6, 0.16) + 0.3965 * t * Math.pow(ws * 3.6, 0.16));
          }
          return Math.round(t);
        };
        
        setWeather({
          today: {
            temperature: todayTemp,
            feelsLike: calcFeelsLike(todayEntry),
            weatherCode: todayWmo,
            description: getWeatherDescription(todayWmo),
          },
          tomorrow: {
            temperature: tomorrowTemp,
            feelsLike: calcFeelsLike(tomorrowEntry),
            weatherCode: tomorrowWmo,
            description: getWeatherDescription(tomorrowWmo),
          },
        });
      } catch (error) {
        console.error("Failed to fetch weather from SMHI:", error);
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

  const showSun = weather && (isClearWeather(weather.today.weatherCode) || isClearWeather(weather.tomorrow.weatherCode));

  return (
    <Card className={`p-2 2xl:p-2.5 backdrop-blur-sm border-border/50 shadow-lg h-full relative ${showSun ? 'bg-gradient-to-br from-amber-50/80 via-card/80 to-card/80' : 'bg-card/80'}`}>
      {showSun && <Sunshine />}
      <div className="flex items-start justify-center gap-6 2xl:gap-8 relative z-10">
        {/* Today's weather */}
        <div className="flex items-center gap-2">
          <div className="text-center">
            <p className="text-[2rem] 2xl:text-[3rem] text-foreground font-bold">Idag</p>
            <p className="text-[2.1rem] 2xl:text-[2.8rem] font-bold text-foreground">
              {weather.today.temperature}°C
            </p>
            <p className={`text-[1.7rem] 2xl:text-[2.5rem] font-extrabold italic ${isClearWeather(weather.today.weatherCode) ? 'bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]' : 'text-foreground'}`}>
              {weather.today.description}
            </p>
            <p className={`text-[1.7rem] 2xl:text-[2.5rem] font-extrabold tracking-wide ${getTemperatureGlow(weather.today.feelsLike)}`}>
              Känns som {weather.today.feelsLike}°
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="h-16 2xl:h-24 w-px bg-border/50" />

        {/* Tomorrow's weather */}
        <div className="flex items-center gap-2">
          <div className="text-center">
            <p className="text-[2rem] 2xl:text-[3rem] text-foreground font-bold">Imorgon</p>
            <p className="text-[2.1rem] 2xl:text-[2.8rem] font-bold text-foreground">
              {weather.tomorrow.temperature}°C
            </p>
            <p className={`text-[1.7rem] 2xl:text-[2.5rem] font-extrabold italic ${isClearWeather(weather.tomorrow.weatherCode) ? 'bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]' : 'text-foreground'}`}>
              {weather.tomorrow.description}
            </p>
            <p className={`text-[1.7rem] 2xl:text-[2.5rem] font-extrabold tracking-wide ${getTemperatureGlow(weather.tomorrow.feelsLike)}`}>
              Känns som {weather.tomorrow.feelsLike}°
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default WeatherCard;
