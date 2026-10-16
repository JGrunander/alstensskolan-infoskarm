import { useEffect, useState } from "react";
import { Clock3, Lightbulb, CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/card";
import "./FourCardSpecials.css";

/** The APT close time comes from the EXISTING InfoCardsGrid.tsx: 15:15.
 * Never replace the real schedule with illustrative mockup times (e.g. 13:00).
 */
export function FourCardEarlyClosing({ dayLabel, time = "15:15" }: { dayLabel: string; time?: string }) {
  return (
    <Card className="four-special four-special--early" aria-label={`Tidig stängning ${dayLabel} klockan ${time}`}>
      <div className="four-special__heading">
        <div className="four-special__icon four-special__icon--clock"><Clock3 aria-hidden="true" /></div>
        <div className="four-special__heading-copy">
          <h2>Tidig stängning</h2>
          <p className="four-special__eyebrow">{dayLabel}</p>
        </div>
      </div>
      <div className="four-special__main">
        <p>Skolan stänger kl. <strong>{time}</strong></p>
      </div>
      <div className="four-special__note">
        <CalendarDays aria-hidden="true" />
        <span>APT för personalen</span>
      </div>
    </Card>
  );
}

export interface FourCardFact { prefix: string; name: string; }

/** Original Visste du values; rotates only if multiple real items would overflow.
 * Never substitute made-up copy or images for API/theme data.
 */
export function FourCardDidYouKnow({ items }: { items: FourCardFact[] }) {
  const [active, setActive] = useState(0);
  const key = items.map((item) => `${item.prefix}\u0000${item.name}`).join("\u0001");
  useEffect(() => {
    setActive(0);
    if (items.length <= 1) return;
    const id = setInterval(() => setActive((prev) => (prev + 1) % items.length), 12_000);
    return () => clearInterval(id);
    // key tracks values, not transient object references
  }, [key, items.length]);
  const item = items[active % Math.max(1, items.length)];
  return (
    <Card className="four-special four-special--facts" aria-label="Visste du?">
      <div className="four-special__heading">
        <div className="four-special__icon four-special__icon--idea"><Lightbulb aria-hidden="true" /></div>
        <div className="four-special__heading-copy"><h2>Visste du?</h2></div>
      </div>
      <div className="four-special__main four-special__fact-main" aria-live="off">
        {item ? <><span className="four-special__fact-prefix">{item.prefix}</span><p>{item.name}</p></> : <p>Ingen aktuell temadag.</p>}
      </div>
      {items.length > 1 && (
        <span className="four-special__counter" aria-label={`Händelse ${active + 1} av ${items.length}`}>
          {active + 1}/{items.length}
        </span>
      )}
    </Card>
  );
}
