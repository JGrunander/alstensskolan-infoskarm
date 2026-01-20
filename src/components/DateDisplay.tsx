import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Calendar, Flag } from "lucide-react";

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

const DateDisplay = () => {
  const [specialDay, setSpecialDay] = useState<string | null>(null);
  const [upcomingDays, setUpcomingDays] = useState<UpcomingDay[]>([
    // TEMPORARY EXAMPLE - Remove after testing
    { name: "FN-dagen", weekday: "Lördag", date: "24/10" },
    { name: "Kung Carl XVI Gustafs namnsdag", weekday: "Onsdag", date: "28/1" }
  ]);
  const today = new Date();

  useEffect(() => {
    const fetchWeekSpecialDays = async () => {
      try {
        const year = today.getFullYear();
        const month = today.getMonth() + 1;
        const day = today.getDate();
        
        // Fetch today's data
        const todayResponse = await fetch(
          `https://sholiday.faboul.se/dagar/v2.1/${year}/${month}/${day}`
        );
        const todayData = await todayResponse.json();
        
        if (todayData.dagar && todayData.dagar[0]) {
          const dayData: CalendarData = todayData.dagar[0];
          const special = dayData.helgdag || dayData.flaggdag || dayData.klpidag;
          if (special && special.trim() !== "") {
            setSpecialDay(special);
          }
        }

        // Calculate the remaining days of the week (after today)
        const currentDayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
        const daysUntilSunday = currentDayOfWeek === 0 ? 0 : 7 - currentDayOfWeek;
        
        if (daysUntilSunday > 0) {
          const upcoming: UpcomingDay[] = [];
          
          for (let i = 1; i <= daysUntilSunday; i++) {
            const futureDate = new Date(today);
            futureDate.setDate(today.getDate() + i);
            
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
        console.error("Failed to fetch special days:", error);
      }
    };

    fetchWeekSpecialDays();
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("sv-SE", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getWeekNumber = (date: Date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  };

  return (
    <Card className="p-6 2xl:p-10 bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
      <div className="flex items-center gap-3 2xl:gap-5">
        <Calendar className="w-8 h-8 2xl:w-14 2xl:h-14 text-secondary" />
        <div>
          <p className="text-xl 2xl:text-3xl font-bold text-foreground capitalize">
            {formatDate(today)} (Vecka {getWeekNumber(today)})
          </p>
          {specialDay && (
            <div className="flex items-center gap-1.5 mt-1">
              <Flag className="w-3 h-3 2xl:w-4 2xl:h-4 text-accent" />
              <p className="text-sm 2xl:text-lg text-muted-foreground font-medium">{specialDay}</p>
            </div>
          )}
          {upcomingDays.length > 0 && (
            <div className="flex flex-col gap-0.5 mt-1">
              {upcomingDays.map((upcoming, index) => (
                <div key={index} className="flex items-center gap-1.5">
                  <Flag className="w-3 h-3 2xl:w-4 2xl:h-4 text-accent/70" />
                  <p className="text-sm 2xl:text-lg text-muted-foreground font-medium">
                    Kommande: {upcoming.name} - {upcoming.weekday} {upcoming.date}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default DateDisplay;
