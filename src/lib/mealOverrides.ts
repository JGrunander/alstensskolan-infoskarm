export interface MealOverrideItem {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

// Tillfälliga matsedelsöverskrifter
const WEEK_OVERRIDES: Record<string, { meal_name: string; description: string | null }> = {
  "2026-05-15": { meal_name: "Lammgryta och ris", description: null },
};

export const applyTemporaryMealOverrides = <T extends MealOverrideItem>(meals: T[]): T[] => {
  return meals.map((meal) => {
    const override = WEEK_OVERRIDES[meal.date];
    if (override) {
      return { ...meal, meal_name: override.meal_name, description: override.description };
    }
    return meal;
  });
};
