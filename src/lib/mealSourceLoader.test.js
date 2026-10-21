import { expect, test } from 'bun:test';
import { selectMealSource, getStockholmDate } from './mealOverrides';
import { createMealSourceLoader } from './mealSourceLoader';
test('v44 begins at Stockholm midnight on October 26, after the winter-time change', () => {
    expect(selectMealSource(new Date('2026-10-25T22:59:59.999Z')).manualMenu).toBeNull();
    expect(selectMealSource(new Date('2026-10-25T23:00:00Z')).manualMenu).toHaveLength(5);
    expect(getStockholmDate(new Date('2026-10-25T23:00:00Z'))).toBe('2026-10-26');
});
test('override includes the whole weekend and ends November 2 at Stockholm midnight', () => {
    expect(selectMealSource(new Date('2026-11-01T22:59:59.999Z')).manualMenu).toHaveLength(5);
    const after = selectMealSource(new Date('2026-11-01T23:00:00Z'));
    expect(after.manualMenu).toBeNull();
    expect(after.week).toBe(45);
    expect(after.startDate).toBe('2026-11-02');
});
test('v43 and ISO week 44 in 2027 have no manual menu', () => {
    expect(selectMealSource(new Date('2026-10-21T07:10:00Z')).manualMenu).toBeNull();
    const nextYear = selectMealSource(new Date('2027-11-01T12:00:00Z'));
    expect(nextYear.week).toBe(44);
    expect(nextYear.year).toBe(2027);
    expect(nextYear.manualMenu).toBeNull();
});
test.each([
    ['2026-10-26', 'Kycklingnuggets, ris, sweetchilisås', 'Mjukt bröd, ost'],
    ['2026-10-27', 'Panerad fisk, potatis, kall sås', 'Korv med bröd'],
    ['2026-10-28', 'Hamburgare à la foodtruck', 'Yoghurt, müsli'],
    ['2026-10-29', 'Tacobuffé (tortillabröd, salsa m.m.)', 'Mjukt bröd, smoothie'],
    ['2026-10-30', 'Kycklingkorv, pasta', 'Pannkakor, sylt, vispgrädde'],
])('exact lunch and snack for %s', (date, lunch, snack) => {
    const meal = selectMealSource(new Date('2026-10-26T12:00:00Z')).manualMenu?.find(item => item.date === date);
    expect(meal?.meal_name).toBe(lunch);
    expect(meal?.description).toBe(snack);
});
test('every day of v44 bypasses refresh and database even offline, including repeated loads', async () => {
    let calls = 0;
    let now = new Date('2026-10-26T12:00:00Z');
    const offline = async () => { calls++; throw new Error('offline'); };
    const loader = createMealSourceLoader({ now: () => now, refresh: offline, read: offline });
    for (const date of ['2026-10-26', '2026-10-27', '2026-10-28', '2026-10-29', '2026-10-30', '2026-10-31', '2026-11-01']) {
        now = new Date(`${date}T12:00:00Z`);
        expect((await loader.load())?.meals).toHaveLength(5);
        expect((await loader.load())?.meals).toHaveLength(5);
    }
    expect(calls).toBe(0);
});
test('long-running source loader automatically uses API before and after local week', async () => {
    let now = new Date('2026-10-25T22:59:59Z');
    const refreshed = [];
    let reads = 0;
    const loader = createMealSourceLoader({ now: () => now, refresh: async (s) => { refreshed.push(s.week); }, read: async () => { reads++; return []; } });
    await loader.load();
    now = new Date('2026-10-25T23:00:00Z');
    expect((await loader.load())?.meals).toHaveLength(5);
    now = new Date('2026-11-01T23:00:00Z');
    await loader.load();
    expect(refreshed).toEqual([43, 45]);
    expect(reads).toBe(2);
});
test('stale refresh stops before database when crossing into override', async () => {
    let now = new Date('2026-10-25T22:59:59Z');
    let release;
    let reads = 0;
    const loader = createMealSourceLoader({ now: () => now, refresh: () => new Promise(resolve => { release = resolve; }), read: async () => { reads++; return []; } });
    const pending = loader.load();
    now = new Date('2026-10-25T23:00:00Z');
    release?.();
    expect(await pending).toBeNull();
    expect(reads).toBe(0);
    expect((await loader.load())?.meals).toHaveLength(5);
});
test('stale database/cache result cannot overwrite local menu', async () => {
    let now = new Date('2026-10-25T22:59:59Z');
    let release;
    const loader = createMealSourceLoader({ now: () => now, refresh: async () => { }, read: () => new Promise(resolve => { release = resolve; }) });
    const pending = loader.load();
    await Promise.resolve();
    now = new Date('2026-10-25T23:00:00Z');
    const manual = await loader.load();
    release?.([]);
    expect(await pending).toBeNull();
    expect(manual?.meals[0].meal_name).toBe('Kycklingnuggets, ris, sweetchilisås');
});
