import { useEffect, useState } from "react";
import veckansDjurAsset from "@/assets/veckans-djur-v2.png.asset.json";
import { getTvId } from "@/lib/tvId";

// Visas ENDAST på TV 3: bilden "Veckans Djur/Insekt" visas i 20 sekunder,
// därefter infoskärmen i 25 sekunder, med mjuk crossfade.
const IMAGE_MS = 20_000;
const DASHBOARD_MS = 25_000;
const FADE_MS = 1200;

const VeckansDjurOverlay = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (getTvId() !== 3) return;
    setVisible(true);
    let timer: ReturnType<typeof setTimeout>;
    const tick = (showing: boolean) => {
      const next = !showing;
      setVisible(next);
      timer = setTimeout(() => tick(next), next ? IMAGE_MS : DASHBOARD_MS);
    };
    timer = setTimeout(() => tick(true), IMAGE_MS);
    return () => clearTimeout(timer);
  }, []);

  if (getTvId() !== 3) return null;

  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-none bg-black flex items-center justify-center transition-opacity ease-in-out"
      style={{
        opacity: visible ? 1 : 0,
        transitionDuration: `${FADE_MS}ms`,
      }}
    >
      <div className="relative w-full max-h-screen aspect-video">
        <img
          src={veckansDjurAsset.url}
          alt="Vi har nu börjat med veckans Djur/Insekt!"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>
    </div>
  );
};

export default VeckansDjurOverlay;
