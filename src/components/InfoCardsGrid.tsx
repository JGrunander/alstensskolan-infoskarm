import { useState, useEffect, ReactNode } from "react";
import DateDisplay from "@/components/DateDisplay";
import Nameday from "@/components/Nameday";
import WeatherCard from "@/components/WeatherCard";
import { Card } from "@/components/ui/card";
import { Star, AlertTriangle, CalendarDays } from "lucide-react";
import semlaIcon from "@/assets/icons/semla.png";
import kanelbulleIcon from "@/assets/icons/kanelbulle.png";
import aptAlertIcon from "@/assets/icons/apt-alert.png";
import vikingHelmetIcon from "@/assets/icons/viking-kids.png";
import jerseyKidsIcon from "@/assets/icons/jersey-kids.png";
import { getThisWeekEvents, isMonday, WeeklyEvent } from "@/lib/weeklyEvents";

// Vikingadagen åk 4 (torsdag 28 maj 2026) — visas tis/ons/tors, döljs fredag
const VIKINGA_DAY = { y: 2026, m: 5, d: 28 };
// Matchtröjans dag (fredag 29 maj 2026) — visas ons/tors/fre, döljs lördag
const MATCH_DAY = { y: 2026, m: 5, d: 29 };
// Skolavslutning (torsdag 11 juni 2026) — visas hela sista skolveckan, döljs fredag
const SKOLAVSLUTNING_DAY = { y: 2026, m: 6, d: 11 };

const daysUntil = (y: number, m: number, d: number): number => {
  const t = new Date();
  const todayStart = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  const target = new Date(y, m - 1, d);
  return Math.round((target.getTime() - todayStart.getTime()) / 86400000);
};

const isVikingaWindow = (): boolean => {
  const diff = daysUntil(VIKINGA_DAY.y, VIKINGA_DAY.m, VIKINGA_DAY.d);
  return diff >= 0 && diff <= 5;
};
const isMatchWindow = (): boolean => {
  const diff = daysUntil(MATCH_DAY.y, MATCH_DAY.m, MATCH_DAY.d);
  return diff >= 0 && diff <= 5;
};
const isSkolavslutningWindow = (): boolean => {
  const diff = daysUntil(SKOLAVSLUTNING_DAY.y, SKOLAVSLUTNING_DAY.m, SKOLAVSLUTNING_DAY.d);
  return diff >= 0 && diff <= 7;
};
const getVikingaLabel = (): string => {
  const diff = daysUntil(VIKINGA_DAY.y, VIKINGA_DAY.m, VIKINGA_DAY.d);
  if (diff === 0) return "IDAG";
  if (diff === 1) return "IMORGON";
  return "PÅ TORSDAG";
};
const getMatchLabel = (): string => {
  const diff = daysUntil(MATCH_DAY.y, MATCH_DAY.m, MATCH_DAY.d);
  if (diff === 0) return "IDAG";
  if (diff === 1) return "IMORGON";
  return "PÅ FREDAG";
};
const getSkolavslutningLabel = (): string => {
  const diff = daysUntil(SKOLAVSLUTNING_DAY.y, SKOLAVSLUTNING_DAY.m, SKOLAVSLUTNING_DAY.d);
  if (diff === 0) return "IDAG";
  if (diff === 1) return "IMORGON";
  return "PÅ TORSDAG";
};

interface CalendarData {
  datum: string;
  veckodag: string;
  flaggdag?: string;
  helgdag?: string;
  klpidag?: string;
}

interface UpcomingDay {
  name: string;
  weekday: string;
  date: string;
  isThemeDay?: boolean;
}

const weekdayMapBefore: Record<string, string> = {
  "Måndag": "PÅ MÅNDAG",
  "Tisdag": "PÅ TISDAG",
  "Onsdag": "PÅ ONSDAG",
  "Torsdag": "PÅ TORSDAG",
  "Fredag": "PÅ FREDAG"
};

const weekdayMapToday: string = "IDAG";

const weekdayMapAfter: Record<string, string> = {
  "Måndag": "I MÅNDAGS",
  "Tisdag": "I TISDAGS",
  "Onsdag": "I ONSDAGS",
  "Torsdag": "I TORSDAGS",
  "Fredag": "I FREDAGS"
};

