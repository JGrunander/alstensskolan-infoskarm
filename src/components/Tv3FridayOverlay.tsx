import { useEffect, useState } from "react";
import { getTvId } from "@/lib/tvId";
import australienImg from "@/assets/veckans-land-australien.png";

// Overlay-bild över huvudvyn på TV3: Veckans land - Australien.
// Visas mån-fre hela dagen och lör innan 08:00. 15s synlig, 20s dold.
const IMAGE_MS = 15_000;
const HIDDEN_MS = 20_000;
const FADE_MS = 1200;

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
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const active = tvId === 3 && isAustralienActive(now);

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
        src={australienImg}
        alt="Veckans land - Australien"
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          opacity: visible ? 1 : 0,
          transition: `opacity ${FADE_MS}ms ease-in-out`,
        }}
      />
    </div>
  );
};

export default Tv3FridayOverlay;
