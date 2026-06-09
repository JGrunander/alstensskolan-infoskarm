import { useEffect, useState } from "react";
import skolavslutningImg from "@/assets/skolavslutning-torsdag.png.asset.json";

// Skolavslutning torsdag 11 juni 2026 — bildspel som startar 05:00
// Bilden visas 20s, infoskärmen visas 20s, växlar hela torsdagen.
const SKOLAVSLUTNING_DAY = { y: 2026, m: 6, d: 11 };
const START_HOUR = 5;
const IMAGE_MS = 20_000;
const HIDDEN_MS = 20_000;
const FADE_MS = 1800;
const EASING = "cubic-bezier(0.65, 0, 0.35, 1)"; // smooth in-out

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
    <>
      <style>{`
        @keyframes skolavsl-kenburns {
          0%   { transform: scale(1.06) translate3d(0, 0, 0); }
          100% { transform: scale(1.14) translate3d(-1.2%, -0.8%, 0); }
        }
      `}</style>
      <div className="fixed inset-0 z-[70] pointer-events-none overflow-hidden">
        {/* Soft white wash that blooms during the crossfade for a clean, elegant feel */}
        <div
          className="absolute inset-0 bg-white"
          style={{
            opacity: visible ? 0 : 0.55,
            transition: `opacity ${FADE_MS}ms ${EASING}`,
          }}
        />
        <img
          src={skolavslutningImg.url}
          alt="Skolavslutning - Tack för ett fantastiskt läsår"
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "scale(1)" : "scale(1.04)",
            filter: visible ? "blur(0px)" : "blur(8px)",
            transition: `opacity ${FADE_MS}ms ${EASING}, transform ${FADE_MS}ms ${EASING}, filter ${FADE_MS}ms ${EASING}`,
            animation: visible
              ? `skolavsl-kenburns ${IMAGE_MS + FADE_MS}ms ${EASING} both`
              : "none",
            transformOrigin: "center center",
          }}
        />
        {/* Subtle vignette to make the photo feel framed and intentional */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.18) 100%)",
            opacity: visible ? 1 : 0,
            transition: `opacity ${FADE_MS}ms ${EASING}`,
          }}
        />
      </div>
    </>
  );
};

export default SkolavslutningOverlay;
