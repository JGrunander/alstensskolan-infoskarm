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
  if (month >= 11 || month <= 1) return {
    gradTop: "#e0eef8", gradBottom: "#b0cfe8",
    strokeStart: "#7bafd4", strokeEnd: "#4a8ab8",
    textFill: "#3a3a3a", symbol: "❄️",
  };
  if (month >= 2 && month <= 4) return {
    gradTop: "#e4f5e0", gradBottom: "#b4dda8",
    strokeStart: "#6cb860", strokeEnd: "#3a8a30",
    textFill: "#1a4a18", symbol: "🌱",
  };
  if (month >= 5 && month <= 7) return {
    gradTop: "#ddeefb", gradBottom: "#a4d4f4",
    strokeStart: "#5bb8f0", strokeEnd: "#2b8fd4",
    textFill: "#1a3a5c", symbol: "🍃",
  };
  return {
    gradTop: "#e84030", gradBottom: "#c02818",
    strokeStart: "#a82010", strokeEnd: "#801808",
    textFill: "#fff8f0", symbol: "🍁",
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
                <svg viewBox="0 0 220 250" className="w-[130px] 2xl:w-[190px] h-auto" style={{ filter: `drop-shadow(0 3px 8px ${theme.strokeEnd}55)`, marginBottom: '-15px' }}>
                  <defs>
                    <linearGradient id="leafGradCompact" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor={theme.gradTop} />
                      <stop offset="100%" stopColor={theme.gradBottom} />
                    </linearGradient>
                    <linearGradient id="leafStrokeCompact" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={theme.strokeStart} />
                      <stop offset="100%" stopColor={theme.strokeEnd} />
                    </linearGradient>
                  </defs>
                  {/* Realistic maple leaf */}
                  <path
                    d="M110,12 C112,20 115,30 118,38 C124,32 138,18 148,12 C146,22 142,34 138,42 C144,40 158,36 170,34 C162,42 150,54 142,62 C150,60 168,58 184,58 C172,66 154,76 144,82 C152,84 166,92 178,100 C164,98 148,96 138,96 C142,102 150,116 156,128 C146,120 132,110 124,104 C122,112 118,128 116,142 C114,142 112,142 110,142 C108,128 104,112 102,104 C94,110 80,120 70,128 C76,116 84,102 88,96 C78,96 62,98 48,100 C60,92 74,84 82,82 C72,76 54,66 42,58 C58,58 76,60 84,62 C76,54 64,42 56,34 C68,36 82,40 88,42 C84,34 80,22 78,12 C88,18 102,32 108,38 C111,30 114,20 110,12 Z"
                    fill="url(#leafGradCompact)"
                    stroke="url(#leafStrokeCompact)"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  {/* Stem */}
                  <path d="M110,142 Q112,165 108,190 Q106,200 110,210" stroke={theme.strokeEnd} strokeWidth="4" fill="none" strokeLinecap="round" />
                  {/* Veins */}
                  <line x1="110" y1="42" x2="110" y2="140" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
                  <line x1="110" y1="65" x2="80" y2="42" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                  <line x1="110" y1="65" x2="140" y2="42" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                  <line x1="110" y1="82" x2="145" y2="82" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                  <line x1="110" y1="82" x2="75" y2="82" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                  <text x="110" y="78" textAnchor="middle" dominantBaseline="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="18" letterSpacing="1">
                    <tspan stroke="#ffffff" strokeWidth="4" fill="none" strokeLinejoin="round">{theme.symbol}</tspan>
                    <tspan fill={theme.textFill} x="110" dy="0">{theme.symbol}</tspan>
                  </text>
                  <text x="110" y="100" textAnchor="middle" dominantBaseline="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="16" letterSpacing="2">
                    <tspan stroke="#ffffff" strokeWidth="4" fill="none" strokeLinejoin="round">V.{getWeekNumber(today)}</tspan>
                    <tspan fill={theme.textFill} x="110" dy="0">V.{getWeekNumber(today)}</tspan>
                  </text>
                </svg>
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
                <svg viewBox="0 0 220 250" className="w-[170px] 2xl:w-[230px] h-auto" style={{ marginRight: '-2mm', filter: `drop-shadow(0 4px 10px ${theme.strokeEnd}55)`, marginBottom: '-20px' }}>
                  <defs>
                    <linearGradient id="leafGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor={theme.gradTop} />
                      <stop offset="50%" stopColor={`${theme.gradTop}dd`} />
                      <stop offset="100%" stopColor={theme.gradBottom} />
                    </linearGradient>
                    <linearGradient id="leafStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={theme.strokeStart} />
                      <stop offset="100%" stopColor={theme.strokeEnd} />
                    </linearGradient>
                  </defs>
                  {/* Realistic maple leaf */}
                  <path
                    d="M110,12 C112,20 115,30 118,38 C124,32 138,18 148,12 C146,22 142,34 138,42 C144,40 158,36 170,34 C162,42 150,54 142,62 C150,60 168,58 184,58 C172,66 154,76 144,82 C152,84 166,92 178,100 C164,98 148,96 138,96 C142,102 150,116 156,128 C146,120 132,110 124,104 C122,112 118,128 116,142 C114,142 112,142 110,142 C108,128 104,112 102,104 C94,110 80,120 70,128 C76,116 84,102 88,96 C78,96 62,98 48,100 C60,92 74,84 82,82 C72,76 54,66 42,58 C58,58 76,60 84,62 C76,54 64,42 56,34 C68,36 82,40 88,42 C84,34 80,22 78,12 C88,18 102,32 108,38 C111,30 114,20 110,12 Z"
                    fill="url(#leafGrad)"
                    stroke="url(#leafStroke)"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  {/* Inner highlight */}
                  <path
                    d="M110,22 C112,28 114,35 117,40 C122,36 132,26 140,20 C138,28 136,36 133,42 C138,41 148,38 156,37 C150,43 142,52 137,58 C143,57 155,56 166,56 C158,62 146,70 140,75 C146,77 156,82 164,88 C154,87 144,86 138,86 C140,90 146,102 150,112 C143,106 135,98 130,94 C128,100 126,112 124,124 C120,124 116,124 112,124 C110,112 108,100 106,94 C101,98 93,106 86,112 C90,102 96,90 98,86 C92,86 82,87 72,88 C80,82 90,77 96,75 C90,70 78,62 70,56 C81,56 93,57 99,58 C94,52 86,43 80,37 C88,38 98,41 103,42 C100,36 98,28 96,20 C104,26 114,36 119,40 C116,35 114,28 110,22 Z"
                    fill="none"
                    stroke="rgba(255,255,255,0.35)"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  {/* Veins */}
                  <line x1="110" y1="40" x2="110" y2="140" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                  <line x1="110" y1="60" x2="82" y2="40" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                  <line x1="110" y1="60" x2="138" y2="40" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                  <line x1="110" y1="78" x2="145" y2="78" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
                  <line x1="110" y1="78" x2="75" y2="78" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
                  <line x1="110" y1="95" x2="85" y2="105" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                  <line x1="110" y1="95" x2="135" y2="105" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                  {/* Stem */}
                  <path d="M110,142 Q112,170 108,195 Q106,210 110,225" stroke={theme.strokeEnd} strokeWidth="4.5" fill="none" strokeLinecap="round" />
                  <text x="110" y="74" textAnchor="middle" dominantBaseline="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="20" letterSpacing="1">
                    <tspan stroke="#ffffff" strokeWidth="5" fill="none" strokeLinejoin="round">{theme.symbol}</tspan>
                    <tspan fill={theme.textFill} x="110" dy="0">{theme.symbol}</tspan>
                  </text>
                  <text x="110" y="98" textAnchor="middle" dominantBaseline="middle" fontFamily="'Nunito', sans-serif" fontWeight="900" fontSize="20" letterSpacing="2">
                    <tspan stroke="#ffffff" strokeWidth="5" fill="none" strokeLinejoin="round">V.{getWeekNumber(today)}</tspan>
                    <tspan fill={theme.textFill} x="110" dy="0">V.{getWeekNumber(today)}</tspan>
                  </text>
                </svg>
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
             <div className="flex items-center justify-center gap-2" style={{ marginTop: compact ? undefined : '-2mm', marginLeft: '-3mm' }}>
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
