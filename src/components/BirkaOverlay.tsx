import { useEffect, useState } from "react";
import alstensdagAsset from "@/assets/alstensdag-onsdag-v2.png.asset.json";

// Overlay: visa bild i 15 sekunder, dölj i 20 sekunder (visa huvudskärmen).
const IMAGE_MS = 15_000;
const HIDDEN_MS = 20_000;
const FADE_MS = 1200;

const BirkaOverlay = () => {
  const [visible, setVisible] = useState(true);
  const src = alstensdagAsset.url;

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

