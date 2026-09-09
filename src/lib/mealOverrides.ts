export interface MealOverrideItem {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

type Override = { meal_name: string; description: string | null } | null;

// Godkännande av automatisk matsedel (Eiraskolan via Skolmaten.se).
// Sätt till true när skolköket har godkänt publiceringen.
const AUTO_MENU_APPROVED = true;
// Automatisk matsedel från och med detta datum visas först efter godkännande.
const AUTO_MENU_START_DATE = "2026-08-17";

// Tillfälliga matsedelsöverskrifter
const WEEK_OVERRIDES: Record<string, Override> = {
  "2026-09-07": { meal_name: "Hooman överraskar", description: null },
  "2026-09-08": { meal_name: "Hooman överraskar", description: null },
  "2026-09-09": { meal_name: "Hooman överraskar", description: null },
  "2026-09-10": { meal_name: "Hooman överraskar", description: null },
  "2026-09-11": { meal_name: "Hooman överraskar", description: null },
};

// Byt plats på dagens och morgondagens maträtt (t.ex. onsdag <-> torsdag)
const SWAP_TODAY_TOMORROW = true;

const getTodayString = () => new Date().toISOString().split("T")[0];
const getTomorrowString = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
};

const swapTodayTomorrow = <T extends MealOverrideItem>(meals: T[]): T[] => {
  if (!SWAP_TODAY_TOMORROW) return meals;
  const todayStr = getTodayString();
  const tomorrowStr = getTomorrowString();
  const todayMeal = meals.find((m) => m.date === todayStr);
  const tomorrowMeal = meals.find((m) => m.date === tomorrowStr);
  if (!todayMeal || !tomorrowMeal) return meals;

  return meals.map((m) => {
    if (m.date === todayStr) {
      return { ...m, meal_name: tomorrowMeal.meal_name, description: tomorrowMeal.description };
    }
    if (m.date === tomorrowStr) {
      return { ...m, meal_name: todayMeal.meal_name, description: todayMeal.description };
    }
    return m;
  });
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

  return swapTodayTomorrow(result);
};
