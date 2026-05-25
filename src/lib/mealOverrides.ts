export interface MealOverrideItem {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

type Override = { meal_name: string; description: string | null } | null;

// Tillfälliga matsedelsöverskrifter
// null = dölj måltiden helt för det datumet
const WEEK_OVERRIDES: Record<string, Override> = {
  "2026-05-25": {
    meal_name: "Blodpudding",
    description: "Vegetarisk: Potatisbullar",
  },
  "2026-05-26": null,
  "2026-05-27": null,
  "2026-05-28": null,
  "2026-05-29": null,
};

export const applyTemporaryMealOverrides = <T extends MealOverrideItem>(meals: T[]): T[] => {
  const result: T[] = [];
  for (const meal of meals) {
    if (meal.date in WEEK_OVERRIDES) {
      const override = WEEK_OVERRIDES[meal.date];
      if (override === null) continue; // dölj
      result.push({ ...meal, meal_name: override.meal_name, description: override.description });
    } else {
      result.push(meal);
    }
  }
  return result;
};
