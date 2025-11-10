import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { UtensilsCrossed } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Meal {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

const MealSchedule = () => {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchMeals();
  }, []);

  const fetchMeals = async () => {
    try {
      const today = new Date();
      const weekNumber = getWeekNumber(today);
      const year = today.getFullYear();
      
      // Fetch from matiskolan.se
      const response = await fetch(
        `https://www.matiskolan.se/Meny/nackagymnasium?VeckaNr=${weekNumber}&IsoYear=${year}`,
        { mode: 'cors' }
      );
      
      const html = await response.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      // Parse meals from the page
      const parsedMeals: Meal[] = [];
      const days = ['Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag'];
      
      days.forEach((day) => {
        const dayHeader = Array.from(doc.querySelectorAll('h3')).find(
          h => h.textContent?.includes(day)
        );
        
        if (dayHeader) {
          const dateMatch = dayHeader.textContent?.match(/\d{4}-\d{2}-\d{2}/);
          if (dateMatch) {
            const date = dateMatch[0];
            const ul = dayHeader.nextElementSibling;
            
            if (ul?.tagName === 'UL') {
              const items = Array.from(ul.querySelectorAll('li')).map(
                li => li.textContent?.trim() || ''
              );
              
              const meal_name = items.join(' / ');
              
              parsedMeals.push({
                id: date,
                date,
                meal_name,
                description: null
              });
            }
          }
        }
      });
      
      setMeals(parsedMeals);
    } catch (error) {
      console.error("Error fetching meals:", error);
      toast({
        title: "Fel",
        description: "Kunde inte hämta matsedeln",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getWeekNumber = (date: Date): number => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  };

  const isToday = (dateString: string) => {
    const today = new Date().toISOString().split("T")[0];
    return dateString === today;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("sv-SE", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <Card className="p-8">
        <p className="text-center text-muted-foreground">Laddar matsedel...</p>
      </Card>
    );
  }

  return (
    <Card className="p-8 bg-card">
      <div className="flex items-center gap-3 mb-6">
        <UtensilsCrossed className="w-10 h-10 text-primary" />
        <div>
          <h2 className="text-3xl font-bold text-foreground">Veckans Matsedel</h2>
          <p className="text-muted-foreground">Måndagar till Fredagar</p>
        </div>
      </div>

      {meals.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">
          Ingen matsedel tillgänglig för denna vecka
        </p>
      ) : (
        <div className="space-y-4">
          {meals.map((meal) => (
            <div
              key={meal.id}
              className={`p-4 rounded-lg border transition-all ${
                isToday(meal.date)
                  ? "bg-primary/10 border-primary shadow-md scale-105"
                  : "bg-muted/30 border-border hover:border-primary/50"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-sm font-semibold uppercase ${
                        isToday(meal.date) ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {formatDate(meal.date)}
                    </span>
                    {isToday(meal.date) && (
                      <span className="px-2 py-1 text-xs font-bold bg-primary text-primary-foreground rounded-full">
                        IDAG
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-1">
                    {meal.meal_name}
                  </h3>
                  {meal.description && (
                    <p className="text-sm text-muted-foreground">{meal.description}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default MealSchedule;