const getWeekdayPrefix = (dateStr: string, weekday: string, isThemeDay?: boolean): string => {
  const [day, month] = dateStr.split("/").map(Number);
  const today = new Date();
  const targetDate = new Date(today.getFullYear(), month - 1, day);
  
  // Reset time parts for accurate comparison
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const targetStart = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
  
  const diffMs = targetStart.getTime() - todayStart.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  
  if (diffDays === 0) {
    return weekdayMapToday;
  } else if (diffDays === 1) {
    return "IMORGON";
  } else if (targetStart > todayStart) {
    return weekdayMapBefore[weekday] || weekday;
  } else {
    return weekdayMapAfter[weekday] || weekday;
  }
};

// Hardcoded Swedish theme days (inofficiella temadagar)
// Some have fixed dates, others depend on Easter
const getEasterDate = (year: number): Date => {
  // Meeus/Jones/Butcher algorithm
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
};

const themeDayIcons: Record<string, string> = {
  "Semmeldagen (Fettisdagen)": semlaIcon,
  "Kanelbullens dag": kanelbulleIcon,
};

const getSwedishThemeDays = (year: number): { month: number; day: number; name: string }[] => {
  const easter = getEasterDate(year);
  const fettisdagen = new Date(easter);
  fettisdagen.setDate(easter.getDate() - 47);

  return [
    { month: 1, day: 13, name: "Tjugondag Knut" },
    { month: fettisdagen.getMonth() + 1, day: fettisdagen.getDate(), name: "Semmeldagen (Fettisdagen)" },
    { month: 2, day: 14, name: "Alla hjärtans dag" },
    { month: 3, day: 8, name: "Internationella kvinnodagen" },
    { month: 3, day: 25, name: "Våffeldagen" },
    { month: 4, day: 7, name: "Världshälsodagen" },
    { month: 4, day: 22, name: "Jordens dag" },
    { month: 5, day: 4, name: "Star Wars-dagen" },
    { month: 6, day: 6, name: "Sveriges nationaldag" },
    { month: 8, day: 8, name: "Internationella kattdagen" },
    { month: 9, day: 19, name: "Pratas som en pirat-dagen" },
    { month: 10, day: 1, name: "Kanelbullens dag" },
    { month: 10, day: 4, name: "Världsdjursdagen" },
    { month: 11, day: 6, name: "Gustav Adolfsdagen" },
    { month: 12, day: 10, name: "Nobeldagen" },
    { month: 12, day: 13, name: "Luciadagen" },
  ];
};

