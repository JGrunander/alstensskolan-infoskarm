import { useEffect, useState, type CSSProperties } from "react";
import AnalogClock from "@/components/AnalogClock";
import ShieldLogo from "@/components/ShieldLogo";
import WeekendGreeting from "@/components/WeekendGreeting";
import schoolImage from "@/assets/alstens-school-entrance.png";
import schoolMap from "@/assets/school-map-expedition.png";
import stockholmVapen from "@/assets/stockholm-vapen-black.png";
import "./SchoolHeaderV4.css";
import { type TvId } from "@/lib/tvId";

// Approved positions in the original map’s 1024 × 1536 coordinate system.
const TV_MAP_POSITIONS: Record<TvId, { x: number; y: number }> = {
  1: { x: 100, y: 1238 },
  2: { x: 322, y: 212 },
  3: { x: 908, y: 525 },
};

function YouAreHereMarker() {
  // A marker belongs only to an explicitly selected TV, never the main screen.
  const tv = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("tv");
  if (tv !== "1" && tv !== "2" && tv !== "3") return null;
  const { x, y } = TV_MAP_POSITIONS[Number(tv) as TvId];
  return (
    <g aria-label="Du är här">
      {/* Match the orange pin size; keep the approved location at the pin tip. */}
      <svg x={x - 56.5} y={y - 180} width="113" height="180" viewBox="0 0 113 180" overflow="visible" style={{ filter: "drop-shadow(0 0 8px #ff1428) drop-shadow(0 0 15px #ff1428)" }}>
        <path fill="#ff1428" fillRule="evenodd"
          d="M56.5 0C25.3 0 0 25.3 0 56.5C0 85 56.5 180 56.5 180S113 85 113 56.5C113 25.3 87.7 0 56.5 0ZM56.5 22A33 33 0 1 1 56.5 88A33 33 0 1 1 56.5 22Z" />
      </svg>
    </g>
  );
}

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
    <div className="absolute top-[calc(22%+4px)] -translate-x-1/2 -translate-y-1/2" style={{ left: clockLeft(now) }}
      aria-label={`Klockan ${schoolTime.format(now)}`}>
      {/* Samma markup som Clock overlay-grenen. */}
      <div className="flex items-center gap-1">
        <AnalogClock time={analogTime} className="w-18 h-18 md:w-28 md:h-28 2xl:w-36 2xl:h-36" style={{ marginTop: "2.5mm" }} />
        <p className="text-6xl md:text-7xl 2xl:text-8xl font-bold text-white tabular-nums drop-shadow-lg" style={{ marginTop: "calc(-1.5rem - 3mm)" }}>
          <time dateTime={now.toISOString()}>{schoolTime.format(now)}</time>
        </p>
      </div>
    </div>
  );
}

const schoolWeekday = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Stockholm", weekday: "short" });
const DAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

// Historisk dagsberoende klockplacering (före V3, commit 485949884f).
function clockLeft(now: Date): string {
  const day = DAY_INDEX[schoolWeekday.format(now)] ?? 1;
  if (day === 0 || day === 6) return "calc(52% + 3mm)";
  if (day === 5) return "calc(52.5% + 3.5mm)";
  return "calc(52% + 6mm)";
}

export type HeaderPrecipitation = "none" | "snow" | "rain" | "mixed";

function HeaderSnow({ count }: { count: number }) {
  return (
    <div className="school-header-v4__snow" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => {
        const depth = (index * 47 % 73) / 72;
        const size = 4 + depth * 10;
        const duration = 11 - depth * 6;
        const phase = (index * 29 % 73) / 73;
        const drift = (index * 17 % 61) - 25;
        return (
          <span key={index} style={{
            left: `${(index + 0.5) * 100 / count}%`,
            width: size,
            height: size,
            opacity: 0.72 + depth * 0.26,
            "--snow-drift": `${drift}px`,
            animationDuration: `${duration}s`,
            animationDelay: `-${duration * phase}s`,
          } as CSSProperties} />
        );
      })}
    </div>
  );
}

