import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { ArrowDown, ArrowUp } from "lucide-react";
import sunsetIcon from "@/assets/sunset-icon-new.png";
import veckaCloud from "@/assets/vecka-cloud.png";
import mapleLeaf from "@/assets/maple-leaf.webp";

interface DateDisplayProps {
  compact?: boolean;
}

// Season-based cloud theme
const getSeasonCloudTheme = (month: number) => {
  // Winter (Dec-Feb): frosty grey-blue bare leaf
  if (month >= 11 || month <= 1) return {
    strokeEnd: "#4a8ab8",
    textFill: "#ffffff", symbol: "❄️",
    leafFilter: "saturate(0.15) brightness(1.1) hue-rotate(180deg)",
  };
  // Spring (Mar-May): fresh bright green
  if (month >= 2 && month <= 4) return {
    strokeEnd: "#3a8a30",
    textFill: "#ffffff", symbol: "🌱",
    leafFilter: "hue-rotate(80deg) saturate(1.4) brightness(1.15)",
  };
  // Summer (Jun-Aug): deep rich green
  if (month >= 5 && month <= 7) return {
    strokeEnd: "#2b7d24",
    textFill: "#ffffff", symbol: "🍃",
    leafFilter: "hue-rotate(90deg) saturate(1.2) brightness(0.95)",
  };
  // Autumn (Sep-Nov): natural red/orange (original image)
  return {
    strokeEnd: "#801808",
    textFill: "#ffffff", symbol: "🍁",
    leafFilter: "saturate(1.35) brightness(1.05) contrast(1.1)",
  };
};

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
      <Card className="px-3 pt-0 pb-3 2xl:px-4 2xl:pt-0 2xl:pb-4 bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20 overflow-hidden h-full flex items-start justify-center w-full">
        <div className="flex flex-col gap-1.5 items-center text-center">
          {compact ? (
            <>
              <p className="text-[2.3rem] 2xl:text-[3.2rem] font-bold text-foreground capitalize whitespace-nowrap">
                {formatDateShort(today)}
              </p>
              <div className="flex items-center justify-center gap-2 w-full">
                <p className="text-[2.3rem] 2xl:text-[3.2rem] font-bold text-foreground">
                  {formatYear(today)}
                </p>
                {(() => {
                  const theme = getSeasonCloudTheme(today.getMonth());
                  return (
                    <div className="relative flex items-center justify-center" style={{ width: '170px', marginBottom: '-15px' }}>
                      <img src={mapleLeaf} alt="Lönnlöv" className="w-full 2xl:w-[220px] h-auto" style={{ filter: `${theme.leafFilter} drop-shadow(0 3px 8px ${theme.strokeEnd}55)` }} />
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span style={{ fontSize: '20px', lineHeight: 1.1, color: '#ffffff', fontFamily: "'Nunito', sans-serif", fontWeight: 900, letterSpacing: '3px', textShadow: '0 2px 6px rgba(0,0,0,0.9), 0 0 12px rgba(0,0,0,0.6), 0 0 24px rgba(0,0,0,0.3)', WebkitTextStroke: '1.5px rgba(0,0,0,0.5)', paintOrder: 'stroke fill', display: 'flex', flexDirection: 'column', alignItems: 'center' }}><span>VECKA</span><span style={{ fontSize: '24px', letterSpacing: '2px' }}>{getWeekNumber(today)}</span></span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <p className="text-[3.2rem] 2xl:text-[4.5rem] font-bold text-foreground capitalize whitespace-nowrap" style={{ marginTop: '-0.5mm' }}>
                {formatDateShort(today)}
              </p>
              <div className="flex items-center justify-between w-full" style={{ marginTop: '-2mm' }}>
                <p className="text-[3.2rem] 2xl:text-[4.5rem] font-bold italic text-foreground bg-secondary/15 px-3 py-0.5 rounded-lg" style={{ marginTop: '-5mm', marginLeft: '1mm', fontFamily: "'Georgia', serif" }}>
                  {formatYear(today)}
                </p>
                {(() => {
                  const theme = getSeasonCloudTheme(today.getMonth());
                  return (
                    <div className="relative flex items-center justify-center" style={{ width: '270px', marginRight: 'calc(-2mm + 4mm)', marginBottom: '-20px', marginTop: '-6mm' }}>
                      <img src={mapleLeaf} alt="Lönnlöv" className="w-full 2xl:w-[285px] h-auto" style={{ filter: `${theme.leafFilter} drop-shadow(0 4px 10px ${theme.strokeEnd}55)` }} />
                      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ marginTop: '-11%' }}>
                        <span style={{ fontSize: '32px', lineHeight: 1.1, color: '#ffffff', fontFamily: "'Nunito', sans-serif", fontWeight: 900, letterSpacing: '3px', textShadow: '0 2px 6px rgba(0,0,0,0.9), 0 0 12px rgba(0,0,0,0.6), 0 0 24px rgba(0,0,0,0.3)', WebkitTextStroke: '1.5px rgba(0,0,0,0.5)', paintOrder: 'stroke fill', display: 'flex', flexDirection: 'column', alignItems: 'center' }}><span>VECKA</span><span style={{ fontSize: '38px', letterSpacing: '2px' }}>{getWeekNumber(today)}</span></span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
          {showSunrise && sunriseTime ? (
            <div className="flex items-center justify-center gap-2" style={{ marginLeft: '-3mm' }}>
              <img 
                src={sunsetIcon} 
                alt="Soluppgång"
                className={`${compact ? 'w-[82px] 2xl:w-[109px]' : 'w-[120px] 2xl:w-[155px]'} h-auto rounded-xl cursor-pointer hover:scale-110 transition-transform`}
                onClick={handleSunClick}
              />
              {compact ? (
                <span className="text-[1.7rem] 2xl:text-[2.72rem] text-muted-foreground font-semibold flex flex-col items-center gap-0">
                  <span className="flex items-center gap-1.5"><span className="font-bold bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]">Solen</span> går</span>
                  <span className="flex items-center gap-1.5"><ArrowUp className="w-9 h-9 2xl:w-12 2xl:h-12 text-yellow-500 [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]" strokeWidth={4} /><span className="font-semibold underline">{sunriseTime}</span></span>
                </span>
              ) : (
                <span className="text-[2rem] 2xl:text-[3rem] text-muted-foreground font-semibold flex items-center gap-1.5 whitespace-nowrap">
                  <span className="font-bold bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]">Solen</span> går <ArrowUp className="w-10 h-10 2xl:w-14 2xl:h-14 text-yellow-500 [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]" strokeWidth={4} /> <span className="font-semibold underline">{sunriseTime}</span>
                </span>
              )}
            </div>
          ) : sunsetTime ? (
             <div className="flex items-center justify-center gap-2" style={{ marginTop: compact ? undefined : '-11mm', marginLeft: '-3mm' }}>
             <img 
                src={sunsetIcon} 
                alt="Solnedgång" 
                className={`${compact ? 'w-[82px] 2xl:w-[109px]' : 'w-[120px] 2xl:w-[155px]'} h-auto rounded-xl cursor-pointer hover:scale-110 transition-transform`}
                style={{ marginTop: compact ? undefined : '1mm' }}
                onClick={handleSunClick}
              />
              {compact ? (
                <span className="text-[1.7rem] 2xl:text-[2.72rem] text-muted-foreground font-semibold flex flex-col items-center gap-0">
                  <span className="flex items-center gap-1.5"><span className="font-bold bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]">Solen</span> går</span>
                  <span className="flex items-center gap-1.5"><ArrowDown className="w-9 h-9 2xl:w-12 2xl:h-12 text-foreground" strokeWidth={4} /><span className="font-semibold underline">{sunsetTime}</span></span>
                </span>
              ) : (
                <span className="text-[2rem] 2xl:text-[3rem] text-muted-foreground font-semibold flex items-center gap-1.5 whitespace-nowrap">
                  <span className="font-bold bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 bg-clip-text text-transparent [filter:drop-shadow(0_0_8px_rgba(251,191,36,0.7))]">Solen</span> går <ArrowDown className="w-10 h-10 2xl:w-14 2xl:h-14 text-foreground" strokeWidth={4} /> <span className="font-semibold underline">{sunsetTime}</span>
                </span>
              )}
            </div>
          ) : null}
        </div>
    </Card>
    </div>
  );
};

export default DateDisplay;
