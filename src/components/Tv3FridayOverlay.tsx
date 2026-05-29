import { useEffect, useState } from "react";
import { getTvId } from "@/lib/tvId";
import australienImg from "@/assets/veckans-land-australien.png";
import birkaImg from "@/assets/birka-vikingadagen.png";

// Overlay-bilder över huvudvyn.
// - TV1 & TV2: visar endast Birka-bilden (15s synlig, 20s dold), fram till söndag 20:00.
// - TV3: roterar Veckans land (Australien) 15s -> Birka 15s -> dold 20s.
//   Australien fortsätter visas även efter söndag; Birka tas bort efter söndag 20:00.
const IMAGE_MS = 15_000;
const HIDDEN_MS = 20_000;
const FADE_MS = 1200;

// Birka visas mån-lör hela dagen och söndag fram till 20:00
const isBirkaActive = (now: Date): boolean => {
  const day = now.getDay(); // 0=sön ... 6=lör
  if (day === 0) return now.getHours() < 20;
  return true;
};

// Australien (TV3): visas mån-fre hela dagen och lör innan 08:00 (befintlig regel)
const isAustralienActive = (now: Date): boolean => {
  const day = now.getDay();
  const hour = now.getHours();
  if (day >= 1 && day <= 5) return true;
  if (day === 6 && hour < 8) return true;
  return false;
};

type Slide = "australien" | "birka" | "hidden";

const Tv3FridayOverlay = () => {
  const tvId = getTvId();
  const [now, setNow] = useState(() => new Date());
  const [slide, setSlide] = useState<Slide>("hidden");

  // Tick varje minut för att uppdatera aktiva fönster
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const birkaOn = isBirkaActive(now);
  const australienOn = tvId === 3 && isAustralienActive(now);

  // Bygg rotationssekvens
  useEffect(() => {
    const sequence: Slide[] = [];
    if (tvId === 3) {
      if (australienOn) sequence.push("australien");
      if (birkaOn) sequence.push("birka");
      sequence.push("hidden");
    } else {
      // TV1/TV2: bara Birka + dold
      if (birkaOn) sequence.push("birka");
      sequence.push("hidden");
    }

    // Inget att rotera (bara hidden) -> visa dold
    if (sequence.length <= 1) {
      setSlide("hidden");
      return;
    }

    let i = 0;
    setSlide(sequence[0]);
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      i = (i + 1) % sequence.length;
      const next = sequence[i];
      setSlide(next);
      const ms = next === "hidden" ? HIDDEN_MS : IMAGE_MS;
      timer = setTimeout(tick, ms);
    };
    const firstMs = sequence[0] === "hidden" ? HIDDEN_MS : IMAGE_MS;
    timer = setTimeout(tick, firstMs);
    return () => clearTimeout(timer);
  }, [tvId, birkaOn, australienOn]);

  // Om varken Birka eller Australien är aktiv -> rendera inget
  if (!birkaOn && !australienOn) return null;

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
      <img
        src={birkaImg}
        alt="Bild från Birka under Vikingadagen"
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          opacity: slide === "birka" ? 1 : 0,
          transition: `opacity ${FADE_MS}ms ease-in-out`,
        }}
      />
    </div>
  );
};

export default Tv3FridayOverlay;
