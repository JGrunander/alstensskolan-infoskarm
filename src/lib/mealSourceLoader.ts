import { selectMealSource, type MealOverrideItem } from './mealOverrides';

// Verified from the existing approved Eiraskolan source on 2026-11-09.
// Only a fallback during the backend outage; never display it in another week.
const outageMenu: MealOverrideItem[] = [
  {
    "id": "outage-2026-11-09",
    "date": "2026-11-09",
    "meal_name": "Veggonuggets med Bamses honungscurrydipp och ris, Laxnuggets med Bamses honungscurrydipp och ris",
    "description": null
  },
  {
    "id": "outage-2026-11-10",
    "date": "2026-11-10",
    "meal_name": "Katten Gustavs spenatlasagne med béchamel och ost",
    "description": null
  },
  {
    "id": "outage-2026-11-11",
    "date": "2026-11-11",
    "meal_name": "Broccolimedaljong med pesto och ugnspotatis, Gregs färsbiff med pesto och ugnspotatis",
    "description": null
  },
  {
    "id": "outage-2026-11-12",
    "date": "2026-11-12",
    "meal_name": "Emils nudelsoppa med halloumi, skivad bröd och olika ostar",
    "description": null
  },
  {
    "id": "outage-2026-11-13",
    "date": "2026-11-13",
    "meal_name": "Farbror Joakims rotsaksgryta med jasminris, Farbror Joakims kycklingsgryta med mango chutney och jasminris",
    "description": null
  }
];
const fallbackFor = (source: ReturnType<typeof selectMealSource>) =>
  source.key === '2026-46' ? outageMenu.map(meal => ({ ...meal })) : [];

type Source = ReturnType<typeof selectMealSource>;
type Dependencies = {
  now: () => Date;
  refresh: (source: Source) => Promise<void | boolean>;
  read: (source: Source) => Promise<MealOverrideItem[]>;
};

// No network operation can begin while the local source is selected.
// A request started in a previous week cannot commit after a boundary.
export const createMealSourceLoader = ({ now, refresh, read }: Dependencies) => {
  let generation = 0;
  return {
    cancel: () => { generation += 1; },
    load: async () => {
      const request = ++generation;
      const source = selectMealSource(now());
      const current = () => request === generation && selectMealSource(now()).key === source.key;
      if (source.manualMenu) return { source, meals: source.manualMenu.map(meal => ({ ...meal })), refreshFailed: false };
      try {
        const refreshFailed = await refresh(source) === false;
        if (!current()) return null;
        const storedMeals = await read(source);
        const fallback = fallbackFor(source);
        const meals = storedMeals.length ? storedMeals : fallback;
        const usingFallback = !storedMeals.length && fallback.length > 0;
        return current() ? { source, meals, refreshFailed: refreshFailed || usingFallback } : null;
      } catch (error) {
        if (!current()) return null;
        const meals = fallbackFor(source);
        if (meals.length) return { source, meals, refreshFailed: true };
        throw error;
      }
    },
  };
};
