import { useEffect, useState } from "react";
import AnalogClock from "@/components/AnalogClock";
import ShieldLogo from "@/components/ShieldLogo";
import WeekendGreeting from "@/components/WeekendGreeting";
import schoolImage from "@/assets/alstens-school-entrance.png";
import schoolMap from "@/assets/school-map-expedition.png";
import stockholmVapen from "@/assets/stockholm-vapen-black.png";
import "./SchoolHeaderV4.css";

const schoolTime = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Stockholm", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
});

function HeaderClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const update = () => setNow(new Date());
    const timer = window.setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", update); };
  }, []);
  // AnalogClock reads local hours: adapt only the display Date to school time.
  const parts = Object.fromEntries(schoolTime.formatToParts(now).map(p => [p.type, p.value]));
  const analogTime = new Date(now);
  analogTime.setHours(Number(parts.hour), Number(parts.minute), Number(parts.second));
  return (
    <div className="school-header-v4__clock" aria-label={`Klockan ${schoolTime.format(now)}`}>
      <div className="school-header-v4__analog-slot" aria-hidden="true">
        <AnalogClock time={analogTime} className="school-header-v4__analog" />
      </div>
      <time dateTime={now.toISOString()}>{schoolTime.format(now)}</time>
    </div>
  );
}

export default function SchoolHeaderV4() {
  return (
    <header className="school-header-v4" aria-label="Ålstensskolan">
      <img className="school-header-v4__photo" src={schoolImage} alt="Ålstensskolans skolbyggnad" />
      <div className="school-header-v4__shade" aria-hidden="true" />
      <div className="school-header-v4__layout">
        <div className="school-header-v4__main">
          <div className="school-header-v4__top">
            <div className="school-header-v4__greeting-slot"><WeekendGreeting /></div>
            <HeaderClock />
          </div>
          <div className="school-header-v4__welcome">
            <h1>Välkommen till Ålstensskolan</h1>
            <ShieldLogo src={stockholmVapen} alt="Stockholms stads vapen"
              className="school-header-v4__shield" invert interiorFillColor="#F4E9D0" />
          </div>
        </div>
        <aside className="school-header-v4__map" aria-label="Karta till expeditionen">
          <img src={schoolMap} alt="Karta över Ålstensskolan med expeditionens placering" />
        </aside>
      </div>
    </header>
  );
}