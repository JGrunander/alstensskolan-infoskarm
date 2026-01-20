import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Calendar, Flag } from "lucide-react";

interface CalendarData {
  flaggdag?: string;
  helgdag?: string;
  klpidag?: string;
}

const DateDisplay = () => {
  const [specialDay, setSpecialDay] = useState<string | null>(null);
  const today = new Date();

  useEffect(() => {
    const fetchSpecialDay = async () => {
      try {
        const year = today.getFullYear();
        const month = today.getMonth() + 1;
        const day = today.getDate();
        
        const response = await fetch(
          `https://sholiday.faboul.se/dagar/v2.1/${year}/${month}/${day}`
        );
        const data = await response.json();
        
        if (data.dagar && data.dagar[0]) {
          const dayData: CalendarData = data.dagar[0];
          // Prioritize: helgdag (holiday) > flaggdag (flag day) > klpidag (special day)
          const special = dayData.helgdag || dayData.flaggdag || dayData.klpidag;
          if (special && special.trim() !== "") {
            setSpecialDay(special);
          }
        }
      } catch (error) {
        console.error("Failed to fetch special day:", error);
      }
    };

    fetchSpecialDay();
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
            {formatDate(today)} <span className="ml-2 px-2.5 py-0.5 2xl:px-3 2xl:py-1 bg-secondary/20 text-secondary rounded-full text-lg 2xl:text-2xl font-semibold">v.{getWeekNumber(today)}</span>
          </p>
          {specialDay && (
            <div className="flex items-center gap-1.5 mt-1">
              <Flag className="w-3 h-3 2xl:w-4 2xl:h-4 text-accent" />
              <p className="text-sm 2xl:text-lg text-muted-foreground font-medium">{specialDay}</p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default DateDisplay;
