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

const WeatherCard = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        // Ålsten, Stockholm coordinates
        const lat = 59.34;
        const lon = 17.95;
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code&daily=temperature_2m_max,apparent_temperature_max,weather_code&timezone=Europe/Stockholm&forecast_days=2`
        );
        const data = await response.json();
        
        // Today's weather from current data
        const todayTemp = Math.round(data.current.temperature_2m);
        const todayFeelsLike = Math.round(data.current.apparent_temperature);
        const todayCode = data.current.weather_code;
        
        // Tomorrow's weather from daily forecast (index 1)
        const tomorrowTemp = Math.round(data.daily.temperature_2m_max[1]);
        const tomorrowFeelsLike = Math.round(data.daily.apparent_temperature_max[1]);
        const tomorrowCode = data.daily.weather_code[1];
        
        setWeather({
          today: {
            temperature: todayTemp,
            feelsLike: todayFeelsLike,
            weatherCode: todayCode,
            description: getWeatherDescription(todayCode),
          },
          tomorrow: {
            temperature: tomorrowTemp,
            feelsLike: tomorrowFeelsLike,
            weatherCode: tomorrowCode,
            description: getWeatherDescription(tomorrowCode),
          },
        });
      } catch (error) {
        console.error("Failed to fetch weather:", error);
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

  return (
    <Card className="p-2 2xl:p-2.5 bg-card/80 backdrop-blur-sm border-border/50 shadow-lg h-full">
      <div className="flex items-start justify-center gap-6 2xl:gap-8">
        {/* Today's weather */}
        <div className="flex items-center gap-2">
          <div className="text-center">
            <p className="text-[1.7rem] 2xl:text-[2.5rem] text-foreground font-bold">Idag</p>
            <p className="text-[2.1rem] 2xl:text-[2.8rem] font-bold text-foreground">
              {weather.today.temperature}°C
            </p>
            <p className="text-[1.7rem] 2xl:text-[2.5rem] text-foreground font-bold italic">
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
            <p className="text-[1.7rem] 2xl:text-[2.5rem] text-foreground font-bold">Imorgon</p>
            <p className="text-[2.1rem] 2xl:text-[2.8rem] font-bold text-foreground">
              {weather.tomorrow.temperature}°C
            </p>
            <p className="text-[1.7rem] 2xl:text-[2.5rem] text-foreground font-bold italic">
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
