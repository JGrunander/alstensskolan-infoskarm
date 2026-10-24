import { selectMealSource, type MealOverrideItem } from './mealOverrides';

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
        const meals = await read(source);
        return current() ? { source, meals, refreshFailed } : null;
      } catch (error) {
        if (!current()) return null;
        throw error;
      }
    },
  };
};
