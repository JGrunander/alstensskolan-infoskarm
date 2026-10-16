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
}

type Props = { date?: Date; earlyClosingActive?: boolean };

/** School-local calendar day (Europe/Stockholm), e.g. "2026-10-16". */
function swedishLocalDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Stockholm", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const get = (t: string) => parts.find((x) => x.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

const scores: Record<string, number> = { "Mycket hög": 3, "Hög": 2, "Medel": 1, "Valfri": 0 };

/**
 * Picks the day's theme event: weekdays only, early closing always wins,
 * highest priority when several events share a displayDate.
 */
export function getVissteDuEvent(date: Date, earlyClosingActive = false): VissteDuEvent | null {
  const key = swedishLocalDateKey(date);
  const day = new Date(`${key}T12:00:00Z`).getUTCDay();
  if (day === 0 || day === 6 || earlyClosingActive) return null;
  return (events as VissteDuEvent[])
    .filter((e) => e.displayDate === key)
    .sort((a, b) => (scores[b.priority] ?? 0) - (scores[a.priority] ?? 0))[0] ?? null;
}

/** Small inline decor (SVG, no emoji fonts needed on the kiosk browsers). */
function Bee() {
  return (
    <svg className="visste-bee" viewBox="0 0 40 32" aria-hidden="true">
      <ellipse cx="14" cy="10" rx="9" ry="6" fill="#e6f2e9" stroke="#8fae9c" strokeWidth="1.2" transform="rotate(-24 14 10)" />
      <ellipse cx="27" cy="9" rx="8" ry="5.5" fill="#e6f2e9" stroke="#8fae9c" strokeWidth="1.2" transform="rotate(-10 27 9)" />
      <ellipse cx="21" cy="20" rx="13" ry="9" fill="#f6c945" stroke="#a98a1f" strokeWidth="1.4" transform="rotate(-14 21 20)" />
      <path d="M14 13.5c-1.8 3.4-2.2 7.4-1 11M21 11.8c-1.9 4.3-2.4 9.2-1.2 13.7M28 12.6c-1.4 3.8-1.8 7.8-.9 11.6" stroke="#4a3f16" strokeWidth="2.6" fill="none" transform="rotate(-14 21 20)" />
      <circle cx="9.5" cy="16.5" r="4" fill="#4a3f16" />
    </svg>
  );
}
function Flower() {
  return (
    <svg className="visste-flower" viewBox="0 0 36 40" aria-hidden="true">
      <path d="M18 22v16" stroke="#5c7a5f" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M18 30c-4-1-7-3.5-8-7 4 0 7.5 2.5 8 7z" fill="#7ea284" />
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <ellipse key={r} cx="18" cy="10.5" rx="4.6" ry="8" fill="#e98aa5" stroke="#c96b89" strokeWidth="1" transform={`rotate(${r} 18 17)`} />
      ))}
      <circle cx="18" cy="17" r="5" fill="#f6c945" stroke="#c9a13b" strokeWidth="1.2" />
    </svg>
  );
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

export default function VissteDuCard({ date = new Date(), earlyClosingActive = false }: Props) {
  const event = getVissteDuEvent(date, earlyClosingActive);
  if (!event) return null;
  const shifted = event.displayDate !== event.observedDate;
  const observed = shifted
    ? new Intl.DateTimeFormat("sv-SE", { timeZone: "UTC", day: "numeric", month: "long" }).format(new Date(`${event.observedDate}T12:00:00Z`))
    : null;
  return (
    <section className="visste-card" aria-label={`Visste du? ${event.title}`}>
      <header className="visste-top"><Lightbulb /><h3>Visste du?</h3></header>
      <p className="visste-fact">{event.fact}</p>
      {shifted && <div className="visste-observed">{event.title}: {observed}</div>}
      <div className="visste-decor" aria-hidden="true"><span className="visste-flight">〰</span><span className="visste-bee">🐝</span><span className="visste-flower">🌸</span></div>
    </section>
  );
}
