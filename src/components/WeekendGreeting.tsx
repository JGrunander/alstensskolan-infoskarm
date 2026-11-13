import { useEffect, useState } from "react";
import { isEasterDay } from "@/lib/easter";
import { getWeekendScene } from "@/lib/weekendSchedule";
import { weekendArt } from "./weekendArt";
import { WeekendBanner } from "./WeekendBanner";
import "./WeekendGreeting.css";
import easterEgg1 from "@/assets/easter-egg-1.png";
import easterEgg2 from "@/assets/easter-egg-2.png";
import easterEgg3 from "@/assets/easter-egg-3.png";

/** Presentationsbyte. Befintliga schema- och påskmoduler är fortsatt auktoritativa. */
export default function WeekendGreeting() {
  const [now, setNow] = useState(() => new Date());
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(() => new Set());
  useEffect(() => {
    const update = () => setNow(new Date());
    const timer = window.setInterval(update, 500);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("focus", update);
    };
  }, []);
  const scene = getWeekendScene(now);
  const easter = isEasterDay();
  if (!easter && !scene.visible) return null;
  // One-week artwork override in Stockholm time; existing visibility rules still apply.
  const localDate = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Stockholm", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
  if (!easter && localDate >= "2026-11-09" && localDate < "2026-11-16") {
    const artworkId = "trevlig-helg-2026-v46";
    return (
      <div className={`alsten-weekend ${loaded.has(artworkId) ? "alsten-weekend--ready" : ""}`} role="img" aria-label="Trevlig helg!">
        <span className="alsten-weekend__fallback" aria-hidden="true">Trevlig helg!</span>
        <img src="/weekend/trevlig-helg-2026-v46.svg" alt=""
          className={`alsten-weekend__banner ${loaded.has(artworkId) ? "alsten-weekend__banner--active" : ""}`}
          onLoad={() => setLoaded(previous => new Set(previous).add(artworkId))}
          onError={() => setLoaded(previous => { const next = new Set(previous); next.delete(artworkId); return next; })}
        />
      </div>
    );
  }
  if (easter) {
    return (
      <div className="alsten-weekend alsten-weekend--easter" role="img" aria-label="Trevligt påsklov!">
        <img src={easterEgg1} alt="" className="alsten-weekend__egg" />
        <img src={easterEgg2} alt="" className="alsten-weekend__egg" />
        <span className="alsten-weekend__easter-title">TREVLIGT PÅSKLOV!</span>
        <img src={easterEgg3} alt="" className="alsten-weekend__egg" />
      </div>
    );
  }
  const art = weekendArt[scene.season];
  const selected = art[scene.index] ?? art[0];
  return (
    <div className={`alsten-weekend ${loaded.has(selected.id) ? "alsten-weekend--ready" : ""}`} role="img" aria-label="Trevlig helg!">
      <span className="alsten-weekend__fallback" aria-hidden="true">Trevlig helg!</span>
      {art.map((item) => (
        <WeekendBanner key={item.id} item={item} season={scene.season}
          active={item.id === selected.id && loaded.has(item.id)}
          onLoad={() => setLoaded((previous) => new Set(previous).add(item.id))}
          onError={() => setLoaded((previous) => {
            const next = new Set(previous); next.delete(item.id); return next;
          })}
        />
      ))}
    </div>
  );
}
