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

const InfoCardsGrid = () => {
  // Set to false for normal operation, true for demo with special days
  const DEMO_MODE = true;
  
  const [upcomingDays, setUpcomingDays] = useState<UpcomingDay[]>(
    DEMO_MODE ? [{ name: "Kung Carl XVI Gustafs namnsdag", weekday: "Onsdag", date: "28/1" }] : []
  );
  const [isLoading, setIsLoading] = useState(!DEMO_MODE);
  const today = new Date();

  useEffect(() => {
    // Skip API fetch in demo mode
    if (DEMO_MODE) return;
    
    const fetchWeekSpecialDays = async () => {
      try {
        const currentDayOfWeek = today.getDay();
        const daysUntilSunday = currentDayOfWeek === 0 ? 0 : 7 - currentDayOfWeek;
        
        if (daysUntilSunday > 0) {
          const upcoming: UpcomingDay[] = [];
          
          for (let i = 1; i <= daysUntilSunday; i++) {
            const futureDate = new Date(today);
            futureDate.setDate(today.getDate() + i);
            
            // Skip weekends (Saturday = 6, Sunday = 0)
            const dayOfWeek = futureDate.getDay();
            if (dayOfWeek === 0 || dayOfWeek === 6) {
              continue;
            }
            
            const fYear = futureDate.getFullYear();
            const fMonth = futureDate.getMonth() + 1;
            const fDay = futureDate.getDate();
            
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
        }
      } catch (error) {
        console.error("Failed to fetch upcoming special days:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWeekSpecialDays();
  }, []);

  const hasSpecialDays = upcomingDays.length > 0;
  const gridCols = hasSpecialDays ? "md:grid-cols-4" : "md:grid-cols-3";

  return (
    <div className={`grid grid-cols-1 ${gridCols} gap-3 2xl:gap-5 mb-4 2xl:mb-6`}>
      <WeatherCard />
      <DateDisplay />
      {hasSpecialDays && (
        <Card className="p-6 2xl:p-10 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
          <div className="flex items-start gap-3 2xl:gap-5">
            <Star className="w-10 h-10 2xl:w-16 2xl:h-16 text-yellow-400 fill-yellow-400 flex-shrink-0" />
            <div className="flex flex-col gap-2" style={{ fontFamily: "'Caveat', cursive" }}>
              <p className="text-4xl 2xl:text-5xl font-bold text-foreground">Visste du?</p>
              {upcomingDays.map((upcoming, index) => (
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