// Get Monday 00:00 of current school week (resets Sunday 23:59 -> Monday 00:00)
const getSchoolWeekStart = (): Date => {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const diff = day === 0 ? -6 : 1 - day; // If Sunday, go back to last Monday
  const monday = new Date(now);
  monday.setDate(now.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
};

// Check if current school week contains the first Thursday of the month
// Only show APT card up to and including the APT day (not after)
const isFirstThursdayWeek = (): { isAptWeek: boolean; aptDate: Date | null } => {
  const monday = getSchoolWeekStart();
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  
  for (let i = 0; i < 5; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    // Thursday (getDay() === 4) and date 1-7 means it's the first Thursday
    if (d.getDay() === 4 && d.getDate() <= 7) {
      const aptStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      // Only show if today is on or before the APT day
      if (todayStart.getTime() <= aptStart.getTime()) {
        return { isAptWeek: true, aptDate: d };
      }
      return { isAptWeek: false, aptDate: null };
    }
  }
  return { isAptWeek: false, aptDate: null };
};

const getAptDayLabel = (aptDate: Date): string => {
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const aptStart = new Date(aptDate.getFullYear(), aptDate.getMonth(), aptDate.getDate());
  const diff = (aptStart.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24);
  if (diff === 0) return "IDAG";
  if (diff === 1) return "IMORGON";
  if (diff > 1) return "TORSDAG";
  return "I TORSDAGS";
};

const InfoCardsGrid = () => {
  const [upcomingDays, setUpcomingDays] = useState<UpcomingDay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [weekKey, setWeekKey] = useState<string>(getSchoolWeekStart().toISOString());
  const [showApt, setShowApt] = useState(true); // Start with APT card visible
  const [showWeeklyEvents, setShowWeeklyEvents] = useState(false); // Mon: alternate with Visste du
  const [showVikinga, setShowVikinga] = useState(true);
  // Rotation index for the three special cards during viking week: 0=Visste du, 1=Vikinga, 2=Matchtröjan
  const [vikingaRotation, setVikingaRotation] = useState(0);

  const { isAptWeek, aptDate } = isFirstThursdayWeek();
  const weeklyEvents = getThisWeekEvents();
  const isMon = isMonday();
  const hasWeeklyEvents = isMon && weeklyEvents.length > 0;
  const showVikingaCardBase = isVikingaWindow();
  const showMatchCardBase = isMatchWindow();
  const isVikinga = showVikingaCardBase || showMatchCardBase;

  // Alternate between APT and Visste du every 10 minutes
  useEffect(() => {
    if (!isAptWeek) return;
    const interval = setInterval(() => {
      setShowApt(prev => !prev);
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [isAptWeek]);

  // On Mondays, alternate between "Denna vecka!" and "Visste du?" every 10 min
  useEffect(() => {
    if (!hasWeeklyEvents) return;
    const interval = setInterval(() => {
      setShowWeeklyEvents(prev => !prev);
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [hasWeeklyEvents]);

  // Build dynamic rotation list (0=Visste du, 1=Vikinga, 2=Matchtröjan)
  const rotationSlots: number[] = [0];
  if (showVikingaCardBase) rotationSlots.push(1);
  if (showMatchCardBase) rotationSlots.push(2);

  // Rotate between active special cards every 15 sec
  useEffect(() => {
    if (rotationSlots.length <= 1) return;
    const interval = setInterval(() => {
      setVikingaRotation(prev => (prev + 1) % rotationSlots.length);
    }, 15 * 1000);
    return () => clearInterval(interval);
  }, [rotationSlots.length]);
  const currentSlot = rotationSlots[vikingaRotation % rotationSlots.length] ?? 0;




  // Check for week reset at 23:59 Sunday (Swedish time)
  useEffect(() => {
    const checkWeekReset = () => {
      const now = new Date();
      const currentWeekStart = getSchoolWeekStart().toISOString();
      if (currentWeekStart !== weekKey) {
        setWeekKey(currentWeekStart);
        setUpcomingDays([]);
        setIsLoading(true);
      }
    };

    // Check every minute
    const interval = setInterval(checkWeekReset, 60000);
    return () => clearInterval(interval);
  }, [weekKey]);

  // Fetch special days for current school week (Mon-Fri)
  useEffect(() => {
    const fetchWeekSpecialDays = async () => {
      try {
        const today = new Date();
        const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const upcoming: UpcomingDay[] = [];
        const themeDays = getSwedishThemeDays(today.getFullYear());
        
        // Start from Monday of the current school week
        const monday = getSchoolWeekStart();
        
        // Loop Mon-Fri (5 days)
        for (let i = 0; i < 5; i++) {
          const checkDate = new Date(monday);
          checkDate.setDate(monday.getDate() + i);
          
          const fYear = checkDate.getFullYear();
          const fMonth = checkDate.getMonth() + 1;
          const fDay = checkDate.getDate();
          const checkDateStart = new Date(fYear, fMonth - 1, fDay);
          
          // Official days from API — only show today and future (hide past)
          if (checkDateStart.getTime() >= todayStart.getTime()) {
            const response = await fetch(
              `https://sholiday.faboul.se/dagar/v2.1/${fYear}/${fMonth}/${fDay}`
            );
            const data = await response.json();
            
            if (data.dagar && data.dagar[0]) {
              const dayInfo: CalendarData = data.dagar[0];
              const special = dayInfo.helgdag || dayInfo.flaggdag || dayInfo.klpidag;
              if (special && special.trim() !== "") {
                upcoming.push({
                  name: special,
                  weekday: dayInfo.veckodag,
                  date: `${fDay}/${fMonth}`,
                  isThemeDay: false,
                });
              }
            }
          }

          // Theme days — only show today and future days (not past)
          if (checkDateStart.getTime() >= todayStart.getTime()) {
            const themeMatch = themeDays.find(td => td.month === fMonth && td.day === fDay);
            if (themeMatch && !upcoming.some(u => u.date === `${fDay}/${fMonth}`)) {
              const weekdays = ["Söndag", "Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag"];
              upcoming.push({
                name: themeMatch.name,
                weekday: weekdays[checkDate.getDay()],
                date: `${fDay}/${fMonth}`,
                isThemeDay: true,
              });
            }
          }
        }
        
        setUpcomingDays(upcoming);
      } catch (error) {
        console.error("Failed to fetch upcoming special days:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWeekSpecialDays();
  }, [weekKey]);

  // DEMO: Temporary fake event for 5 minutes - REMOVE AFTER
  const DEMO_MODE = false;
  const demoData: UpcomingDay[] = DEMO_MODE ? [
    { name: "Internationella Pannkaksdagen", weekday: "Torsdag", date: `${new Date().getDate()}/${new Date().getMonth() + 1}` }
  ] : [];
  const displayDays = DEMO_MODE ? demoData : upcomingDays;

  const showSkolavslutningBase = isSkolavslutningWindow();
  const hasSpecialDaysData = displayDays.length > 0;
  const showSpecialCard = hasSpecialDaysData || isAptWeek || hasWeeklyEvents || isVikinga || showSkolavslutningBase;
  const gridCols = showSpecialCard ? "md:grid-cols-4" : "md:grid-cols-3";

  // Skolavslutning tar över hela slot:en under sista skolveckan
  const shouldShowSkolavslutningCard = showSkolavslutningBase;
  // Priority on Monday: APT (if active and toggle on) > Denna vecka (toggle on) > Visste du
  const shouldShowAptCard = !shouldShowSkolavslutningCard && isAptWeek && (showApt || (!hasSpecialDaysData && !hasWeeklyEvents && !isVikinga));
  const shouldShowWeeklyCard = !shouldShowSkolavslutningCard && !shouldShowAptCard && hasWeeklyEvents && (showWeeklyEvents || (!hasSpecialDaysData && !isVikinga));
  // Slot-based rotation: 1 = Vikinga, 2 = Matchtröjan, 0 = Visste du
  const shouldShowMatchCard = !shouldShowSkolavslutningCard && !shouldShowAptCard && !shouldShowWeeklyCard && showMatchCardBase && currentSlot === 2;
  const shouldShowVikingaCard = !shouldShowSkolavslutningCard && !shouldShowAptCard && !shouldShowWeeklyCard && showVikingaCardBase && currentSlot === 1;



  return (
    <div className={`grid grid-cols-1 ${gridCols} gap-2 2xl:gap-2.5 relative z-20`}>
      <WeatherCard compact={showSpecialCard} />
      <DateDisplay compact={showSpecialCard} />
      {showSpecialCard && (
        <>
           {shouldShowSkolavslutningCard ? (
            <Card className="p-0 border-0 overflow-hidden relative shadow-xl" style={{ background: 'linear-gradient(145deg, #fde68a 0%, #fbbf24 35%, #f59e0b 70%, #84cc16 100%)' }}>
              {/* Decorative sun + circles */}
              <div className="absolute -top-12 -right-12 w-52 h-52 rounded-full opacity-40" style={{ background: 'radial-gradient(circle, #fef9c3 0%, transparent 70%)' }} />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full opacity-25" style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)' }} />

              {/* Top banner */}
              <div className="px-5 pt-3 pb-2 2xl:px-7 2xl:pt-4 flex items-center justify-center gap-3" style={{ background: 'rgba(255,255,255,0.35)' }}>
                <span className="text-2xl">🎓</span>
                <p className="text-xl 2xl:text-2xl font-black uppercase tracking-[0.2em] text-center leading-tight" style={{ color: '#7c2d12' }}>
                  Skolavslutning
                </p>
                <span className="text-2xl">🌻</span>
              </div>

              <div className="px-5 pb-4 2xl:px-7 2xl:pb-5 relative z-10 flex items-center gap-4 2xl:gap-5" style={{ paddingTop: '6px' }}>
                <div className="flex-shrink-0 flex items-center justify-center w-44 h-44 2xl:w-52 2xl:h-52 drop-shadow-lg">
                  <span className="text-[7.5rem] 2xl:text-[9rem] leading-none">☀️</span>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-[2rem] 2xl:text-[2.5rem] font-black text-white leading-tight drop-shadow-md">
                    Sista skoldagen<br /><span className="underline">{getSkolavslutningLabel()}</span>
                  </p>
                  <p className="text-[2.2rem] 2xl:text-[2.7rem] font-black leading-none drop-shadow-md" style={{ color: '#7c2d12', fontFamily: "'Playfair Display', serif", fontStyle: 'italic' }}>
                    Västerledskyrkan
                  </p>
                  <p className="text-xl 2xl:text-2xl font-semibold mt-1 italic" style={{ color: '#fff7ed' }}>
                    Sommarlov, vi kommer! 🌸
                  </p>
                </div>
              </div>
            </Card>
          ) : shouldShowAptCard && aptDate ? (
            <Card className="p-0 border-0 overflow-hidden relative shadow-xl" style={{ background: 'linear-gradient(145deg, #dc2626 0%, #b91c1c 50%, #991b1b 100%)' }}>
              {/* Decorative circles */}
              <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #fbbf24 0%, transparent 70%)' }} />
              <div className="absolute -bottom-6 -left-6 w-32 h-32 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)' }} />
              
              {/* Top banner */}
              <div className="px-5 pt-3 pb-2 2xl:px-7 2xl:pt-4 flex items-center justify-center gap-3" style={{ background: 'rgba(0,0,0,0.15)' }}>
                <span className="text-2xl">🔔</span>
                <p className="text-xl 2xl:text-2xl font-black text-white uppercase tracking-[0.15em] text-center leading-tight">
                  Viktigt<br />meddelande
                </p>
                <span className="text-2xl">🔔</span>
              </div>

              <div className="px-5 pb-4 2xl:px-7 2xl:pb-5 relative z-10 flex items-center gap-4 2xl:gap-5" style={{ paddingTop: '0mm' }}>
                <img src={aptAlertIcon} alt="Viktigt meddelande" className="w-24 h-24 2xl:w-28 2xl:h-28 flex-shrink-0 object-contain drop-shadow-lg" />
                <div className="flex flex-col gap-1">
                  <p className="text-[2rem] 2xl:text-[2.5rem] font-black text-white leading-tight drop-shadow-md">
                    Tidig stängning<br /><span className="underline">{getAptDayLabel(aptDate)}</span>
                  </p>
                  <p className="text-[2.5rem] 2xl:text-[3rem] font-black leading-none drop-shadow-md" style={{ color: '#fde68a' }}>
                    kl. 15:15
                  </p>
                  <p className="text-xl 2xl:text-2xl text-white font-semibold mt-1 italic">
                    APT för personalen
                  </p>
                </div>
              </div>
            </Card>
          ) : shouldShowWeeklyCard ? (
            <Card className="p-6 2xl:p-10 bg-gradient-to-br from-primary/15 to-primary/5 border-primary/30">
              <div className="flex items-start gap-3 2xl:gap-5">
                <CalendarDays className="w-10 h-10 2xl:w-16 2xl:h-16 text-primary flex-shrink-0" />
                <div className="flex flex-col gap-0.5 -translate-y-[7mm]" style={{ fontFamily: "'Caveat', cursive" }}>
                  <p className="text-[2.42rem] 2xl:text-[3.02rem] font-bold text-foreground leading-tight">Denna vecka!</p>
                  {weeklyEvents.map((ev, index) => {
                    const [, , d] = ev.date.split("-");
                    return (
                      <p key={index} className="text-[1.81rem] 2xl:text-[2.42rem] text-foreground font-semibold leading-tight">
                        {ev.weekday} {parseInt(d, 10)} – {ev.name}
                      </p>
                    );
                  })}
                </div>
              </div>
            </Card>
          ) : shouldShowMatchCard ? (
            <Card className="p-0 border-0 overflow-hidden relative shadow-xl" style={{ background: 'linear-gradient(145deg, #0e7490 0%, #0891b2 45%, #06b6d4 100%)' }}>
              {/* Decorative circles */}
              <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full opacity-25" style={{ background: 'radial-gradient(circle, #fde68a 0%, transparent 70%)' }} />
              <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full opacity-15" style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)' }} />

              {/* Top banner */}
              <div className="px-5 pt-3 pb-2 2xl:px-7 2xl:pt-4 flex items-center justify-center gap-3" style={{ background: 'rgba(0,0,0,0.2)' }}>
                <span className="text-2xl">⚽</span>
                <p className="text-xl 2xl:text-2xl font-black uppercase tracking-[0.2em] text-center leading-tight" style={{ color: '#fde68a' }}>
                  Matchtröjans dag
                </p>
                <span className="text-2xl">🏆</span>
              </div>

              <div className="px-5 pb-4 2xl:px-7 2xl:pb-5 relative z-10 flex items-center gap-4 2xl:gap-5" style={{ paddingTop: '6px' }}>
                <img src={jerseyKidsIcon} alt="Barn i matchtröjor" width={1024} height={1024} loading="lazy" className="w-44 h-44 2xl:w-52 2xl:h-52 flex-shrink-0 object-contain drop-shadow-lg" />
                <div className="flex flex-col gap-1">
                  <p className="text-[2rem] 2xl:text-[2.5rem] font-black text-white leading-tight drop-shadow-md">
                    Ta på en matchtröja
                  </p>
                  <p className="text-[2.2rem] 2xl:text-[2.7rem] font-black leading-none drop-shadow-md" style={{ color: '#fde68a', fontFamily: "'Playfair Display', serif", fontStyle: 'italic' }}>
                    <span className="underline">{getMatchLabel()}</span>
                  </p>
                </div>
              </div>
            </Card>
          ) : shouldShowVikingaCard ? (
            <Card className="p-0 border-0 overflow-hidden relative shadow-xl" style={{ background: 'linear-gradient(145deg, #3a2a1a 0%, #5a3a22 45%, #7a4a28 100%)' }}>
              {/* Decorative runes/circles */}
              <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #f5d28a 0%, transparent 70%)' }} />
              <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)' }} />

              {/* Top banner */}
              <div className="px-5 pt-3 pb-2 2xl:px-7 2xl:pt-4 flex items-center justify-center gap-3" style={{ background: 'rgba(0,0,0,0.25)' }}>
                <span className="text-2xl">⚔️</span>
                <p className="text-xl 2xl:text-2xl font-black uppercase tracking-[0.2em] text-center leading-tight" style={{ color: '#f5d28a' }}>
                  Vikingadagen
                </p>
                <span className="text-2xl">🛡️</span>
              </div>

              <div className="px-5 pb-4 2xl:px-7 2xl:pb-5 relative z-10 flex items-center gap-4 2xl:gap-5" style={{ paddingTop: '6px' }}>
                <img src={vikingHelmetIcon} alt="Vikingabarn" width={1024} height={1024} loading="lazy" className="w-44 h-44 2xl:w-52 2xl:h-52 flex-shrink-0 object-contain drop-shadow-lg" />
                <div className="flex flex-col gap-1">
                  <p className="text-[2rem] 2xl:text-[2.5rem] font-black text-white leading-tight drop-shadow-md">
                    Åk 4 blir vikingar<br /><span className="underline">{getVikingaLabel()}</span>
                  </p>
                  <p className="text-[2.2rem] 2xl:text-[2.7rem] font-black leading-none drop-shadow-md" style={{ color: '#f5d28a', fontFamily: "'Playfair Display', serif", fontStyle: 'italic' }}>
                    Heldag 28 maj
                  </p>
                  <p className="text-xl 2xl:text-2xl font-semibold mt-1 italic" style={{ color: '#fde8c0' }}>
                    Tunikor, sköldar &amp; sagor
                  </p>
                </div>
              </div>
            </Card>
          ) : hasSpecialDaysData ? (
            <Card className="p-6 2xl:p-10 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
              <div className="flex items-start gap-3 2xl:gap-5">
                {(() => {
                  const themeIcon = displayDays.find(d => d.isThemeDay && themeDayIcons[d.name]);
                  if (themeIcon) {
                    return <img src={themeDayIcons[themeIcon.name]} alt={themeIcon.name} className="w-24 h-24 2xl:w-32 2xl:h-32 flex-shrink-0 object-contain rounded-xl" />;
                  }
                  return <Star className="w-10 h-10 2xl:w-16 2xl:h-16 text-yellow-400 fill-yellow-400 flex-shrink-0" />;
                })()}
                <div className="flex flex-col gap-0.5 -translate-y-[7mm]" style={{ fontFamily: "'Caveat', cursive" }}>
                  <p className="text-[2.78rem] 2xl:text-[3.47rem] font-bold text-foreground leading-tight">Visste du?</p>
                  {displayDays.map((upcoming, index) => (
                    <p key={index} className="text-[2.08rem] 2xl:text-[2.78rem] text-foreground font-semibold leading-tight">
                      {getWeekdayPrefix(upcoming.date, upcoming.weekday, upcoming.isThemeDay)} – {upcoming.name}
                    </p>
                  ))}
                </div>
              </div>
            </Card>
          ) : null}
        </>
      )}
      <Nameday />
    </div>
  );
};

export default InfoCardsGrid;
