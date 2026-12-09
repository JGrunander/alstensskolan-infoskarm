import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import events from "./visste-du-events.json";
import "./visste-du.css";

export interface VissteDuEvent {
  displayDate: string;
  observedDate: string;
  title: string;
  category: string;
  fact: string;
  priority: string;
  note: string;
  source: string;
  previousSchoolDate: string;
  icon: string;
  theme: string;
  dateNote: string;
  rank: number;
  weekStartDate: string;
  lastDisplayDate: string;
  dayOfWeek: string;
  observedOnWeekend: boolean;
  enabled?: boolean;
  schoolDateOverride?: string | null;
  schoolMessage?: string | null;
  showSchoolBanner?: boolean;
  illustrationIndex?: number;
  schoolPriority?: number;
}

type Props = { date?: Date; earlyClosingActive?: boolean };
const timeZone = "Europe/Stockholm";

/** School-local calendar day (Europe/Stockholm), e.g. "2026-10-16". */
export function stockholmDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const val = (key: string) => parts.find((p) => p.type === key)?.value ?? "";
  return `${val("year")}-${val("month")}-${val("day")}`;
}

const MONTHS = ["januari","februari","mars","april","maj","juni","juli","augusti","september","oktober","november","december"];
export function swedishDate(key: string): string {
  const [, m, d] = key.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

const WEEKDAYS = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];

/** Swedish weekday name for a school-local calendar day key. */
export function swedishWeekday(key: string): string {
  const utcDay = new Date(`${key}T12:00:00Z`).getUTCDay();
  return WEEKDAYS[(utcDay + 6) % 7];
}

/**
 * School theme selection, Stockholm local dates. All dates use YYYY-MM-DD only.
 * A maximum of ONE weekday theme is selected in each ISO school week.
 * Exception: ONE earlier Mon-Thu theme + ONE chosen weekend theme on Friday.
 * The priority field is curated for F-6 pupils.
 */
