import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { ArrowDown, ArrowUp } from "lucide-react";
import sunsetIcon from "@/assets/sunset-icon-new.png";
import veckaCloud from "@/assets/vecka-cloud.png";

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
    <div className="flex flex-col items-center">
      <Card className="p-2 2xl:p-2.5 bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20 overflow-hidden h-full flex items-start justify-center w-full">
        <div className="flex flex-col gap-1.5 items-center text-center">
          {compact ? (
            <>
              <p className="text-[1.65rem] 2xl:text-[2.5rem] font-bold text-foreground capitalize whitespace-nowrap">
                {formatDateShort(today)}
              </p>
              <div className="flex items-center justify-center gap-2 w-full">
                <p className="text-[1.65rem] 2xl:text-[2.5rem] font-bold text-foreground">
                  {formatYear(today)}
                </p>
                <svg viewBox="0 0 220 80" className="w-[140px] 2xl:w-[200px] h-auto">
                  <path
                    d="M30,58 Q20,62 12,52 Q4,42 12,34 Q8,24 20,18 Q28,10 42,14 Q52,4 70,8 Q85,2 100,6 Q115,1 130,6 Q145,2 160,8 Q172,4 182,14 Q194,10 202,18 Q210,24 208,34 Q216,42 208,52 Q200,62 190,58 Q180,64 168,60 Q155,66 140,60 Q125,66 110,62 Q95,66 80,60 Q65,66 50,60 Q38,64 30,58 Z"
                    fill="#d4eaf7"
                    stroke="#2b8fd4"
                    strokeWidth="4"
                  />
                  <text x="110" y="40" textAnchor="middle" dominantBaseline="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="28" letterSpacing="2">
                    <tspan stroke="#ffffff" strokeWidth="3" fill="none">VECKA {getWeekNumber(today)}</tspan>
                    <tspan fill="#1a1a1a" x="110" dy="0">VECKA {getWeekNumber(today)}</tspan>
                  </text>
                </svg>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <p className="text-[2.21rem] 2xl:text-[3.66rem] font-bold text-foreground capitalize whitespace-nowrap" style={{ marginTop: '-0.5mm' }}>
                {formatDateShort(today)}
              </p>
              <div className="flex items-center justify-between w-full" style={{ marginTop: '-2mm' }}>
                <p className="text-[2.21rem] 2xl:text-[3.66rem] font-bold italic text-foreground bg-secondary/15 px-3 py-0.5 rounded-lg" style={{ marginTop: '-5mm', marginLeft: '1mm', fontFamily: "'Georgia', serif" }}>
                  {formatYear(today)}
                </p>
                <svg viewBox="0 0 220 80" className="w-[230px] 2xl:w-[320px] h-auto" style={{ marginRight: '-2mm' }}>
                  <path
                    d="M30,58 Q20,62 12,52 Q4,42 12,34 Q8,24 20,18 Q28,10 42,14 Q52,4 70,8 Q85,2 100,6 Q115,1 130,6 Q145,2 160,8 Q172,4 182,14 Q194,10 202,18 Q210,24 208,34 Q216,42 208,52 Q200,62 190,58 Q180,64 168,60 Q155,66 140,60 Q125,66 110,62 Q95,66 80,60 Q65,66 50,60 Q38,64 30,58 Z"
                    fill="#d4eaf7"
                    stroke="#2b8fd4"
                    strokeWidth="4"
                  />
                  <text x="110" y="40" textAnchor="middle" dominantBaseline="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="28" letterSpacing="2">
                    <tspan stroke="#ffffff" strokeWidth="3" fill="none">VECKA {getWeekNumber(today)}</tspan>
                    <tspan fill="#1a1a1a" x="110" dy="0">VECKA {getWeekNumber(today)}</tspan>
                  </text>
                </svg>
              </div>
            </div>
          )}
          {showSunrise && sunriseTime ? (
            <div className="flex items-center justify-center gap-2" style={{ marginLeft: '-3mm' }}>
              <img 
                src={sunsetIcon} 
                alt="Soluppgång"
                className="w-[82px] h-auto 2xl:w-[109px] rounded-xl cursor-pointer hover:scale-110 transition-transform"
                onClick={handleSunClick}
              />
              <span className="text-[1.7rem] 2xl:text-[2.72rem] text-muted-foreground font-semibold flex items-center gap-1.5 whitespace-nowrap">
                <span className="text-yellow-500 font-bold">Solen</span> går <ArrowUp className="w-5 h-5 2xl:w-7 2xl:h-7 text-yellow-500" strokeWidth={4} /> <span className="font-semibold underline">{sunriseTime}</span>
              </span>
            </div>
          ) : sunsetTime ? (
             <div className="flex items-center justify-center gap-2" style={{ marginTop: '-2mm', marginLeft: '-3mm' }}>
             <img 
                src={sunsetIcon} 
                alt="Solnedgång" 
                className="w-[95px] h-auto 2xl:w-[122px] rounded-xl cursor-pointer hover:scale-110 transition-transform"
                style={{ marginTop: '1mm' }}
                onClick={handleSunClick}
              />
              <span className="text-[1.7rem] 2xl:text-[2.72rem] text-muted-foreground font-semibold flex items-center gap-1.5 whitespace-nowrap">
                <span className="text-yellow-500 font-bold">Solen</span> går <ArrowDown className="w-7 h-7 2xl:w-9 2xl:h-9 text-foreground" strokeWidth={4} /> <span className="font-semibold underline">{sunsetTime}</span>
              </span>
            </div>
          ) : null}
        </div>
      </Card>
      {getWeekNumber(today) === 9 && (
        <p className="text-4xl 2xl:text-5xl text-primary font-bold mt-1" style={{ fontFamily: "'Georgia', cursive", fontStyle: 'italic', letterSpacing: '3px' }}>
          ✨ SPORTLOV ✨
        </p>
      )}
    </div>
  );
};

export default DateDisplay;
