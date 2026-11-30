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
  const posterUrl = christmasGreeting
    ? "/images/julhalsning-2026-11-27.webp"
    : today === "2026-11-20"
      ? "/images/open-scene-2026-11-20.webp"
      : today === "2026-11-27"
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
        <div className="relative aspect-[4/3]" style={{ width: "min(100vw, 133.333vh)", containerType: "inline-size" }}>
          <img src={posterUrl} alt="Sex elever står vid en julgran" className="absolute inset-0 h-full w-full" />
          <div className="absolute left-[6.8%] top-[2%] font-bold text-[#510808]" style={{ fontFamily: "Georgia, serif" }}>
            <p className="italic leading-none" style={{ fontSize: "9cqw" }}>God jul</p>
            <p style={{ fontSize: "2.7cqw" }}>önskar elevrådsstyrelsen</p>
          </div>
          <DigitalClock size="large" className="bottom-[2%] right-[2.3%]" style={{ fontSize: "3.7cqw", lineHeight: 1.1 }} />
        </div>
      ) : (
        <div className="relative w-full max-h-screen aspect-video">
          <img
            src={posterUrl}
            alt="Skolan har öppen scen"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {(getTvId() === 1 || getTvId() === 2) && (
            <DigitalClock poster className="flex items-center justify-center" style={{ left: "63%", right: "2%", top: "89%", bottom: "1%", fontSize: "5.6vw", lineHeight: 1 }} />
          )}
        </div>
      )}
    </div>
  );
};

export default OpenSceneOverlay;