function validDateKey(key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const d = new Date(`${key}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === key;
}

function shiftDays(key: string, days: number): string {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function schoolMonday(key: string): string {
  const weekday = new Date(`${key}T12:00:00Z`).getUTCDay();
  return shiftDays(key, -(weekday === 0 ? 6 : weekday - 1));
}

/** An invalid override hides the event instead of silently advertising the wrong date. */
export function schoolDateForEvent(event: VissteDuEvent): string | null {
  if (event.enabled === false || !validDateKey(event.observedDate)) return null;
  const override = event.schoolDateOverride?.trim() ?? '';
  if (override) {
    if (!validDateKey(override)) return null;
    const dow = new Date(`${override}T12:00:00Z`).getUTCDay();
    if (dow === 0 || dow === 6) return null;
    return override;
  }
  const officialDow = new Date(`${event.observedDate}T12:00:00Z`).getUTCDay();
  if (officialDow === 6) return shiftDays(event.observedDate, -1);
  if (officialDow === 0) return shiftDays(event.observedDate, -2);
  return event.observedDate;
}

type ThemeCandidate = { event: VissteDuEvent; schoolDate: string; weekend: boolean };
type ThemeSlot = ThemeCandidate & { startDate: string; endDate: string };

function compareCandidates(a: ThemeCandidate, b: ThemeCandidate): number {
  return (b.event.schoolPriority ?? b.event.rank ?? 0) - (a.event.schoolPriority ?? a.event.rank ?? 0)
    || a.schoolDate.localeCompare(b.schoolDate)
    || a.event.title.localeCompare(b.event.title, 'sv');
}

/**
 * Resolve collisions BEFORE deciding what to display on each day. This makes
 * the highest-priority theme stable all week, not dependent on the current day.
 * If there is a chosen Sat/Sun theme brought to Friday, at most one weekday
 * theme may precede it; other candidates are discarded, NOT rotated.
 */
export function selectSchoolWeekThemes(registry: VissteDuEvent[], mondayKey: string): ThemeSlot[] {
  const candidates: ThemeCandidate[] = registry.flatMap(event => {
    const schoolDate = schoolDateForEvent(event);
    if (!schoolDate || schoolMonday(schoolDate) !== mondayKey) return [];
    const officialDow = new Date(`${event.observedDate}T12:00:00Z`).getUTCDay();
    const schoolDow = new Date(`${schoolDate}T12:00:00Z`).getUTCDay();
    return [{ event, schoolDate, weekend: (officialDow === 6 || officialDow === 0) && schoolDow === 5 }];
  });
  if (!candidates.length) return [];
  const weekends = candidates.filter(c => c.weekend).sort(compareCandidates);
  const fridayWeekdays = candidates.filter(c => !c.weekend && c.schoolDate === shiftDays(mondayKey, 4)).sort(compareCandidates);
  const beforeFriday = candidates.filter(c => !c.weekend && c.schoolDate < shiftDays(mondayKey, 4)).sort(compareCandidates);
  // If a Friday weekday is MORE relevant to F-6 than the weekend candidate,
  // that weekday wins. Never privilege a lower-ranked weekend theme over it.
  const weekendFridayWins = weekends.length > 0 &&
    (!fridayWeekdays.length || compareCandidates(weekends[0], fridayWeekdays[0]) <= 0);

  if (weekendFridayWins) {
    const friday = weekends[0]; // only ONE weekend theme, even when both Sat and Sun have themes
    const earlier = beforeFriday[0];
    return [
      ...(earlier ? [{ ...earlier, startDate: mondayKey, endDate: earlier.schoolDate }] : []),
      { ...friday, startDate: earlier ? shiftDays(earlier.schoolDate, 1) : mondayKey, endDate: friday.schoolDate }
    ];
  }
  const winner = candidates.sort(compareCandidates)[0];
  return [{ ...winner, startDate: mondayKey, endDate: winner.schoolDate }];
}

/** No weekend display, no two themes in one card. */
export function getVissteDuEvent(date: Date, earlyClosingActive = false): VissteDuEvent | null {
  if (earlyClosingActive) return null;
  const key = stockholmDateKey(date);
  const dow = new Date(`${key}T12:00:00Z`).getUTCDay();
  if (dow === 0 || dow === 6) return null;
  const chosen = selectSchoolWeekThemes(events as VissteDuEvent[], schoolMonday(key));
  return chosen.find(slot => slot.startDate <= key && key <= slot.endDate)?.event ?? null;
}

/** Official calendar day in headline, school observance in the blue banner. */
export function eventHeading(event: VissteDuEvent, date: Date): string {
  const key = stockholmDateKey(date);
  const theme = event.title.startsWith('Rocka sockorna') ? 'Rocka sockorna' : event.title;
  if (key === event.observedDate) return `Idag är det ${theme}!`;
  if (shiftDays(key, 1) === event.observedDate) return `Imorgon är det ${theme}!`;
  if (key > event.observedDate) return `Tidigare i veckan var det ${theme}!`;
  return `På ${swedishWeekday(event.observedDate)} är det ${theme}!`;
}

export function observedLine(event: VissteDuEvent): string {
  const schoolDate = schoolDateForEvent(event);
  if (!schoolDate) return '';
  return `Skolan uppmärksammar ${event.title} ${swedishWeekday(schoolDate)} ${swedishDate(schoolDate)}`;
}

export function isSchoolObservanceToday(event: VissteDuEvent, date: Date): boolean {
  return schoolDateForEvent(event) === stockholmDateKey(date);
}


function Lightbulb() {
  return (
    <svg className="visste-bulb" viewBox="0 0 32 40" fill="none" aria-hidden="true">
      <path d="M16 8a10 10 0 0 0-6.2 17.9c1.5 1.2 2.1 2.4 2.2 4.1h8c.1-1.7.7-2.9 2.2-4.1A10 10 0 0 0 16 8Z" fill="#ffdf32" stroke="#254d3f" strokeWidth="1.6" />
      <path d="M12 32h8M13 35h6M14.5 38h3" stroke="#527665" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M16 1v4M4 8l3 3M28 8l-3 3M1 20h4M27 20h4" stroke="#709785" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Per-theme icon. The kiosk browsers have no emoji fonts, so each emoji in the
 * JSON registry maps to a small inline SVG in the card's cream/green palette.
 */
function ThemeIcon({ icon }: { icon: string }) {
  const g = "#254d3f";
  const lg = "#709785";
  const y = "#f6c945";
  const b = "#7fb3d5";
  const r = "#d96a6a";
  const common = { className: "visste-theme-icon", viewBox: "0 0 48 48", "aria-hidden": true as const };
  switch (icon) {
    case "🌍":
    case "🌎":
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="17" fill={b} stroke={g} strokeWidth="2" />
          <path d="M12 20c4-3 9-2 11 1s1 7-3 8-8-1-9-4 0-4 1-5zM27 13c3-1 7 1 8 4s-1 6-4 6-5-3-5-6 0-3 1-4zM26 32c3-2 8-1 9 2s-2 6-6 6-5-3-5-5 1-2 2-3z" fill="#7ea284" />
        </svg>
      );
    case "🔬":
      return (
        <svg {...common} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="48" fill="#e2f2df" />
          <path d="M30 21v24L14 77q-3 7 6 7h42q8 0 5-7L51 45V21" fill="#f5fcfc" stroke={g} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M24 58L15 77q-2 5 5 5h42q6 0 4-5L56 58z" fill="#72c9b7" />
          <rect x="27" y="17" width="27" height="6" rx="3" fill="#f5fcfc" stroke={g} strokeWidth="2.5" />
          <path d="M73 33v43a8 8 0 0 0 16 0V33" fill="#f5fcfc" stroke={g} strokeWidth="2.5" />
          <path d="M75 49h12v27a6 6 0 0 1-12 0z" fill="#67c3e5" />
          <rect x="70" y="28" width="22" height="6" rx="3" fill="#f5fcfc" stroke={g} strokeWidth="2.5" />
          <circle cx="30" cy="70" r="3" fill="#cfefdf" /><circle cx="48" cy="65" r="2" fill="#cfefdf" />
          <circle cx="81" cy="60" r="2.5" fill="#d8f5fb" /><circle cx="80" cy="70" r="1.8" fill="#d8f5fb" />
        </svg>
      );
    case "🤝":
      return (
        <svg {...common}>
          <path d="M6 18l8-4 10 8 10-8 8 4-10 14a6 6 0 0 1-8 0L6 18z" fill="#e9c46a" stroke={g} strokeWidth="2" strokeLinejoin="round" />
          <path d="M14 14l10 8 10-8" fill="none" stroke={g} strokeWidth="2" />
        </svg>
      );
    case "💧":
      return (
        <svg {...common}>
          <path d="M24 6c6 8 12 14 12 22a12 12 0 0 1-24 0c0-8 6-14 12-22z" fill={b} stroke={g} strokeWidth="2" />
          <path d="M18 28a6 6 0 0 0 6 6" stroke="#eaf4fb" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "🧒":
      return (
        <svg {...common}>
          <circle cx="24" cy="16" r="8" fill="#f2c9a0" stroke={g} strokeWidth="2" />
          <path d="M12 42c0-8 5-13 12-13s12 5 12 13" fill={r} stroke={g} strokeWidth="2" />
          <circle cx="21" cy="15" r="1.4" fill={g} /><circle cx="27" cy="15" r="1.4" fill={g} />
          <path d="M21 19c1.5 1.5 4.5 1.5 6 0" stroke={g} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "♿":
      return (
        <svg {...common}>
          <circle cx="24" cy="30" r="12" fill="none" stroke={g} strokeWidth="3" />
          <circle cx="22" cy="9" r="4" fill={b} stroke={g} strokeWidth="1.6" />
          <path d="M22 14v10h10l4 9" fill="none" stroke={b} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "🏅":
      return (
        <svg {...common}>
          <path d="M17 4l7 12 7-12" fill="none" stroke={r} strokeWidth="4" strokeLinecap="round" />
          <circle cx="24" cy="28" r="11" fill={y} stroke={g} strokeWidth="2" />
          <path d="M24 22l2 4 4 .5-3 3 .8 4.5-3.8-2-3.8 2 .8-4.5-3-3 4-.5z" fill={g} />
        </svg>
      );
    case "🕊️":
      return (
        <svg {...common}>
          <path d="M10 30c6 2 14 1 18-4l8-10c2 6 0 14-6 18s-14 4-20-4z" fill="#eef4ee" stroke={g} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="33" cy="17" r="1.6" fill={g} />
          <path d="M14 32c-2 3-5 5-8 5 3 1 7 1 10-1" fill="#eef4ee" stroke={g} strokeWidth="1.6" />
        </svg>
      );
    case "🕯️":
      return (
        <svg {...common}>
          <rect x="19" y="20" width="10" height="20" rx="2" fill="#f3e6c8" stroke={g} strokeWidth="2" />
          <path d="M24 6c3 4 4 6 4 9a4 4 0 0 1-8 0c0-3 1-5 4-9z" fill={y} stroke={g} strokeWidth="1.6" />
          <path d="M14 42h20" stroke={g} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case "☀️":
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="10" fill={y} stroke={g} strokeWidth="2" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            const x1 = 24 + Math.cos(a) * 14, y1 = 24 + Math.sin(a) * 14;
            const x2 = 24 + Math.cos(a) * 19, y2 = 24 + Math.sin(a) * 19;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={g} strokeWidth="2.4" strokeLinecap="round" />;
          })}
        </svg>
      );
    case "🥯":
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="15" fill="#e0a35e" stroke={g} strokeWidth="2" />
          <circle cx="24" cy="24" r="5.5" fill="#fbfaf0" stroke={g} strokeWidth="1.6" />
          {[[16, 16], [31, 14], [34, 26], [18, 32], [27, 34]].map(([x, y2], i) => (
            <circle key={i} cx={x} cy={y2} r="1.3" fill="#fbfaf0" />
          ))}
        </svg>
      );
    case "💗":
      return (
        <svg {...common}>
          <path d="M24 40C12 30 8 22 12 15c3-5 10-5 12 0 2-5 9-5 12 0 4 7 0 15-12 25z" fill={r} stroke={g} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case "💬":
      return (
        <svg {...common}>
          <rect x="8" y="10" width="32" height="22" rx="7" fill="#DBE9D8" stroke={g} strokeWidth="2" />
          <path d="M16 32l-2 8 9-8" fill="#DBE9D8" stroke={g} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="17" cy="21" r="2" fill={g} /><circle cx="24" cy="21" r="2" fill={g} /><circle cx="31" cy="21" r="2" fill={g} />
        </svg>
      );
    case "📐":
      return (
        <svg {...common}>
          <path d="M10 38L38 10v28H10z" fill="#DBE9D8" stroke={g} strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 38L38 20M28 38l10-10" stroke={lg} strokeWidth="1.6" />
        </svg>
      );
    case "🧦":
      return (
        <svg {...common}>
          <path d="M14 6h10v16l6 8a7 7 0 0 1-9 9l-8-6a6 6 0 0 1-2-6V6z" fill={r} stroke={g} strokeWidth="2" strokeLinejoin="round" transform="rotate(12 24 24)" />
          <path d="M14 6h10v5H14z" fill={y} stroke={g} strokeWidth="1.6" transform="rotate(12 24 24)" />
        </svg>
      );
    case "🧇":
      return (
        <svg {...common}>
          <rect x="9" y="9" width="30" height="30" rx="6" fill="#e0a35e" stroke={g} strokeWidth="2" />
          <path d="M19 9v30M29 9v30M9 19h30M9 29h30" stroke={g} strokeWidth="1.6" />
        </svg>
      );
    case "♾️":
      return (
        <svg {...common}>
          <path d="M14 24a6 6 0 1 1 6 6c-4 0-6-4-8-6s-4-6-8-6a6 6 0 1 1 6-6c4 0 6 4 8 6s4 6 8 6a6 6 0 1 0-6-6" fill="none" stroke={b} strokeWidth="4" strokeLinecap="round" transform="translate(6 0) scale(0.85) translate(4 4)" />
        </svg>
      );
    case "🩺":
      return (
        <svg {...common}>
          <path d="M14 8v10a8 8 0 0 0 16 0V8" fill="none" stroke={g} strokeWidth="3" strokeLinecap="round" />
          <path d="M22 26v4a8 8 0 0 0 16 0v-3" fill="none" stroke={g} strokeWidth="3" strokeLinecap="round" />
          <circle cx="38" cy="23" r="4.5" fill={r} stroke={g} strokeWidth="1.8" />
        </svg>
      );
    case "📚":
      return (
        <svg {...common}>
          <rect x="8" y="12" width="9" height="26" rx="1.5" fill={r} stroke={g} strokeWidth="1.8" />
          <rect x="19" y="9" width="9" height="29" rx="1.5" fill={b} stroke={g} strokeWidth="1.8" />
          <rect x="30" y="14" width="9" height="24" rx="1.5" fill={y} stroke={g} strokeWidth="1.8" transform="rotate(8 34 26)" />
        </svg>
      );
    case "🔥":
      return (
        <svg {...common}>
          <path d="M24 5c4 7 10 11 10 20a10 10 0 0 1-20 0c0-5 3-8 5-11 1 3 2 4 4 5-1-5 0-9 1-14z" fill="#e8833a" stroke={g} strokeWidth="2" strokeLinejoin="round" />
          <path d="M24 22c2 3 4 5 4 8a4 4 0 0 1-8 0c0-3 2-5 4-8z" fill={y} />
        </svg>
      );
    case "🦋":
      return (
        <svg {...common}>
          <ellipse cx="15" cy="18" rx="8" ry="10" fill={b} stroke={g} strokeWidth="1.8" transform="rotate(-18 15 18)" />
          <ellipse cx="33" cy="18" rx="8" ry="10" fill={b} stroke={g} strokeWidth="1.8" transform="rotate(18 33 18)" />
          <ellipse cx="16" cy="33" rx="6" ry="7" fill="#a8d0e6" stroke={g} strokeWidth="1.6" transform="rotate(-14 16 33)" />
          <ellipse cx="32" cy="33" rx="6" ry="7" fill="#a8d0e6" stroke={g} strokeWidth="1.6" transform="rotate(14 32 33)" />
          <rect x="22" y="12" width="4" height="26" rx="2" fill={g} />
        </svg>
      );
    case "🇸🇪":
      return (
        <svg {...common}>
          <rect x="8" y="12" width="32" height="24" rx="3" fill="#2b6cb0" stroke={g} strokeWidth="2" />
          <path d="M18 12v24M8 24h32" stroke={y} strokeWidth="4" />
        </svg>
      );
    case "🌱":
      return (
        <svg {...common}>
          <path d="M24 42V24" stroke={g} strokeWidth="3" strokeLinecap="round" />
          <path d="M24 26c-8 0-13-5-13-13 8 0 13 5 13 13z" fill="#7ea284" stroke={g} strokeWidth="1.8" />
          <path d="M24 22c0-8 5-13 13-13 0 8-5 13-13 13z" fill="#9bbb8f" stroke={g} strokeWidth="1.8" />
        </svg>
      );
    case "🐟":
      return (
        <svg {...common}>
          <path d="M8 24c6-8 14-12 22-9 4 2 7 5 8 9-1 4-4 7-8 9-8 3-16-1-22-9z" fill={b} stroke={g} strokeWidth="2" strokeLinejoin="round" />
          <path d="M8 24l-4-6v12z" fill={b} stroke={g} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="31" cy="21" r="1.8" fill={g} />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="15" fill="#DBE9D8" stroke={g} strokeWidth="2" />
          <path d="M24 14v12l7 5" stroke={g} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </svg>
      );
  }
}

/** Stable event-to-art mapping; the native text and dates stay automatic. */
function ThemeIllustration({ event }: { event: VissteDuEvent }) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const index = event.illustrationIndex;
  if (index === undefined || index < 0 || index > 29 || failed) return <ThemeIcon icon={event.icon} />;
  const src = "/visste-du/illustrations.webp";
  const column = index % 6;
  const row = Math.floor(index / 6);
  return (
    <span className="visste-illustration">
      {!ready && <ThemeIcon icon={event.icon} />}
      <span className="visste-illustration-sprite" style={{
        backgroundImage: ready ? `url("${src}")` : undefined,
        backgroundPosition: `${column * 20}% ${row * 25}%`,
      }} />
      <img className="visste-illustration-loader" src={src} alt="" aria-hidden="true"
        onLoad={() => setReady(true)} onError={() => setFailed(true)} />
    </span>
  );
}

// Refreshes even if the information screen is left open over midnight.
function useStockholmDateKey(date?: Date): string {
  const [key, setKey] = useState(() => stockholmDateKey(date ?? new Date()));
  useEffect(() => {
    setKey(stockholmDateKey(date ?? new Date()));
    if (date) return;
    const id = window.setInterval(() => setKey(stockholmDateKey(new Date())), 30000);
    return () => window.clearInterval(id);
  }, [date]);
  return key;
}

// All artwork stays local and works without network requests.
// Use SVG rather than emoji because the school kiosk browser may lack emoji fonts.
function SchoolCalendarIcon() {
  return (
    <svg className="visste-school-calendar" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="3" y="6" width="26" height="23" rx="4" fill="#FFFFFF" stroke="#2366AE" strokeWidth="2" />
      <path d="M3 13H29" stroke="#2366AE" strokeWidth="2" />
      <path d="M10 3V10M22 3V10" stroke="#2366AE" strokeWidth="3" strokeLinecap="round" />
      <path d="M9 19H13M19 19H23M9 24H13M19 24H23" stroke="#82A9D9" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Stable outer-box measurement; never change the grid/card dimensions. */
function useFitCard(eventKey: string) {
  const boxRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = boxRef.current, body = bodyRef.current;
    if (!root || !body) return;
    let frame = 0;
    const fit = () => {
      const fact = body.querySelector<HTMLElement>('.visste-fact');
      if (!fact || body.clientHeight === 0) return;
      root.style.removeProperty('--visste-fact-size');
      root.style.setProperty('--visste-fit', '1');
      let scale = 1;
      // Reserve the entire footer first, then scale headline/fact only.
      while (body.scrollHeight > body.clientHeight + 1 && scale > 0.55) {
        scale = Math.max(0.55, scale - 0.025);
        root.style.setProperty('--visste-fit', scale.toFixed(3));
      }
      // Grow only the fact into the stable space above the unchanged banner.
      // Measure real wrapped lines, keeping a small clear gap below the text.
      let low = 1, high = body.clientHeight;
      for (let i = 0; i < 14; i++) {
        const size = (low + high) / 2;
        root.style.setProperty('--visste-fact-size', `${size}px`);
        const fits = fact.getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom - 4
          && fact.scrollWidth <= fact.clientWidth
          && body.scrollHeight <= body.clientHeight + 1;
        if (fits) low = size;
        else high = size;
      }
      root.style.setProperty('--visste-fact-size', `${low}px`);
    };
    const scheduleFit = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(fit);
    };
    scheduleFit();
    const observer = new ResizeObserver(scheduleFit);
    observer.observe(root);
    document.fonts?.ready.then(scheduleFit).catch(() => {});
    return () => { window.cancelAnimationFrame(frame); observer.disconnect(); };
  }, [eventKey]);
  return { boxRef, bodyRef };
}

const luciaCelebrationDate = "2026-12-11";
const luciaCelebration = (events as VissteDuEvent[]).find(
  event => event.title === "Lucia" && schoolDateForEvent(event) === luciaCelebrationDate,
);
const rotationIntervalMs = 25000;

function useThemeRotation(active: boolean): boolean {
  const showNobel = () => Math.floor(Date.now() / rotationIntervalMs) % 2 === 1;
  const [nobelTurn, setNobelTurn] = useState(showNobel);
  useEffect(() => {
    if (!active) return;
    const update = () => setNobelTurn(showNobel());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [active]);
  return active && nobelTurn;
}

export default function VissteDuCard({ date, earlyClosingActive = false }: Props) {
  const dayKey = useStockholmDateKey(date);
  const now = date ?? new Date(`${dayKey}T12:00:00Z`);
  const dailyEvent = getVissteDuEvent(now, earlyClosingActive);
  const isLuciaCelebration = dayKey === luciaCelebrationDate && dailyEvent?.title === "Lucia";
  const alternateThemes = dailyEvent?.title === "Nobeldagen"
    && (dayKey === "2026-12-09" || dayKey === "2026-12-10")
    && Boolean(luciaCelebration);
  const nobelTurn = useThemeRotation(alternateThemes);
  const event = alternateThemes && !nobelTurn ? luciaCelebration : dailyEvent;
  const { boxRef, bodyRef } = useFitCard(event ? `${event.title}/${dayKey}` : dayKey);
  if (!event) return null;

  const schoolDate = schoolDateForEvent(event);
  const isSchoolToday = isSchoolObservanceToday(event, now);
  const dateLabel = schoolDate
    ? isSchoolToday ? 'Idag' : `${swedishWeekday(schoolDate).replace(/^./, c => c.toUpperCase())} ${swedishDate(schoolDate)}`
    : '';
  const note = event.schoolMessage?.trim();

  return (
    <section ref={boxRef} className="visste-card" aria-label={`Visste du? ${event.title}`}>
      <header className="visste-top"><Lightbulb /><h3>Visste du?</h3></header>
      <div className="visste-main" ref={bodyRef}>
        <div className="visste-theme">{event === luciaCelebration
          ? isLuciaCelebration ? "Idag firar vi Lucia på Ålstensskolan!" : "På fredag firar vi Lucia på Ålstensskolan!"
          : eventHeading(event, now)}</div>
        <div className="visste-story">
          <p className="visste-fact">{event === luciaCelebration ? "Förr trodde man att lucianatten var årets längsta natt!" : event.fact}</p>
          <div className="visste-decor" role="img" aria-label={`Symbol för ${event.title}`}><ThemeIllustration event={event} /></div>
        </div>
      </div>
      {schoolDate && event.showSchoolBanner === true && (
        <div className="visste-school-banner" aria-label={`${observedLine(event)}${isSchoolToday ? ". Idag." : ""}`}>
          <SchoolCalendarIcon />
          <div className="visste-school-text">
            <span className="visste-school-label">SKOLAN UPPMÄRKSAMMAR</span>
            {note && <span className="visste-school-note">{note}</span>}
            <strong className={`visste-school-date${isSchoolToday ? ' visste-school-date--today' : ''}`}>{dateLabel}</strong>
          </div>
        </div>
      )}
    </section>
  );
}

