export interface MealOverrideItem {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

// No active overrides - meals served as-is from API
export const applyTemporaryMealOverrides = <T extends MealOverrideItem>(meals: T[]): T[] => {
  return meals;
};
