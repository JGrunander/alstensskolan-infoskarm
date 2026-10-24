import {schoolMondayKey,schoolDateKey,schoolParts,addCalendarDays} from './schoolTime';
// Skolhändelser VT 2026 från kalendariet (personalinterna möten exkluderade).
// Format: YYYY-MM-DD. Vid behov kommenteras enskilda rader bort inför aktuell måndag.

export interface WeeklyEvent {
  date: string; // YYYY-MM-DD
  weekday: "Måndag" | "Tisdag" | "Onsdag" | "Torsdag" | "Fredag";
  name: string;
}

export const WEEKLY_EVENTS: WeeklyEvent[] = [
  // v6
  { date: "2026-02-02", weekday: "Måndag",  name: "Vinterdag åk 6 (heldag)" },
  // v7
  { date: "2026-02-10", weekday: "Tisdag",  name: "Vinterdag åk 4 (heldag)" },
  { date: "2026-02-12", weekday: "Torsdag", name: "Vinterdag åk 3 (heldag)" },
  // v9 – Sportlov
  { date: "2026-02-23", weekday: "Måndag",  name: "Sportlov hela veckan" },
  // v11
  { date: "2026-03-09", weekday: "Måndag",  name: "NP åk 3 startar SV/MA" },
  // v12
  { date: "2026-03-20", weekday: "Fredag",  name: "Rocka sockorna (21/3)" },
  // v13 – Faddervecka
  { date: "2026-03-23", weekday: "Måndag",  name: "Faddervecka" },
  { date: "2026-03-25", weekday: "Onsdag",  name: "NP svenska åk 6" },
  { date: "2026-03-27", weekday: "Fredag",  name: "NP svenska åk 6" },
  // v14
  { date: "2026-04-03", weekday: "Fredag",  name: "Långfredag – lov" },
  // v15 – Påsklov
  { date: "2026-04-06", weekday: "Måndag",  name: "Annandag påsk – lov" },
  // v16
  { date: "2026-04-14", weekday: "Tisdag",  name: "NP engelska åk 6" },
  { date: "2026-04-16", weekday: "Torsdag", name: "NP engelska åk 6" },
  // v18
  { date: "2026-04-28", weekday: "Tisdag",  name: "Cykeldag åk 4" },
  { date: "2026-05-01", weekday: "Fredag",  name: "Första maj – lov" },
  // v19
  { date: "2026-05-04", weekday: "Måndag",  name: "Operation Dagsverke 4–22/5" },
  { date: "2026-05-06", weekday: "Onsdag",  name: "NP matematik åk 6" },
  { date: "2026-05-08", weekday: "Fredag",  name: "Fotbollströjefredag – Barncancerfonden" },
  { date: "2026-05-08", weekday: "Fredag",  name: "NP matematik åk 6" },
  // v20
  { date: "2026-05-12", weekday: "Tisdag",  name: "Fritidshemmens dag" },
  { date: "2026-05-13", weekday: "Onsdag",  name: "Friidrottsdag F–2" },
  { date: "2026-05-14", weekday: "Torsdag", name: "Kristi himmelsfärd – lov" },
  { date: "2026-05-15", weekday: "Fredag",  name: "Klämdag – lov" },
  // v21 – Faddervecka
  { date: "2026-05-18", weekday: "Måndag",  name: "Faddervecka" },
  { date: "2026-05-20", weekday: "Onsdag",  name: "Friidrottsdag åk 3–4" },
  { date: "2026-05-21", weekday: "Torsdag", name: "Friidrottsdag klasskamp åk 5–6" },
  // v22
  { date: "2026-05-28", weekday: "Torsdag", name: "VIKINGADAGEN åk 4 (heldag)" },
  // v23
  { date: "2026-06-04", weekday: "Torsdag", name: "Guldrush åk 1" },
  // v24
  { date: "2026-06-10", weekday: "Onsdag",  name: "6:ornas lunch" },
  { date: "2026-06-11", weekday: "Torsdag", name: "Läsårets sista dag – Skolavslutning Västerledskyrkan" },
];

// Veckor som godkänts för visning av "Denna vecka!"-kortet.
// Format: måndagens datum YYYY-MM-DD. Lägg till EFTER bekräftelse i chatten.
// Tomt = inget kort visas. Inga händelser visas automatiskt.
export const APPROVED_WEEKS: string[] = [
  // "2026-02-02",
];

// Approved school dates remain authoritative; compare calendar keys, never browser-local dates.
export const getThisWeekEvents = (now=new Date()): WeeklyEvent[] => {
  const monday=schoolMondayKey(now);
  if(!APPROVED_WEEKS.includes(monday))return [];
  const today=schoolDateKey(now),friday=addCalendarDays(monday,4);
  return WEEKLY_EVENTS.filter(ev=>ev.date>=today&&ev.date>=monday&&ev.date<=friday);
};
export const isMonday = (now=new Date()): boolean => schoolParts(now).weekday===1;
