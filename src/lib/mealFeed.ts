import { mealRequest } from './mealRequest';
import { type MealOverrideItem, selectMealSource } from './mealOverrides';

export const MEAL_API_URL = 'https://alstensskolan-matsedel-api.joakimgrunander.chatgpt.site/api/meals';
type Source = ReturnType<typeof selectMealSource>;
export type MealFeed = { schemaVersion: 1; school: 'eiraskolan'; year: number; week: number; fetchedAt: string; meals: MealOverrideItem[] };
const memory = new Map<string, MealFeed>();

export function validateMealFeed(value: unknown, source: Source): MealFeed {
  const data = value as MealFeed;
  if (data?.schemaVersion !== 1 || data.school !== 'eiraskolan' || data.year !== source.year || data.week !== source.week || !Array.isArray(data.meals) || data.meals.length > 5 || !Number.isFinite(Date.parse(data.fetchedAt))) throw Error('Ogiltig matsedel');
  const dates = new Set<string>();
  for (const meal of data.meals) {
    if (!meal || typeof meal.id !== 'string' || typeof meal.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(meal.date) || meal.date < source.startDate || meal.date > source.endDate || typeof meal.meal_name !== 'string' || !meal.meal_name.trim() || meal.meal_name.length > 3000 || (meal.description !== null && typeof meal.description !== 'string') || dates.has(meal.date)) throw Error('Ogiltigt matsedelsdatum');
    dates.add(meal.date);
  }
  return data;
}

export async function readMealFeed(source: Source, parent?: AbortSignal, fetcher: typeof fetch = fetch) {
  const cacheKey = 'school-meals-v1:' + source.key;
  try {
    const response = await mealRequest(signal => fetcher(MEAL_API_URL + '?year=' + source.year + '&week=' + source.week, { signal, cache: 'no-store', credentials: 'omit' }), parent, 12000);
    if (!response.ok) throw Error('Matsedelstjänsten svarade ' + response.status);
    const data = validateMealFeed(await response.json(), source);
    if (parent?.aborted) throw Error('Avbruten');
    memory.set(cacheKey, data);
    try { localStorage.setItem(cacheKey, JSON.stringify(data)); } catch { /* Private kiosk storage may be disabled. */ }
    return { meals: data.meals.map(meal => ({ ...meal })), refreshFailed: response.headers.get('X-Menu-Stale') === 'true' };
  } catch (error) {
    if (parent?.aborted) throw error;
    let cached = memory.get(cacheKey);
    if (!cached) { try { cached = validateMealFeed(JSON.parse(localStorage.getItem(cacheKey) || 'null'), source); } catch {} }
    if (cached) return { meals: cached.meals.map(meal => ({ ...meal })), refreshFailed: true };
    throw error;
  }
}
