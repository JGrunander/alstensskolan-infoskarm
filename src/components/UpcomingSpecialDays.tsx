import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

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

const UpcomingSpecialDays = () => {
  const [upcomingDays, setUpcomingDays] = useState<UpcomingDay[]>([
    // TEMPORARY EXAMPLE - Remove after testing
    { name: "Kung Carl XVI Gustafs namnsdag", weekday: "Onsdag", date: "28/1" }
  ]);
  const today = new Date();

  // TEMPORARY: Commented out to show example data
  // useEffect(() => {
  //   const fetchWeekSpecialDays = async () => {
  //     try {
  //       const currentDayOfWeek = today.getDay();
  //       const daysUntilSunday = currentDayOfWeek === 0 ? 0 : 7 - currentDayOfWeek;
  //       
  //       if (daysUntilSunday > 0) {
  //         const upcoming: UpcomingDay[] = [];
  //         
  //         for (let i = 1; i <= daysUntilSunday; i++) {
  //           const futureDate = new Date(today);
  //           futureDate.setDate(today.getDate() + i);
  //           
  //           // Skip weekends (Saturday = 6, Sunday = 0)
  //           const dayOfWeek = futureDate.getDay();
  //           if (dayOfWeek === 0 || dayOfWeek === 6) {
  //             continue;
  //           }
  //           
  //           const fYear = futureDate.getFullYear();
  //           const fMonth = futureDate.getMonth() + 1;
  //           const fDay = futureDate.getDate();
  //           
  //           const response = await fetch(
  //             `https://sholiday.faboul.se/dagar/v2.1/${fYear}/${fMonth}/${fDay}`
  //           );
  //           const data = await response.json();
  //           
  //           if (data.dagar && data.dagar[0]) {
  //             const dayInfo: CalendarData = data.dagar[0];
  //             const special = dayInfo.helgdag || dayInfo.flaggdag || dayInfo.klpidag;
  //             if (special && special.trim() !== "") {
  //               upcoming.push({
  //                 name: special,
  //                 weekday: dayInfo.veckodag,
  //                 date: `${fDay}/${fMonth}`
  //               });
  //             }
  //           }
  //         }
  //         
  //         setUpcomingDays(upcoming);
  //       }
  //     } catch (error) {
  //       console.error("Failed to fetch upcoming special days:", error);
  //     }
  //   };
  //
  //   fetchWeekSpecialDays();
  // }, []);

  // Don't render anything if there are no upcoming special days
  if (upcomingDays.length === 0) {
    return null;
  }

  return (
    <Card className="p-6 2xl:p-10 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
      <div className="flex items-start gap-3 2xl:gap-5">
        <Sparkles className="w-8 h-8 2xl:w-14 2xl:h-14 text-accent flex-shrink-0" />
        <div className="flex flex-col gap-1">
          <p className="text-lg 2xl:text-2xl font-bold text-foreground">Kommande denna vecka</p>
          {upcomingDays.map((upcoming, index) => (
            <p key={index} className="text-base 2xl:text-xl text-muted-foreground font-medium">
              {upcoming.name} - {upcoming.weekday} {upcoming.date}
            </p>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default UpcomingSpecialDays;
