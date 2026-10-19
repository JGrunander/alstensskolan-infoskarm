import React, { useEffect, useState } from "react";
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
 * Weekly logic: a theme shows from the Monday of its calendar week
 * (weekStartDate) through lastDisplayDate (the theme day, or Friday for
 * weekend themes). Weekends and early closings show nothing; the theme whose display window ends first wins (so every day in a shared week gets its turn), then highest rank.
 */
export function getVissteDuEvent(date: Date, earlyClosingActive = false): VissteDuEvent | null {
  if (earlyClosingActive) return null;
  const key = stockholmDateKey(date);
  const utcWeekday = new Date(`${key}T12:00:00Z`).getUTCDay();
  if (utcWeekday === 0 || utcWeekday === 6) return null;
  return (events as VissteDuEvent[])
    .filter((e) => key >= e.weekStartDate && key <= e.lastDisplayDate)
    .sort((a, b) => a.lastDisplayDate.localeCompare(b.lastDisplayDate) || b.rank - a.rank || a.title.localeCompare(b.title, "sv"))[0] ?? null;
}

/** "Idag är det X" on the theme day, otherwise "På <event weekday> är det X". */
export function eventHeading(event: VissteDuEvent, date: Date): string {
  const key = stockholmDateKey(date);
  const theme = event.title.startsWith("Rocka sockorna") ? "Rocka sockorna" : event.title;
  const when = key === event.observedDate ? "Idag" : `På ${event.dayOfWeek}`;
  return `${when} är det ${theme}!`;
}

/**
 * Tells the pupils when the theme day is at school: the actual theme day, or
 * the school day it is lifted on when that day falls on a weekend.
 */
export function observedLine(event: VissteDuEvent, date: Date): string {
  const schoolDay = event.observedOnWeekend ? event.lastDisplayDate : event.observedDate;
  if (!event.observedOnWeekend && stockholmDateKey(date) === schoolDay) return "";
  return `Temadagen är nu på ${swedishWeekday(schoolDay)} den ${swedishDate(schoolDay)}`;
}

function Lightbulb() {
  return (
    <svg className="visste-bulb" viewBox="0 0 32 40" fill="none" aria-hidden="true">
      <path d="M16 8a10 10 0 0 0-6.2 17.9c1.5 1.2 2.1 2.4 2.2 4.1h8c.1-1.7.7-2.9 2.2-4.1A10 10 0 0 0 16 8Z" fill="#DBE9D8" stroke="#709785" strokeWidth="1.6" />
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
        <svg {...common}>
          <path d="M20 6h8M24 6v10" stroke={g} strokeWidth="3" strokeLinecap="round" />
          <path d="M24 16l-8 14a4 4 0 0 0 4 5h8a4 4 0 0 0 4-5l-8-14z" fill="#DBE9D8" stroke={g} strokeWidth="2" />
          <path d="M14 40h20" stroke={g} strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="28" r="3" fill={b} />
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

export default function VissteDuCard({ date, earlyClosingActive = false }: Props) {
  const key = useStockholmDateKey(date);
  const now = date ?? new Date(`${key}T12:00:00Z`);
  const event = getVissteDuEvent(now, earlyClosingActive);
  if (!event) return null;
  return (
    <section className="visste-card" aria-label={`Visste du? ${event.title}`}>
      <header className="visste-top"><Lightbulb /><h3>Visste du?</h3></header>
      <div className="visste-theme">{eventHeading(event, now)}</div>
      <p className="visste-fact">{event.fact}</p>
      {observedLine(event, now) && <div className="visste-observed">{observedLine(event, now)}</div>}
      <div className="visste-decor" role="img" aria-label={`Symbol för ${event.title}`}><ThemeIcon icon={event.icon} /></div>
    </section>
  );
}
