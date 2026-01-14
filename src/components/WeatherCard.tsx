import { useEffect, useState } from "react";
import { Cloud, CloudRain, CloudSnow, Sun, CloudSun } from "lucide-react";
import { Card } from "@/components/ui/card";

interface WeatherData {
  temperature: number;
  weatherCode: number;
  description: string;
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
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=Europe/Stockholm`
        );
        const data = await response.json();
        
        // Temporary override for 2026-01-14 - after this date, use real API data
        const today = new Date().toISOString().split('T')[0];
        const useOverride = today === '2026-01-14';
        
        setWeather({
          temperature: useOverride ? -1 : Math.round(data.current.temperature_2m),
          weatherCode: data.current.weather_code,
          description: useOverride && data.current.weather_code >= 51 && data.current.weather_code <= 55 
            ? "Snöar" 
            : getWeatherDescription(data.current.weather_code),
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
    <Card className="p-4 2xl:p-6 bg-card/80 backdrop-blur-sm border-border/50 shadow-lg">
      <div className="flex items-center justify-center gap-3">
        <WeatherIcon 
          code={weather.weatherCode} 
          className="w-8 h-8 2xl:w-10 2xl:h-10 text-primary" 
        />
        <div className="text-center">
          <p className="text-xs 2xl:text-sm text-muted-foreground font-medium">Väder</p>
          <p className="text-2xl 2xl:text-3xl font-bold text-foreground">
            {weather.temperature}°C
          </p>
          <p className="text-xs 2xl:text-sm text-muted-foreground">
            {weather.description}
          </p>
        </div>
      </div>
    </Card>
  );
};

export default WeatherCard;
