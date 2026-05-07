import { useEffect, useState } from "react";
import { getTvId } from "@/lib/tvId";
import marockoImage from "@/assets/veckans-land-marocko.png";

// Visas endast på TV 3, från fredag kl 13:00 och resten av fredagen.
// Cyklar: 20 sek huvudvy (osynlig overlay) -> 15 sek bild (overlay synlig).
// Övergången är en mjuk crossfade (1.2 s) med lätt zoom för känsla.

const MAIN_MS = 20000;
const IMAGE_MS = 15000;
const FADE_MS = 1200;

const isFridayAfter13 = (): boolean => {
  const now = new Date();
  return now.getDay() === 5 && now.getHours() >= 13;
};

const Tv3FridayOverlay = () => {
  const [enabled, setEnabled] = useState(getTvId() === 3 && isFridayAfter13());
  const [visible, setVisible] = useState(false);

  // Re-evaluera fönstret varje minut (i fall vi passerar 13:00 / midnatt)
  useEffect(() => {
    if (getTvId() !== 3) return;
    const tick = () => setEnabled(isFridayAfter13());
    const i = setInterval(tick, 60000);
    return () => clearInterval(i);
  }, []);

  // Cykla bild på/av
  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      return;
    }
    const t = setTimeout(() => setVisible((v) => !v), visible ? IMAGE_MS : MAIN_MS);
    return () => clearTimeout(t);
  }, [enabled, visible]);

  if (!enabled) return null;

  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-none bg-black"
      style={{
        opacity: visible ? 1 : 0,
        transition: `opacity ${FADE_MS}ms ease-in-out`,
      }}
    >
      <img
        src={marockoImage}
        alt="Veckans land: Marocko"
        className="w-full h-full object-cover"
        style={{
          transform: visible ? "scale(1)" : "scale(1.04)",
          transition: `transform ${FADE_MS + 400}ms ease-out`,
        }}
      />
    </div>
  );
};

export default Tv3FridayOverlay;
