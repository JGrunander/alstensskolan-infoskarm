import { useEffect, useState } from "react";
import { getTvId } from "@/lib/tvId";
import australienImg from "@/assets/veckans-land-australien.png";
import birkaImg from "@/assets/birka-vikingadagen.png";

// Overlay på TV3: roterar mellan Veckans land (Australien) och Birka-bilden.
// 15s bild, 20s dold huvudvy. Birka visas med rubrik.
const IMAGE_MS = 15_000;
const HIDDEN_MS = 20_000;
const FADE_MS = 1200;

type Slide = "australien" | "birka" | "hidden";

const isAustralienActive = (now: Date): boolean => {
  const day = now.getDay();
  const hour = now.getHours();
  if (day >= 1 && day <= 5) return true;
  if (day === 6 && hour < 8) return true;
  return false;
};

const Tv3FridayOverlay = () => {
  const tvId = getTvId();
  const [now, setNow] = useState(() => new Date());
  const [slide, setSlide] = useState<Slide>("hidden");

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const active = tvId === 3 && isAustralienActive(now);

  useEffect(() => {
    if (!active) {
      setSlide("hidden");
      return;
    }
    const sequence: Slide[] = ["australien", "birka", "hidden"];
    let idx = 0;
    setSlide(sequence[idx]);
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      idx = (idx + 1) % sequence.length;
      const next = sequence[idx];
      setSlide(next);
      timer = setTimeout(tick, next === "hidden" ? HIDDEN_MS : IMAGE_MS);
    };
    timer = setTimeout(tick, IMAGE_MS);
    return () => clearTimeout(timer);
  }, [active]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 z-[70] pointer-events-none">
      <img
        src={australienImg}
        alt="Veckans land - Australien"
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          opacity: slide === "australien" ? 1 : 0,
          transition: `opacity ${FADE_MS}ms ease-in-out`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          opacity: slide === "birka" ? 1 : 0,
          transition: `opacity ${FADE_MS}ms ease-in-out`,
        }}
      >
        <img
          src={birkaImg}
          alt="Bild från Birka på Vikingadagen igår"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-x-0 top-0 flex justify-center pt-[4vh]">
          <h1
            className="px-[3vw] py-[1.5vh] text-center font-bold tracking-wide uppercase"
            style={{
              fontFamily: "'Cinzel', 'Times New Roman', serif",
              fontSize: "clamp(2.5rem, 5.5vw, 7rem)",
              lineHeight: 1.05,
              color: "#f4e3b2",
              textShadow:
                "0 0 18px rgba(0,0,0,0.85), 0 4px 24px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,1)",
              letterSpacing: "0.08em",
              background:
                "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 70%, rgba(0,0,0,0) 100%)",
              borderRadius: "0.75vw",
            }}
          >
            Bild från Birka på Vikingadagen igår
          </h1>
        </div>
      </div>
    </div>
  );
};

export default Tv3FridayOverlay;
