export interface MealOverrideItem {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

type Override = { meal_name: string; description: string | null } | null;

// Godkännande av automatisk matsedel (Eiraskolan via Skolmaten.se).
// Sätt till true när skolköket har godkänt publiceringen.
const AUTO_MENU_APPROVED = false;
// Automatisk matsedel från och med detta datum visas först efter godkännande.
const AUTO_MENU_START_DATE = "2026-08-17";

// Tillfälliga matsedelsöverskrifter
const WEEK_OVERRIDES: Record<string, Override> = {
  "2026-08-10": { meal_name: "Hooman överraskar", description: null },
  "2026-08-11": { meal_name: "Hooman överraskar", description: null },
  "2026-08-12": { meal_name: "Hooman överraskar", description: null },
  "2026-08-13": { meal_name: "Hooman överraskar", description: null },
  "2026-08-14": { meal_name: "Hooman överraskar", description: null },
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
      // Automatiskt hämtad matsedel visas inte förrän skolköket godkänt den
      if (!AUTO_MENU_APPROVED && meal.date >= AUTO_MENU_START_DATE) continue;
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
