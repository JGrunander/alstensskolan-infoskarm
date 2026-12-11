import { useEffect, useState } from "react";
import oppenScenAsset from "@/assets/oppen-scen.png.asset.json";
import DigitalClock from "@/components/DigitalClock";
import { isChristmasGreetingActive } from "@/lib/schoolSchedule";
import { getTvId } from "@/lib/tvId";
import { useImageReady } from "@/hooks/use-image-ready";

interface OpenSceneOverlayProps {
  visible: boolean;
  christmasGreeting: boolean;
}

// Fullscreen overlay for the "Öppen Scen" poster.
// Rendered on all TV screens; visibility is controlled by the dashboard
// rotation timer in Index.tsx.
const OpenSceneOverlay = ({ visible, christmasGreeting }: OpenSceneOverlayProps) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const tvId = getTvId();
  const showChristmas = christmasGreeting && isChristmasGreetingActive(now, tvId);

  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Stockholm",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const showEarlyYearsPoster = today === "2026-11-20"
    || ((tvId === 1 || tvId === 2) && (today === "2026-12-04" || today === "2026-12-05"));
  const lucia = now >= Date.parse("2026-12-11T07:00:00+01:00") && now < Date.parse("2026-12-12T01:00:00+01:00");
  const posterUrl = lucia ? "/images/8b01db65-779a-4e37-9e44-d0deb8fff687.png" : christmasGreeting
    ? "/images/julhalsning-2026-12-02-16x9.webp"
    : showEarlyYearsPoster
      ? "/images/open-scene-2026-11-20.webp"
      : today === "2026-11-27" || ((tvId === 1 || tvId === 2) && (today === "2026-12-11" || today === "2026-12-12"))
        ? "/images/open-scene-2026-11-27.webp"
        : oppenScenAsset.url;
  const ready = useImageReady(posterUrl);
  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-none bg-black flex items-center justify-center transition-opacity ease-in-out"
      style={{
        opacity: visible && ready && (!christmasGreeting || showChristmas) ? 1 : 0,
        transitionDuration: "1200ms",
      }}
    >
      {christmasGreeting ? (
        <div className="relative aspect-video" style={{ width: "min(100vw, calc(100vh * 16 / 9))", containerType: "inline-size" }}>
          <img src={posterUrl} alt="God jul önskar elevrådsstyrelsen" className="absolute inset-0 h-full w-full" />
          <DigitalClock size="large" className="bottom-[2%] right-[2.3%]" style={{ fontSize: "2.775cqw", lineHeight: 1.1, transform: "scale(1.3)", transformOrigin: "bottom right" }} />
        </div>
      ) : (
        <div className="relative w-full max-h-screen aspect-video">
          <img
            src={posterUrl}
            alt={lucia ? "Lucia" : "Skolan har öppen scen"}
            className="absolute inset-0 w-full h-full object-cover"
          />
          {lucia ? <DigitalClock size="large" className="top-2 right-4" style={{ transform: "scale(1.05)", transformOrigin: "top right" }} /> : (getTvId() === 1 || getTvId() === 2) && (
            <DigitalClock poster className="flex items-center justify-center" style={{ left: "63%", right: "2%", top: "89%", bottom: "1%", fontSize: "5.6vw", lineHeight: 1 }} />
          )}
        </div>
      )}
    </div>
  );
};

export default OpenSceneOverlay;
