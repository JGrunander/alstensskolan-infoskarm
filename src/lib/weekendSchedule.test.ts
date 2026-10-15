import { describe, test, expect } from "bun:test";
import { getWeekendScene, getWeekendSeason } from "./weekendSchedule";

describe("Trevlig helg – svensk tidszon", () => {
  test("startar fredag 14:00 svensk tid, inte före", () => {
    expect(getWeekendScene(new Date("2026-10-16T13:59:59+02:00")).visible).toBe(false);
    const start = getWeekendScene(new Date("2026-10-16T14:00:00+02:00"));
    expect(start.visible).toBe(true);
    expect(start.index).toBe(0);
    expect(start.season).toBe("host");
  });
  test("byter bild vart 20:e sekund, oberoende av omladdning", () => {
    expect(getWeekendScene(new Date("2026-10-16T14:00:19+02:00")).index).toBe(0);
    expect(getWeekendScene(new Date("2026-10-16T14:00:20+02:00")).index).toBe(1);
    expect(getWeekendScene(new Date("2026-10-16T14:01:00+02:00")).index).toBe(3);
    expect(getWeekendScene(new Date("2026-10-16T14:01:20+02:00")).index).toBe(0);
  });
  test("fortsätter lördag och slutar exakt söndag kl 23:00", () => {
    expect(getWeekendScene(new Date("2026-10-17T18:00:00+02:00")).visible).toBe(true);
    expect(getWeekendScene(new Date("2026-10-18T22:59:59+02:00")).visible).toBe(true);
    expect(getWeekendScene(new Date("2026-10-18T23:00:00+02:00")).visible).toBe(false);
    expect(getWeekendScene(new Date("2026-10-19T08:00:00+02:00")).visible).toBe(false);
  });
  test("årstidernas första och sista månad", () => {
    expect(getWeekendSeason(new Date("2026-09-18T14:00:00+02:00"))).toBe("host");
    expect(getWeekendSeason(new Date("2026-11-20T14:00:00+01:00"))).toBe("host");
    expect(getWeekendSeason(new Date("2026-12-18T14:00:00+01:00"))).toBe("vinter");
    expect(getWeekendSeason(new Date("2027-03-19T14:00:00+01:00"))).toBe("var");
    expect(getWeekendSeason(new Date("2027-06-18T14:00:00+02:00"))).toBe("sommar");
  });
  test("DST-lördagen/söndagen förblir synliga", () => {
    expect(getWeekendScene(new Date("2026-10-25T18:00:00+01:00")).visible).toBe(true);
    expect(getWeekendScene(new Date("2027-03-28T18:00:00+02:00")).visible).toBe(true);
  });
});
