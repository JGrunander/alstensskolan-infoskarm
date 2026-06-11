import { useEffect, useState } from "react";
import skolavslutningImg from "@/assets/skolavslutning-torsdag-v2.png.asset.json";

// Skolavslutning torsdag 11 juni 2026 — bildspel som startar 04:00.
// Växlar enkelt mellan infoskärm (20s) och sommarlovsbilden (20s) med mjuk crossfade.
const SKOLAVSLUTNING_DAY = { y: 2026, m: 6, d: 11 };
const START_HOUR = 4;
const IMAGE_MS = 20_000;
const HIDDEN_MS = 20_000;
const FADE_MS = 1400;
const EASING = "cubic-bezier(0.4, 0, 0.2, 1)";

const isActiveNow = (now: Date): boolean => {
  return (
    now.getFullYear() === SKOLAVSLUTNING_DAY.y &&
    now.getMonth() + 1 === SKOLAVSLUTNING_DAY.m &&
    now.getDate() === SKOLAVSLUTNING_DAY.d &&
    now.getHours() >= START_HOUR
  );
};

const SkolavslutningOverlay = () => {
  const [now, setNow] = useState(() => new Date());
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const active = isActiveNow(now);

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return;
    }
    setVisible(true);
    let timer: ReturnType<typeof setTimeout>;
    const tick = (showing: boolean) => {
      const next = !showing;
      setVisible(next);
      timer = setTimeout(() => tick(next), next ? IMAGE_MS : HIDDEN_MS);
    };
    timer = setTimeout(() => tick(true), IMAGE_MS);
    return () => clearTimeout(timer);
  }, [active]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 z-[70] pointer-events-none">
      <img
        src={skolavslutningImg.url}
        alt="Skolavslutning torsdag - Vi önskar alla elever ett härligt sommarlov"
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          opacity: visible ? 1 : 0,
          transition: `opacity ${FADE_MS}ms ${EASING}`,
        }}
      />
    </div>
  );
};

export default SkolavslutningOverlay;
