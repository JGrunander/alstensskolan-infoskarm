import { useState, useEffect, ReactNode } from "react";
import DateDisplay from "@/components/DateDisplay";
import Nameday from "@/components/Nameday";
import WeatherCard from "@/components/WeatherCard";
import { Card } from "@/components/ui/card";
import { Star } from "lucide-react";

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

const getWeekdayPrefix = (dateStr: string, weekday: string): string => {
  const [day, month] = dateStr.split("/").map(Number);
  const today = new Date();
  const targetDate = new Date(today.getFullYear(), month - 1, day);
  
  // Reset time parts for accurate comparison
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const targetStart = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
  
  if (targetStart.getTime() === todayStart.getTime()) {
    return weekdayMapToday;
  } else if (targetStart > todayStart) {
    return weekdayMapBefore[weekday] || weekday;
  } else {
    return weekdayMapAfter[weekday] || weekday;
  }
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

const InfoCardsGrid = () => {
  const [upcomingDays, setUpcomingDays] = useState<UpcomingDay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [weekKey, setWeekKey] = useState<string>(getSchoolWeekStart().toISOString());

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
        const upcoming: UpcomingDay[] = [];
        
        // Get days remaining in current school week (Mon-Fri)
        const currentDayOfWeek = today.getDay();
        
        // Check today and remaining weekdays until Friday
        for (let i = 0; i <= 5; i++) {
          const checkDate = new Date(today);
          checkDate.setDate(today.getDate() + i);
          
          const dayOfWeek = checkDate.getDay();
          // Only check Mon-Fri (1-5)
          if (dayOfWeek === 0 || dayOfWeek === 6) continue;
          // Skip if we're past this day in current week
          if (i === 0 && currentDayOfWeek > 5) continue;
          
          const fYear = checkDate.getFullYear();
          const fMonth = checkDate.getMonth() + 1;
          const fDay = checkDate.getDate();
          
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
                date: `${fDay}/${fMonth}`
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

  const hasSpecialDays = displayDays.length > 0;
  const gridCols = hasSpecialDays ? "md:grid-cols-4" : "md:grid-cols-3";

  return (
    <div className={`grid grid-cols-1 ${gridCols} gap-3 2xl:gap-5 mb-4 2xl:mb-6`}>
      <WeatherCard />
      <DateDisplay compact={hasSpecialDays} />
      {hasSpecialDays && (
        <Card className="p-6 2xl:p-10 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
          <div className="flex items-start gap-3 2xl:gap-5">
            <Star className="w-10 h-10 2xl:w-16 2xl:h-16 text-yellow-400 fill-yellow-400 flex-shrink-0" />
            <div className="flex flex-col gap-2" style={{ fontFamily: "'Caveat', cursive" }}>
              <p className="text-4xl 2xl:text-5xl font-bold text-foreground">Visste du?</p>
              {displayDays.map((upcoming, index) => (
                <p key={index} className="text-3xl 2xl:text-4xl text-foreground font-semibold leading-relaxed">
                  {getWeekdayPrefix(upcoming.date, upcoming.weekday)} – {upcoming.name}
                </p>
              ))}
            </div>
          </div>
        </Card>
      )}
      <Nameday />
    </div>
  );
};

export default InfoCardsGrid;
