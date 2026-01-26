import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import AnalogClock from "@/components/AnalogClock";

const Clock = () => {
  const [time, setTime] = useState(new Date());
  const [sunsetTime, setSunsetTime] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchSunset = async () => {
      try {
        // Ålsten, Stockholm coordinates
        const lat = 59.34;
        const lon = 17.95;
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=sunset&timezone=Europe/Stockholm&forecast_days=1`
        );
        const data = await response.json();
        
        if (data.daily && data.daily.sunset && data.daily.sunset[0]) {
          // Format: "2024-01-26T16:30" -> "16:30"
          const sunsetDateTime = data.daily.sunset[0];
          const timeOnly = sunsetDateTime.split("T")[1];
          setSunsetTime(timeOnly);
        }
      } catch (error) {
        console.error("Failed to fetch sunset time:", error);
      }
    };

    fetchSunset();
    // Refresh sunset time once per hour
    const interval = setInterval(fetchSunset, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("sv-SE", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <Card className="p-6 2xl:p-10 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 2xl:gap-5">
          <AnalogClock time={time} className="w-10 h-10 2xl:w-16 2xl:h-16" />
          <p className="text-3xl 2xl:text-5xl font-bold text-foreground tabular-nums">{formatTime(time)}</p>
        </div>
        {sunsetTime && (
          <div className="flex items-center gap-1.5">
            <svg 
              className="w-5 h-5 2xl:w-6 2xl:h-6 text-orange-400" 
              viewBox="0 0 24 24" 
              fill="currentColor"
            >
              <path d="M12 7a5 5 0 0 0-5 5h2a3 3 0 0 1 6 0h2a5 5 0 0 0-5-5z"/>
              <path d="M12 4V2M4.93 10.93l1.41 1.41M2 18h2M4.93 21.07l1.41-1.41M12 22v-2M18.66 19.66l1.41 1.41M20 18h2M19.07 12.34l1.41-1.41"/>
              <path d="M2 18h20" strokeWidth="2" stroke="currentColor" fill="none"/>
            </svg>
            <span className="text-sm 2xl:text-base text-muted-foreground font-medium">
              Solen går ner <span className="font-bold text-orange-400">{sunsetTime}</span>
            </span>
          </div>
        )}
      </div>
    </Card>
  );
};

export default Clock;
