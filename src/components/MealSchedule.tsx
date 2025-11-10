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
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay() + 1); // Monday
      
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 4); // Friday

      const { data, error } = await supabase
        .from("meals")
        .select("*")
        .gte("date", startOfWeek.toISOString().split("T")[0])
        .lte("date", endOfWeek.toISOString().split("T")[0])
        .order("date", { ascending: true });

      if (error) throw error;

      setMeals(data || []);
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
