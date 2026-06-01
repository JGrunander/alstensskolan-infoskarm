import { useEffect, useState } from "react";
import birkaAsset from "@/assets/birka-vikingadagen.png.asset.json";

// Overlay: visa Birka-bilden i 15 sekunder, dölj i 20 sekunder (visa huvudskärmen).
const IMAGE_MS = 15_000;
const HIDDEN_MS = 20_000;
const FADE_MS = 1200;

const BirkaOverlay = () => {
  const [visible, setVisible] = useState(true);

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
        src={birkaAsset.url}
        alt="Hälsningar från Birka på Vikinga Dagen"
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
