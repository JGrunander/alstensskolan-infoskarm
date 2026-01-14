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

  const isTomorrow = (dateString: string) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return dateString === tomorrow.toISOString().split("T")[0];
  };

  const isYesterday = (dateString: string) => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return dateString === yesterday.toISOString().split("T")[0];
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("sv-SE", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  };

  // Check if today is Monday (show full week view)
  const isMonday = () => {
    return new Date().getDay() === 1;
  };

  // Organize meals: today, tomorrow, future days, past days
  const getOrganizedMeals = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayMeal = meals.find(meal => isToday(meal.date));
    const tomorrowMeal = meals.find(meal => isTomorrow(meal.date));
    const yesterdayMeal = meals.find(meal => isYesterday(meal.date));
    
    // Future meals (after tomorrow)
    const futureMeals = meals
      .filter(meal => {
        const mealDate = new Date(meal.date);
        mealDate.setHours(0, 0, 0, 0);
        return mealDate > today && !isTomorrow(meal.date) && !isToday(meal.date);
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()); // earliest first
    
    // Past meals (before today, excluding yesterday which is handled separately)
    const pastMeals = meals
      .filter(meal => {
        const mealDate = new Date(meal.date);
        mealDate.setHours(0, 0, 0, 0);
        return mealDate < today && !isYesterday(meal.date);
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // newest first
    
    return { todayMeal, tomorrowMeal, yesterdayMeal, futureMeals, pastMeals };
  };

  if (loading) {
    return (
      <Card className="p-6">
        <p className="text-center text-muted-foreground">Laddar matsedel...</p>
      </Card>
    );
  }

  const { todayMeal, tomorrowMeal, yesterdayMeal, futureMeals, pastMeals } = getOrganizedMeals();

  return (
    <Card className="p-6 2xl:p-8 bg-card">
      <div className="flex items-center gap-3 mb-4">
        <UtensilsCrossed className="w-8 h-8 2xl:w-10 2xl:h-10 text-primary" />
        <div>
          <h2 className="text-2xl 2xl:text-3xl font-bold text-foreground">Veckans Matsedel</h2>
          <p className="text-muted-foreground text-sm">Måndagar till Fredagar</p>
        </div>
      </div>

      {meals.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-lg font-semibold text-foreground mb-1">🎄 Skolan är stängd</p>
          <p className="text-muted-foreground text-sm">Ingen matsedel denna vecka</p>
        </div>
      ) : isMonday() ? (
        /* Monday: Show full week's menu */
        <div className="space-y-3">
          {meals.map((meal) => (
            <div
              key={meal.id}
              className={`p-3 2xl:p-4 rounded-lg border ${
                isToday(meal.date)
                  ? "bg-primary/10 border-primary shadow-md"
                  : "bg-muted/30 border-border"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-sm font-semibold uppercase ${
                  isToday(meal.date) ? "text-primary" : "text-muted-foreground"
                }`}>
                  {formatDate(meal.date)}
                </span>
                {isToday(meal.date) && (
                  <span className="px-3 py-1 text-xs font-bold bg-primary text-primary-foreground rounded-full">
                    IDAG
                  </span>
                )}
              </div>
              <h3 className={`font-bold text-foreground ${
                isToday(meal.date) ? "text-xl 2xl:text-2xl" : "text-lg"
              }`}>
                {meal.meal_name}
              </h3>
              {meal.description && (
                <p className="text-sm text-muted-foreground mt-1">{meal.description}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        /* Other days: Show today first, tomorrow, then others */
        <div className="space-y-3">
          {/* Today's meal - prominent */}
          {todayMeal && (
            <div className="p-4 2xl:p-5 rounded-xl border-2 bg-primary/10 border-primary shadow-md">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold uppercase text-primary">
                  {formatDate(todayMeal.date)}
                </span>
                <span className="px-3 py-1 text-xs font-bold bg-primary text-primary-foreground rounded-full">
                  IDAG
                </span>
              </div>
              <h3 className="text-xl 2xl:text-2xl font-bold text-foreground">
                {todayMeal.meal_name}
              </h3>
              {todayMeal.description && (
                <p className="text-sm text-muted-foreground mt-1">{todayMeal.description}</p>
              )}
            </div>
          )}

          {/* Tomorrow's meal */}
          {tomorrowMeal && (
            <div className="p-3 2xl:p-4 rounded-lg border bg-muted/30 border-border">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold uppercase text-muted-foreground">
                  {formatDate(tomorrowMeal.date)}
                </span>
                <span className="px-2 py-0.5 text-xs font-medium bg-muted text-muted-foreground rounded-full">
                  IMORGON
                </span>
              </div>
              <h3 className="text-lg font-semibold text-foreground">
                {tomorrowMeal.meal_name}
              </h3>
            </div>
          )}

          {/* Future meals - same style as tomorrow */}
          {futureMeals.map((meal) => (
            <div key={meal.id} className="p-3 2xl:p-4 rounded-lg border bg-muted/30 border-border">
              <span className="text-xs font-semibold uppercase text-muted-foreground block mb-1">
                {formatDate(meal.date)}
              </span>
              <h3 className="text-lg font-semibold text-foreground">
                {meal.meal_name}
              </h3>
            </div>
          ))}

          {/* Past days - compact grid */}
          {(yesterdayMeal || pastMeals.length > 0) && (
            <div className="grid grid-cols-3 gap-2">
              {pastMeals.map((meal) => (
                <div
                  key={meal.id}
                  className="p-2 2xl:p-3 rounded-lg border bg-muted/20 border-border/50"
                >
                  <span className="text-xs font-semibold uppercase text-muted-foreground block mb-0.5">
                    {formatDate(meal.date).split(' ')[0]}
                  </span>
                  <p className="text-sm font-medium text-foreground line-clamp-2">
                    {meal.meal_name}
                  </p>
                </div>
              ))}
              {yesterdayMeal && (
                <div className="p-2 2xl:p-3 rounded-lg border bg-muted/20 border-border/50">
                  <span className="text-xs font-semibold uppercase text-muted-foreground block mb-0.5">
                    {formatDate(yesterdayMeal.date).split(' ')[0].toUpperCase()}
                  </span>
                  <p className="text-sm font-medium text-foreground line-clamp-2">
                    {yesterdayMeal.meal_name}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Card>
  );
};

export default MealSchedule;
