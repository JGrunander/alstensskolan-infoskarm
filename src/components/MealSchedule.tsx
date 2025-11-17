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
      
      // Calculate start and end of current week
      const startOfWeek = new Date(today);
      const dayOfWeek = startOfWeek.getDay();
      const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Monday as first day
      startOfWeek.setDate(startOfWeek.getDate() + diff);
      startOfWeek.setHours(0, 0, 0, 0);
      
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(endOfWeek.getDate() + 4); // Friday
      endOfWeek.setHours(23, 59, 59, 999);
      
      // Fetch meals from database for current week
      const { data: mealsData, error: mealsError } = await supabase
        .from("meals")
        .select("*")
        .gte("date", startOfWeek.toISOString().split("T")[0])
        .lte("date", endOfWeek.toISOString().split("T")[0])
        .order("date", { ascending: true });

      if (mealsError) throw mealsError;

      // If no meals found in database, fetch from API
      if (!mealsData || mealsData.length === 0) {
        console.log("No meals in database, fetching from API...");
        const { data: apiData, error: apiError } = await supabase.functions.invoke(
          "fetch-meals",
          {
            body: { week: weekNumber, year }
          }
        );

        if (apiError) throw apiError;
        
        // Fetch again from database after API call
        const { data: newMealsData, error: newMealsError } = await supabase
          .from("meals")
          .select("*")
          .gte("date", startOfWeek.toISOString().split("T")[0])
          .lte("date", endOfWeek.toISOString().split("T")[0])
          .order("date", { ascending: true });
          
        if (newMealsError) throw newMealsError;
        setMeals(newMealsData || []);
      } else {
        setMeals(mealsData);
      }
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
