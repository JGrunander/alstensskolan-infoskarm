export interface MealOverrideItem {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

type Override = { meal_name: string; description: string | null } | null;

export { schoolDateKey as getStockholmDate } from './schoolTime';
import { schoolDateKey as getStockholmDate } from './schoolTime';

const WEEK44_MENU = [
  { id: 'v44-mon', date: '2026-10-26', weekday: 'Måndag', meal_name: 'Kycklingnuggets, ris, sweetchilisås', description: 'Mjukt bröd, ost' },
  { id: 'v44-tue', date: '2026-10-27', weekday: 'Tisdag', meal_name: 'Panerad fisk, potatis, kall sås', description: 'Korv med bröd' },
  { id: 'v44-wed', date: '2026-10-28', weekday: 'Onsdag', meal_name: 'Hamburgare à la foodtruck', description: 'Yoghurt, müsli' },
  { id: 'v44-thu', date: '2026-10-29', weekday: 'Torsdag', meal_name: 'Tacobuffé (tortillabröd, salsa m.m.)', description: 'Mjukt bröd, smoothie' },
  { id: 'v44-fri', date: '2026-10-30', weekday: 'Fredag', meal_name: 'Kycklingkorv, pasta', description: 'Pannkakor, sylt, vispgrädde' },
] as const;

// One source selector for rendering, requests and stale-response protection.
export const selectMealSource = (now = new Date()) => {
  const date = getStockholmDate(now);
  const [y, m, d] = date.split('-').map(Number);
  const monday = new Date(Date.UTC(y, m - 1, d));
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  const friday = new Date(monday);
  friday.setUTCDate(friday.getUTCDate() + 4);
  const thursday = new Date(monday);
  thursday.setUTCDate(thursday.getUTCDate() + 3);
  const year = thursday.getUTCFullYear();
  const week = Math.ceil(((thursday.getTime() - Date.UTC(year, 0, 1)) / 86400000 + 1) / 7);
  const manualMenu = year === 2026 && week === 44 && date >= '2026-10-26' && date < '2026-11-02'
    ? WEEK44_MENU : null;
  return { date, year, week, manualMenu, key: `${year}-${week}`, startDate: monday.toISOString().split('T')[0], endDate: friday.toISOString().split('T')[0] };
};

// Godkännande av automatisk matsedel (Eiraskolan via Skolmaten.se).
// Sätt till true när skolköket har godkänt publiceringen.
const AUTO_MENU_APPROVED = true;
// Automatisk matsedel från och med detta datum visas först efter godkännande.
const AUTO_MENU_START_DATE = "2026-08-17";

// Tillfälliga matsedelsöverskrifter (tomt = automatisk matsedel används)
const WEEK_OVERRIDES: Record<string, Override> = {
  '2026-12-10': { meal_name: 'Kycklingfilé, klyftpotatis och bearnaisesås.', description: null },
};

// Byt plats på dagens och morgondagens maträtt (t.ex. onsdag <-> torsdag)
const SWAP_TODAY_TOMORROW = false;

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
