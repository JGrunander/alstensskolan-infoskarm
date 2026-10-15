import { useEffect, useState } from "react";
import { isEasterDay } from "@/lib/easter";
import { getWeekendScene } from "@/lib/weekendSchedule";
import "./WeekendGreeting.css";

import host1Asset from "@/assets/weekend/host-01.png.asset.json";
const host1 = host1Asset.url;
import host2Asset from "@/assets/weekend/host-02.png.asset.json";
const host2 = host2Asset.url;
import host3Asset from "@/assets/weekend/host-03.png.asset.json";
const host3 = host3Asset.url;
import host4Asset from "@/assets/weekend/host-04.png.asset.json";
const host4 = host4Asset.url;
import vinter1Asset from "@/assets/weekend/vinter-01.png.asset.json";
const vinter1 = vinter1Asset.url;
import vinter2Asset from "@/assets/weekend/vinter-02.png.asset.json";
const vinter2 = vinter2Asset.url;
import vinter3Asset from "@/assets/weekend/vinter-03.png.asset.json";
const vinter3 = vinter3Asset.url;
import vinter4Asset from "@/assets/weekend/vinter-04.png.asset.json";
const vinter4 = vinter4Asset.url;
import var1Asset from "@/assets/weekend/var-01.png.asset.json";
const var1 = var1Asset.url;
import var2Asset from "@/assets/weekend/var-02.png.asset.json";
const var2 = var2Asset.url;
import var3Asset from "@/assets/weekend/var-03.png.asset.json";
const var3 = var3Asset.url;
import var4Asset from "@/assets/weekend/var-04.png.asset.json";
const var4 = var4Asset.url;
import sommar1Asset from "@/assets/weekend/sommar-01.png.asset.json";
const sommar1 = sommar1Asset.url;
import sommar2Asset from "@/assets/weekend/sommar-02.png.asset.json";
const sommar2 = sommar2Asset.url;
import sommar3Asset from "@/assets/weekend/sommar-03.png.asset.json";
const sommar3 = sommar3Asset.url;
import sommar4Asset from "@/assets/weekend/sommar-04.png.asset.json";
const sommar4 = sommar4Asset.url;

// Behåll befintliga påskbilder och den separata skärtorsdagsregeln.
import easterEgg1 from "@/assets/easter-egg-1.png";
import easterEgg2 from "@/assets/easter-egg-2.png";
import easterEgg3 from "@/assets/easter-egg-3.png";

const images = {
  host: [host1, host2, host3, host4],
  vinter: [vinter1, vinter2, vinter3, vinter4],
  var: [var1, var2, var3, var4],
  sommar: [sommar1, sommar2, sommar3, sommar4],
} as const;

const WEEKEND_LIGHTS = [11, 22, 33, 44, 56, 69, 82, 93];

/** ENDAST grafiken i bildhuvudet. Ändrar INTE datumruta, skolfoto, klocka,
 * karta, välkomsttext, stadsvapen, övriga TV-lägen eller bildspelsschema.
 */
export default function WeekendGreeting() {
  const [now, setNow] = useState(() => new Date());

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

  // Existerande påskregel har företräde; ingen ändring i src/lib/easter.ts.
  const easter = isEasterDay();
  const scene = getWeekendScene(now);
  if (!easter && !scene.visible) return null;

  if (easter) {
    return (
      <div className="alsten-weekend alsten-weekend--easter" role="img" aria-label="Trevligt Påsklov!">
        <img src={easterEgg1} alt="" className="alsten-weekend__egg" />
        <img src={easterEgg2} alt="" className="alsten-weekend__egg" />
        <span className="alsten-weekend__easter-title">TREVLIGT PÅSKLOV!</span>
        <img src={easterEgg3} alt="" className="alsten-weekend__egg" />
      </div>
    );
  }

  return (
    <div className="alsten-weekend" role="img" aria-label="Trevlig helg!">
      {images[scene.season].map((src, i) => (
        <img
          key={`${scene.season}-${i}`}
          src={src}
          alt=""
          aria-hidden="true"
          className={`alsten-weekend__banner ${i === scene.index ? "alsten-weekend__banner--active" : ""}`}
          draggable={false}
        />
      ))}
      {/* CSS-ljusslingan pulserar mjukt; inga snabba blinkningar. */}
      <div className="alsten-weekend__lights" aria-hidden="true">
        {WEEKEND_LIGHTS.map((left, i) => (
          <span key={left} className="alsten-weekend__light" style={{left:`${left}%`,animationDelay:`${i * -0.42}s`}} />
        ))}
      </div>
    </div>
  );
}
