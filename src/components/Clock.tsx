import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { ArrowDown } from "lucide-react";
import AnalogClock from "@/components/AnalogClock";
import sunsetIcon from "@/assets/sunset-icon.png";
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
            <img src={sunsetIcon} alt="Solnedgång" className="w-5 h-5 2xl:w-6 2xl:h-6" />
            <span className="text-sm 2xl:text-base text-muted-foreground font-medium flex items-center gap-1">
              Solen går <ArrowDown className="w-4 h-4 2xl:w-5 2xl:h-5 text-orange-400" /> <span className="font-bold text-orange-400">{sunsetTime}</span>
            </span>
          </div>
        )}
      </div>
    </Card>
  );
};

export default Clock;
