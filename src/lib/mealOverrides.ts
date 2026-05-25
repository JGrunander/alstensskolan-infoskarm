export interface MealOverrideItem {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

type Override = { meal_name: string; description: string | null } | null;

// Tillfälliga matsedelsöverskrifter v.22 2026
const WEEK_OVERRIDES: Record<string, Override> = {
  "2026-05-25": {
    meal_name: "Potatisbullar med lingonsylt och keso",
    description: "Blodpudding med stekt bacon, potatis och lingonsylt",
  },
  "2026-05-26": {
    meal_name: "Fruktig afrikansk kikärtsgryta med jasminris",
    description: null,
  },
  "2026-05-27": {
    meal_name: "Broccoligratäng med ostsås och tofu",
    description: "Fiskgratäng med vitvinsås och potatis",
  },
  "2026-05-28": {
    meal_name: "Minestronesoppa med pasta, skivad bröd och ost",
    description: null,
  },
  "2026-05-29": {
    meal_name: "Vårrulle med sweet chilisås",
    description: "Köttfärsrullar med gräddsås och rostad potatis",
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
