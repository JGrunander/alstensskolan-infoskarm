import rastaktiviteterAsset from "@/assets/rastaktiviteter-tisdag-onsdag.png.asset.json";
import { useImageReady } from "@/hooks/use-image-ready";

interface RastaktiviteterOverlayProps {
  visible: boolean;
}

// Tillfällig helskärmsbild för rastaktiviteter på TV 1–3.
// Rotation och tidsfönster styrs centralt i Index.tsx.
const RastaktiviteterOverlay = ({ visible }: RastaktiviteterOverlayProps) => {
  const ready = useImageReady(rastaktiviteterAsset.url);
  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-none bg-black flex items-center justify-center transition-opacity ease-in-out"
      style={{
        opacity: visible && ready ? 1 : 0,
        transitionDuration: "1200ms",
      }}
    >
      <div className="relative w-full max-h-screen aspect-video">
        <img
          src={rastaktiviteterAsset.url}
          alt="Rastaktiviteter tisdag och onsdag"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>
    </div>
  );
};

export default RastaktiviteterOverlay;