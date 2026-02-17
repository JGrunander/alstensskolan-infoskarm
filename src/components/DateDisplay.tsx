import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { ArrowDown, ArrowUp } from "lucide-react";
import sunsetIcon from "@/assets/sunset-icon-new.png";

interface DateDisplayProps {
  compact?: boolean;
}

const DateDisplay = ({ compact = false }: DateDisplayProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [sunsetTime, setSunsetTime] = useState<string | null>(null);
  const [sunriseTime, setSunriseTime] = useState<string | null>(null);
  const [showSunrise, setShowSunrise] = useState(false);
  const today = new Date();
  const navigate = useNavigate();
  const clickCountRef = useRef(0);
  const clickTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Triple-click handler for sun icon - navigates to icon gallery
  const handleSunClick = () => {
    clickCountRef.current += 1;
    
    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
    }
    
    if (clickCountRef.current >= 3) {
      clickCountRef.current = 0;
      navigate("/ikoner");
    } else {
      clickTimeoutRef.current = setTimeout(() => {
        clickCountRef.current = 0;
      }, 500);
    }
  };

  // Update current time every minute for sun comparison
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Fetch sun times
  useEffect(() => {
    const fetchSunTimes = async () => {
      try {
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
      const now = currentTime;
      const [sunsetHour, sunsetMinute] = sunsetTime.split(":").map(Number);
      const sunsetDate = new Date(now);
      sunsetDate.setHours(sunsetHour, sunsetMinute, 0, 0);
      
      setShowSunrise(now > sunsetDate);
    }
  }, [currentTime, sunsetTime]);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("sv-SE", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDateShort = (date: Date) => {
    return date.toLocaleDateString("sv-SE", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  };

  const formatYear = (date: Date) => {
    return date.getFullYear().toString();
  };

  const getWeekNumber = (date: Date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  };

  return (
    <Card className="p-2 2xl:p-2.5 bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20 overflow-hidden h-full flex items-center justify-center">
      <div className="flex flex-col gap-1.5 items-center text-center">
        {compact ? (
          <>
            <p className="text-[1.65rem] 2xl:text-[2.5rem] font-bold text-foreground capitalize whitespace-nowrap">
              {formatDateShort(today)}
            </p>
            <div className="flex items-center justify-center gap-3 w-full">
              <p className="text-[1.65rem] 2xl:text-[2.5rem] font-bold text-foreground">
                {formatYear(today)}
              </p>
              <div className="relative inline-flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 70" preserveAspectRatio="none">
                  <path d="M30,55 C10,55 5,45 8,35 C5,25 15,15 30,18 C35,8 50,2 65,5 C75,2 90,2 100,8 C110,2 125,2 135,5 C150,2 165,8 170,18 C185,15 195,25 192,35 C195,45 190,55 170,55 Z" fill="url(#cloudGrad)" stroke="hsl(var(--primary)/0.3)" strokeWidth="1.5"/>
                  <defs>
                    <linearGradient id="cloudGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="hsl(var(--primary) / 0.9)"/>
                      <stop offset="100%" stopColor="hsl(var(--primary) / 0.7)"/>
                    </linearGradient>
                  </defs>
                </svg>
                <span className="relative text-[1.65rem] 2xl:text-[2.5rem] font-black text-yellow-300 tracking-wide uppercase px-5 py-1">
                  Vecka {getWeekNumber(today)}
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <p className="text-3xl 2xl:text-5xl font-bold text-foreground capitalize whitespace-nowrap">
              {formatDate(today)}
            </p>
            <div className="relative inline-flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 70" preserveAspectRatio="none">
                <path d="M30,55 C10,55 5,45 8,35 C5,25 15,15 30,18 C35,8 50,2 65,5 C75,2 90,2 100,8 C110,2 125,2 135,5 C150,2 165,8 170,18 C185,15 195,25 192,35 C195,45 190,55 170,55 Z" fill="url(#cloudGrad2)" stroke="hsl(var(--primary)/0.3)" strokeWidth="1.5"/>
                <defs>
                  <linearGradient id="cloudGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="hsl(var(--primary) / 0.9)"/>
                    <stop offset="100%" stopColor="hsl(var(--primary) / 0.7)"/>
                  </linearGradient>
                </defs>
              </svg>
              <span className="relative text-2xl 2xl:text-4xl font-black text-yellow-300 tracking-wide uppercase px-6 py-1.5">
                Vecka {getWeekNumber(today)}
              </span>
            </div>
          </div>
        )}
        {showSunrise && sunriseTime ? (
          <div className="flex items-center justify-center gap-2">
            <img 
              src={sunsetIcon} 
              alt="Soluppgång" 
              className="w-24 h-auto 2xl:w-32 rounded-xl cursor-pointer hover:scale-110 transition-transform"
              onClick={handleSunClick}
            />
            <span className="text-2xl 2xl:text-4xl text-muted-foreground font-semibold flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-yellow-500 font-bold">Solen</span> går <ArrowUp className="w-6 h-6 2xl:w-9 2xl:h-9 text-yellow-500" strokeWidth={4} /> <span className="font-semibold underline">{sunriseTime}</span>
            </span>
          </div>
        ) : sunsetTime ? (
           <div className="flex items-center justify-center gap-2">
            <img 
              src={sunsetIcon} 
              alt="Solnedgång" 
              className="w-24 h-auto 2xl:w-32 rounded-xl cursor-pointer hover:scale-110 transition-transform"
              style={{ marginTop: '1mm' }}
              onClick={handleSunClick}
            />
            <span className="text-2xl 2xl:text-4xl text-muted-foreground font-semibold flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-yellow-500 font-bold">Solen</span> går <ArrowDown className="w-6 h-6 2xl:w-9 2xl:h-9 text-foreground" strokeWidth={5} /> <span className="font-semibold underline">{sunsetTime}</span>
            </span>
          </div>
        ) : null}
      </div>
    </Card>
  );
};

export default DateDisplay;
