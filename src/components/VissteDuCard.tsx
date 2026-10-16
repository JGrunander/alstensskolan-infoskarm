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
