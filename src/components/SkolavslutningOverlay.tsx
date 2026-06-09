import { useEffect, useState } from "react";
import skolavslutningImg from "@/assets/skolavslutning-torsdag.png.asset.json";

// Skolavslutning torsdag 11 juni 2026 — bildspel som startar 05:00
// Bilden visas 20s, infoskärmen visas 20s, växlar hela torsdagen.
const SKOLAVSLUTNING_DAY = { y: 2026, m: 6, d: 11 };
const START_HOUR = 5;
const IMAGE_MS = 20_000;
const HIDDEN_MS = 20_000;
const FADE_MS = 1200;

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
        alt="Skolavslutning - Tack för ett fantastiskt läsår"
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          opacity: visible ? 1 : 0,
          transition: `opacity ${FADE_MS}ms ease-in-out`,
        }}
      />
    </div>
  );
};

export default SkolavslutningOverlay;
