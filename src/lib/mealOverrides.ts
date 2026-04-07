export interface MealOverrideItem {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

// Påsklovsveckan 2026 - egen matsedel
const WEEK_OVERRIDES: Record<string, { meal_name: string; description: string | null }> = {
  "2026-04-06": { meal_name: "Annandag påsk – Fritids stängt", description: null },
  "2026-04-07": { meal_name: "Kökets fried rice", description: "Mellanmål: Pannkakor med vispgrädde" },
  "2026-04-08": { meal_name: "Vegetarisk schnitzel med ugnsrostad potatis", description: "Mellanmål: Korv med bröd" },
  "2026-04-09": { meal_name: "Tacos som serveras utomhus", description: "Mellanmål: Varma mackor" },
  "2026-04-10": { meal_name: "Pizza", description: "Mellanmål: Våfflor" },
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
