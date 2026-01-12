import { useEffect, useState } from "react";
import { Cloud, CloudRain, CloudSnow, Sun, CloudSun } from "lucide-react";

interface WeatherData {
  temperature: number;
  weatherCode: number;
  isRaining: boolean;
  isSnowing: boolean;
  description: string;
}

const getWeatherDescription = (code: number): { description: string; isRaining: boolean; isSnowing: boolean } => {
  // WMO Weather interpretation codes
  if (code === 0) return { description: "Klart", isRaining: false, isSnowing: false };
  if (code === 1) return { description: "Mestadels klart", isRaining: false, isSnowing: false };
  if (code === 2) return { description: "Delvis molnigt", isRaining: false, isSnowing: false };
  if (code === 3) return { description: "Mulet", isRaining: false, isSnowing: false };
  if (code === 45 || code === 48) return { description: "Dimma", isRaining: false, isSnowing: false };
  if (code >= 51 && code <= 55) return { description: "Duggregn", isRaining: true, isSnowing: false };
  if (code >= 56 && code <= 57) return { description: "Underkylt duggregn", isRaining: true, isSnowing: false };
  if (code >= 61 && code <= 65) return { description: "Regn", isRaining: true, isSnowing: false };
  if (code >= 66 && code <= 67) return { description: "Underkylt regn", isRaining: true, isSnowing: false };
  if (code >= 71 && code <= 75) return { description: "Snöfall", isRaining: false, isSnowing: true };
  if (code === 77) return { description: "Snökorn", isRaining: false, isSnowing: true };
  if (code >= 80 && code <= 82) return { description: "Regnskurar", isRaining: true, isSnowing: false };
  if (code >= 85 && code <= 86) return { description: "Snöbyar", isRaining: false, isSnowing: true };
  if (code === 95) return { description: "Åskväder", isRaining: true, isSnowing: false };
  if (code >= 96 && code <= 99) return { description: "Åskväder med hagel", isRaining: true, isSnowing: false };
  return { description: "Okänt", isRaining: false, isSnowing: false };
};

const WeatherIcon = ({ code, className }: { code: number; className?: string }) => {
  if (code === 0) return <Sun className={className} />;
  if (code >= 1 && code <= 2) return <CloudSun className={className} />;
  if (code === 3 || code === 45 || code === 48) return <Cloud className={className} />;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return <CloudRain className={className} />;
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return <CloudSnow className={className} />;
  return <Cloud className={className} />;
};

const RainEffect = ({ side }: { side: "left" | "right" }) => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(20)].map((_, i) => (
        <div
          key={i}
          className="absolute w-0.5 bg-gradient-to-b from-blue-400/60 to-blue-300/30 rounded-full animate-rain"
          style={{
            left: `${Math.random() * 100}%`,
            height: `${15 + Math.random() * 20}px`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${0.8 + Math.random() * 0.4}s`,
          }}
        />
      ))}
    </div>
  );
};

const SnowEffect = ({ side }: { side: "left" | "right" }) => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(15)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-white/80 animate-snow"
          style={{
            left: `${Math.random() * 100}%`,
            width: `${4 + Math.random() * 6}px`,
            height: `${4 + Math.random() * 6}px`,
            animationDelay: `${Math.random() * 4}s`,
            animationDuration: `${3 + Math.random() * 2}s`,
          }}
        />
      ))}
    </div>
  );
};

const WeatherSidebar = () => {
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
        
        const weatherInfo = getWeatherDescription(data.current.weather_code);
        
        setWeather({
          temperature: Math.round(data.current.temperature_2m),
          weatherCode: data.current.weather_code,
          ...weatherInfo,
        });
      } catch (error) {
        console.error("Failed to fetch weather:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
    // Refresh weather every 10 minutes
    const interval = setInterval(fetchWeather, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading || !weather) return null;

  const sidebarContent = (side: "left" | "right") => (
    <div
      className={`fixed ${side}-0 top-0 bottom-0 w-16 2xl:w-20 flex flex-col items-center justify-center z-10`}
      style={{
        background: weather.isSnowing 
          ? "linear-gradient(to bottom, rgba(200, 220, 240, 0.3), rgba(180, 200, 220, 0.4))"
          : weather.isRaining
          ? "linear-gradient(to bottom, rgba(100, 150, 200, 0.3), rgba(80, 130, 180, 0.4))"
          : "linear-gradient(to bottom, rgba(135, 206, 235, 0.2), rgba(176, 224, 230, 0.3))",
      }}
    >
      {weather.isRaining && <RainEffect side={side} />}
      {weather.isSnowing && <SnowEffect side={side} />}
      
      <div className="relative z-20 flex flex-col items-center gap-2 text-center">
        <WeatherIcon 
          code={weather.weatherCode} 
          className="w-8 h-8 2xl:w-10 2xl:h-10 text-primary drop-shadow-md" 
        />
        <span className="text-lg 2xl:text-xl font-bold text-foreground/90 drop-shadow-sm">
          {weather.temperature}°
        </span>
        <span 
          className="text-[10px] 2xl:text-xs text-foreground/70 font-medium px-1 leading-tight"
          style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
        >
          {weather.description}
        </span>
      </div>
    </div>
  );

  return (
    <>
      {sidebarContent("left")}
      {sidebarContent("right")}
    </>
  );
};

export default WeatherSidebar;
