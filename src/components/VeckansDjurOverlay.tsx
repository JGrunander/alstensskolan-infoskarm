import veckansDjurAsset from "@/assets/veckans-djur-v3.png.asset.json";
import mandagarFotbollAsset from "@/assets/mandagar-fotboll.png.asset.json";
import { getTvId } from "@/lib/tvId";

interface VeckansDjurOverlayProps {
  visible: boolean;
}

// Från måndag 7 september 2026 kl. 07:00 byts djurbilden mot fotbollsbilden.
// Bilden tas bort igen måndag 7 september 2026 kl. 23:00.
const SWITCH_AT = new Date(2026, 8, 7, 7, 0, 0);
const END_AT = new Date(2026, 8, 7, 23, 0, 0);

// Visas ENDAST på TV 3. Bilden fyller skärmen i 16:9-format och tonas in/ut
// beroende på visible-prop från rotationen i Index.tsx.
const VeckansDjurOverlay = ({ visible }: VeckansDjurOverlayProps) => {
  if (getTvId() !== 3) return null;

  const now = new Date();
  const showFotboll = now >= SWITCH_AT && now < END_AT;
  const image = showFotboll ? mandagarFotbollAsset : veckansDjurAsset;
  const alt = showFotboll
    ? "Måndagar ute till 15:20 – fotboll"
    : "Vi har nu börjat med veckans Djur/Insekt!";

  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-none bg-black flex items-center justify-center transition-opacity ease-in-out"
      style={{
        opacity: visible ? 1 : 0,
        transitionDuration: "1200ms",
      }}
    >
      <div className="relative w-full max-h-screen aspect-video">
        <img
          src={image.url}
          alt={alt}
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>
    </div>
  );
};



export default VeckansDjurOverlay;
