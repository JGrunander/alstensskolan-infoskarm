import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { ArrowDown, ArrowUp } from "lucide-react";
import AnalogClock from "@/components/AnalogClock";
import sunsetIcon from "@/assets/sunset-icon.png";

const Clock = () => {
  const [time, setTime] = useState(new Date());
  const [sunsetTime, setSunsetTime] = useState<string | null>(null);
  const [sunriseTime, setSunriseTime] = useState<string | null>(null);
  const [showSunrise, setShowSunrise] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchSunTimes = async () => {
      try {
        // Ålsten, Stockholm coordinates
        const lat = 59.34;
        const lon = 17.95;
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=sunset,sunrise&timezone=Europe/Stockholm&forecast_days=2`
        );
        const data = await response.json();
        
        if (data.daily) {
          if (data.daily.sunset && data.daily.sunset[0]) {
            const sunsetDateTime = data.daily.sunset[0];
            const timeOnly = sunsetDateTime.split("T")[1];
            setSunsetTime(timeOnly);
          }
          if (data.daily.sunrise && data.daily.sunrise[1]) {
            // Get tomorrow's sunrise
            const sunriseDateTime = data.daily.sunrise[1];
            const timeOnly = sunriseDateTime.split("T")[1];
            setSunriseTime(timeOnly);
          }
        }
      } catch (error) {
        console.error("Failed to fetch sun times:", error);
      }
    };

    fetchSunTimes();
    const interval = setInterval(fetchSunTimes, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Check if current time is after sunset
  useEffect(() => {
    if (sunsetTime) {
      const now = time;
      const [sunsetHour, sunsetMinute] = sunsetTime.split(":").map(Number);
      const sunsetDate = new Date(now);
      sunsetDate.setHours(sunsetHour, sunsetMinute, 0, 0);
      
      setShowSunrise(now > sunsetDate);
    }
  }, [time, sunsetTime]);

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
        {showSunrise && sunriseTime ? (
          <div className="flex items-center gap-1.5">
            <img src={sunsetIcon} alt="Soluppgång" className="w-7 h-7 2xl:w-9 2xl:h-9" />
            <span className="text-base 2xl:text-xl text-muted-foreground font-semibold flex items-center gap-1 whitespace-nowrap">
              <span className="text-yellow-500 font-bold">Solen</span> går <ArrowUp className="w-5 h-5 2xl:w-6 2xl:h-6 text-yellow-500" strokeWidth={4} /> <span className="font-semibold">{sunriseTime}</span>
            </span>
          </div>
        ) : sunsetTime ? (
          <div className="flex items-center gap-1.5">
            <img src={sunsetIcon} alt="Solnedgång" className="w-7 h-7 2xl:w-9 2xl:h-9" />
            <span className="text-base 2xl:text-xl text-muted-foreground font-semibold flex items-center gap-1 whitespace-nowrap">
              <span className="text-yellow-500 font-bold">Solen</span> går <ArrowDown className="w-5 h-5 2xl:w-6 2xl:h-6 text-foreground" strokeWidth={5} /> <span className="font-semibold underline">{sunsetTime}</span>
            </span>
          </div>
        ) : null}
      </div>
    </Card>
  );
};

export default Clock;
