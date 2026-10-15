/** Klock- och tidszonsoberoende schemaläggning för Ålstensskolans helghälsning.
 * Alltid Europe/Stockholm (inklusive vinter-/sommartidsomställning).
 */
export type WeekendSeason = "host" | "vinter" | "var" | "sommar";

export const WEEKEND_ROTATION_MS = 20_000;
export const WEEKEND_SCENES_PER_SEASON = 4;

export interface WeekendSceneState {
  visible: boolean;
  season: WeekendSeason;
  index: number;
}

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Stockholm",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function stockholmParts(date: Date) {
  const p = Object.fromEntries(clock.formatToParts(date).map(x => [x.type, x.value]));
  return {
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    weekday: p.weekday,
    hour: Number(p.hour),
    minute: Number(p.minute),
    second: Number(p.second),
  };
}

export function getWeekendSeason(date: Date): WeekendSeason {
  const m = stockholmParts(date).month;
  if (m === 12 || m <= 2) return "vinter";
  if (m <= 5) return "var";
  if (m <= 8) return "sommar";
  return "host";
}

/** Fredag kl 14–söndag kl 23 (söndag 23:00 ingår inte).
 * Bildsekvensen räknas från fredagens 14:00, så omladdningar startar inte om rotationen.
 */
export function getWeekendScene(
  date: Date,
  rotationMs: number = WEEKEND_ROTATION_MS
): WeekendSceneState {
  const p = stockholmParts(date);
  const season = getWeekendSeason(date);
  const dayIndex: Record<string, number> = { Fri: 0, Sat: 1, Sun: 2 };
  const daysSinceFriday = dayIndex[p.weekday];
  const visible = daysSinceFriday !== undefined &&
    (p.weekday !== "Fri" || p.hour >= 14) &&
    (p.weekday !== "Sun" || p.hour < 23);

  if (!visible) return { visible: false, season, index: 0 };

  // Syntetisk lokal tidsaxel för att få samma bild på samtliga skärmar, även efter reload.
  // Använder avsiktligt Stockholm-väggklocktid (snarare än UTC) för start fredagen 14:00.
  const localMs = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second, date.getUTCMilliseconds());
  const friday14Ms = Date.UTC(p.year, p.month - 1, p.day - daysSinceFriday, 14);
  const steps = Math.floor((localMs - friday14Ms) / rotationMs);
  const index = ((steps % WEEKEND_SCENES_PER_SEASON) + WEEKEND_SCENES_PER_SEASON) % WEEKEND_SCENES_PER_SEASON;
  return { visible: true, season, index };
}
