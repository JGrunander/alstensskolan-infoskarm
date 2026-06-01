import { useEffect, useState } from "react";
import birkaAsset from "@/assets/birka-vikingadagen.png.asset.json";
import alstensdagAsset from "@/assets/alstensdag-onsdag-v2.png.asset.json";

// Overlay: visa bild i 15 sekunder, dölj i 20 sekunder (visa huvudskärmen).
// Från måndag 1 juni 2026 14:00 till torsdag 4 juni 2026 08:00 visas Ålstensdag-bilden istället.
const IMAGE_MS = 15_000;
const HIDDEN_MS = 20_000;
const FADE_MS = 1200;

const SWITCH_START = new Date(2026, 5, 1, 14, 0, 0).getTime(); // 1 juni 14:00
const SWITCH_END = new Date(2026, 5, 4, 8, 0, 0).getTime(); // 4 juni 08:00

const useActiveImage = () => {
  const [src, setSrc] = useState(() => {
    const now = Date.now();
    return now >= SWITCH_START && now < SWITCH_END ? alstensdagAsset.url : birkaAsset.url;
  });

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      setSrc(now >= SWITCH_START && now < SWITCH_END ? alstensdagAsset.url : birkaAsset.url);
    };
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  return src;
};

const BirkaOverlay = () => {
  const [visible, setVisible] = useState(true);
  const src = useActiveImage();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = (showing: boolean) => {
      const next = !showing;
      setVisible(next);
      timer = setTimeout(() => tick(next), next ? IMAGE_MS : HIDDEN_MS);
    };
    timer = setTimeout(() => tick(true), IMAGE_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-[70] pointer-events-none">
      <img
        src={src}
        alt="Ålstensskolans dag"
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          opacity: visible ? 1 : 0,
          transition: `opacity ${FADE_MS}ms ease-in-out`,
        }}
      />
    </div>
  );
};

export default BirkaOverlay;
