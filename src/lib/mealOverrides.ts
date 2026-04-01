export interface MealOverrideItem {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

const SWAP_DATE_A = "2026-04-01";
const SWAP_DATE_B = "2026-04-02";

export const applyTemporaryMealOverrides = <T extends MealOverrideItem>(meals: T[]): T[] => {
  const shouldSwap = meals.some((meal) => meal.date === SWAP_DATE_A) && meals.some((meal) => meal.date === SWAP_DATE_B);

  if (!shouldSwap) {
    return meals;
  }

  const mealA = meals.find((meal) => meal.date === SWAP_DATE_A);
  const mealB = meals.find((meal) => meal.date === SWAP_DATE_B);

  if (!mealA || !mealB) {
    return meals;
  }

  return meals.map((meal) => {
    if (meal.date === SWAP_DATE_A) {
      return {
        ...meal,
        meal_name: mealB.meal_name,
        description: mealB.description,
      };
    }

    if (meal.date === SWAP_DATE_B) {
      return {
        ...meal,
        meal_name: mealA.meal_name,
        description: mealA.description,
      };
    }

    return meal;
  });
};