function HeaderRain({ count, mixed }: { count: number; mixed: boolean }) {
  return (
    <div className={`school-header-v4__rain${mixed ? " school-header-v4__rain--mixed" : ""}`} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => {
        const depth = (index * 37 % 101) / 100;
        const duration = 0.85 + depth * 0.75;
        const phase = (index * 61 % 101) / 101;
        return (
          <span key={index} style={{
            left: `${(index + 0.5) * 100 / count}%`,
            height: mixed ? 20 + depth * 20 : 10 + depth * 12,
            opacity: mixed ? 0.76 + depth * 0.24 : 0.42 + depth * 0.3,
            animationDuration: `${duration}s`,
            animationDelay: `-${duration * phase}s`,
          }} />
        );
      })}
    </div>
  );
}

export default function SchoolHeaderV4({ precipitationNow = "none" }: { precipitationNow?: HeaderPrecipitation }) {
  const raiseMapC = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("tv") === "3";
  return (
    <header className="relative overflow-hidden shadow-lg" aria-label="Ålstensskolan">
      <img src={schoolImage} alt="Ålstensskolan - skolbyggnad med klocka"
        className="w-full h-56 md:h-64 2xl:h-72 object-cover object-[center_60%]" />
      {(precipitationNow === "rain" || precipitationNow === "mixed") && (
        <HeaderRain count={precipitationNow === "mixed" ? 60 : 72} mixed={precipitationNow === "mixed"} />
      )}
      {(precipitationNow === "snow" || precipitationNow === "mixed") && (
        <HeaderSnow count={precipitationNow === "mixed" ? 36 : 72} />
      )}
      <HeaderClock />
      <svg viewBox="0 0 1024 1536" role="img" aria-label="Karta över Ålstensskolan. Expedition, markplan."
        className="absolute top-0 right-0 bottom-0 w-auto max-w-[60%] h-full rounded-2xl shadow-xl overflow-hidden">
        <image href={schoolMap} width="1024" height="1536" />
        {/* Ersätt endast kartans tryckta text; resten av kartbilden är oförändrad. */}
        <rect x="40" y="505" width="520" height="150" fill="black" />
        <text x="50" y="580" fill="#ff8a00" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="84" textLength="480" lengthAdjust="spacingAndGlyphs">EXPEDITION</text>
        <text x="52" y="646" fill="white" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="65" textLength="390" lengthAdjust="spacingAndGlyphs">(MARKPLAN)</text>
        {/* Behåll kartans centrerade C när nålen inte täcker det. */}
        {raiseMapC && (
          <g>
            <rect x="870" y="280" width="80" height="100" fill="black" />
            <text x="908" y="300" textAnchor="middle" fill="white" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="100">C</text>
          </g>
        )}
        <YouAreHereMarker />
      </svg>
      <div className="absolute left-0 right-0 pt-4 md:pt-6 2xl:pt-8 pb-0 px-4 md:px-6 2xl:px-8 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end" style={{ bottom: "-5mm" }}>
        <div className="flex-1" />
        <div className="school-header-v4__greeting-slot"><WeekendGreeting /></div>
        <div className="inline-flex items-center" style={{ gap: "1mm" }}>
          <h1 className="text-[3.2rem] md:text-[4rem] 2xl:text-[5rem] font-extrabold text-white whitespace-nowrap" style={{ fontFamily: "'Nunito', sans-serif" }}>
            Välkommen till Ålstensskolan
          </h1>
          <div style={{ marginLeft: "-13mm" }}>
            <ShieldLogo src={stockholmVapen} alt="Stockholms stads vapen"
              className="h-[4.5rem] md:h-[5.5rem] 2xl:h-[6.5rem] w-auto flex-shrink-0" invert interiorFillColor="#F4E9D0" />
          </div>
        </div>
      </div>
    </header>
  );
}
