export interface MealOverrideItem {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

type Override = { meal_name: string; description: string | null } | null;

// Tillfälliga matsedelsöverskrifter
const WEEK_OVERRIDES: Record<string, Override> = {
  "2026-08-03": { meal_name: "Hooman överraskar", description: null },
  "2026-08-04": { meal_name: "Hooman överraskar", description: null },
  "2026-08-05": { meal_name: "Hooman överraskar", description: null },
  "2026-08-06": { meal_name: "Hooman överraskar", description: null },
  "2026-08-07": { meal_name: "Hooman överraskar", description: null },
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
