import veckansDjurAsset from "@/assets/veckans-djur-v3.png.asset.json";
import { getTvId } from "@/lib/tvId";

interface VeckansDjurOverlayProps {
  visible: boolean;
}

// Visas ENDAST på TV 3. Bilden fyller skärmen i 16:9-format och tonas in/ut
// beroende på visible-prop från rotationen i Index.tsx.
const VeckansDjurOverlay = ({ visible }: VeckansDjurOverlayProps) => {
  if (getTvId() !== 3) return null;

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
          src={veckansDjurAsset.url}
          alt="Vi har nu börjat med veckans Djur/Insekt!"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>
    </div>
  );
};

export default VeckansDjurOverlay;
