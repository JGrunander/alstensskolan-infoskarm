export interface MealOverrideItem {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

type Override = { meal_name: string; description: string | null } | null;

// Tillfälliga matsedelsöverskrifter v.23 2026
const WEEK_OVERRIDES: Record<string, Override> = {
  "2026-06-01": {
    meal_name: "Sprödbakad fisk, potatis, kall sås",
    description: null,
  },
  "2026-06-02": {
    meal_name: "Pasta vegonese, riven ost",
    description: null,
  },
  "2026-06-03": {
    meal_name: "Kycklinggryta, ris",
    description: null,
  },
  "2026-06-04": {
    meal_name: "Tomatsoppa med makaroner, ostsmörgås",
    description: null,
  },
  "2026-06-05": {
    meal_name: "Köttbullar, potatismos",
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
