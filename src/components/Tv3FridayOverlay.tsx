import { useEffect, useState } from "react";
import { getTvId } from "@/lib/tvId";
import australienImg from "@/assets/veckans-land-australien.png";

// Visas endast på TV3 mellan fredag 13:00 och lördag 08:00.
// Växlar: bild i 15s, dold (huvudvyn syns) i 20s, mjuk crossfade.
// Efter lördag 08:00 visas inte bilden mer.
const IMAGE_MS = 15_000;
const HIDDEN_MS = 20_000;
const FADE_MS = 1200;

const isWithinWindow = (now: Date): boolean => {
  const day = now.getDay(); // 0=sön, 5=fre, 6=lör
  const hour = now.getHours();
  // Tillfälligt: visa redan nu på TV3 fram till lördag 08:00
  if (day >= 1 && day <= 5) return true; // mån-fre hela dagen
  if (day === 6 && hour < 8) return true;
  return false;
};

const Tv3FridayOverlay = () => {
  const [enabled, setEnabled] = useState(() => isWithinWindow(new Date()));
  const [visible, setVisible] = useState(false);

  // Re-check tidsfönster varje minut
  useEffect(() => {
    const id = setInterval(() => setEnabled(isWithinWindow(new Date())), 60_000);
    return () => clearInterval(id);
  }, []);

  // Växla bild/dold när vi är aktiva
  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const cycle = (showImage: boolean) => {
      setVisible(showImage);
      timer = setTimeout(() => cycle(!showImage), showImage ? IMAGE_MS : HIDDEN_MS);
    };
    cycle(true);
    return () => clearTimeout(timer);
  }, [enabled]);

  if (getTvId() !== 3) return null;
  if (!enabled) return null;

  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-none"
      style={{
        opacity: visible ? 1 : 0,
        transition: `opacity ${FADE_MS}ms ease-in-out`,
      }}
    >
      <img
        src={australienImg}
        alt="Veckans land - Australien"
        className="w-full h-full object-cover"
      />
    </div>
  );
};

export default Tv3FridayOverlay;
