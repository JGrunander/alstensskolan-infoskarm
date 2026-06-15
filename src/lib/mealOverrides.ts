export interface MealOverrideItem {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

type Override = { meal_name: string; description: string | null } | null;

// Tillfälliga matsedelsöverskrifter v.24 2026
const WEEK_OVERRIDES: Record<string, Override> = {
  "2026-06-08": {
    meal_name: "Stroganoffgryta, jasminris",
    description: null,
  },
  "2026-06-09": {
    meal_name: "Helstekt laxfilé, potatis, örtmajo",
    description: null,
  },
  "2026-06-10": {
    meal_name: "Åk F–5: Korv och bröd ute. Åk 6: Avslutningslunch",
    description: null,
  },
  "2026-06-11": {
    meal_name: "Pytt i panna, rödbetor",
    description: null,
  },
  "2026-06-12": {
    meal_name: "Kycklingschnitzel, potatis, gräddsås",
    description: null,
  },
  "2026-06-15": {
    meal_name: "Chicken nuggets, ris",
    description: null,
  },
};

export const applyTemporaryMealOverrides = <T extends MealOverrideItem>(meals: T[]): T[] => {
  const dates = new Set(meals.map((m) => m.date));
  const result: T[] = [];

  for (const meal of meals) {
    if (meal.date in WEEK_OVERRIDES) {
      const override = WEEK_OVERRIDES[meal.date];
      if (override === null) continue;
      result.push({ ...meal, meal_name: override.meal_name, description: override.description });
    } else {
      result.push(meal);
    }
  }

  // Lägg till overrides för datum som saknas i meals
  for (const [date, override] of Object.entries(WEEK_OVERRIDES)) {
    if (override && !dates.has(date)) {
      result.push({
        id: `override-${date}`,
        date,
        meal_name: override.meal_name,
        description: override.description,
      } as T);
    }
  }

  return result;
};
