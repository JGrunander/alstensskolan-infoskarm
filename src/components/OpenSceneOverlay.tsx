import oppenScenAsset from "@/assets/oppen-scen.png.asset.json";
import DigitalClock from "@/components/DigitalClock";
import { getTvId } from "@/lib/tvId";
import { useImageReady } from "@/hooks/use-image-ready";

interface OpenSceneOverlayProps {
  visible: boolean;
}

// Fullscreen overlay for the "Öppen Scen" poster.
// Rendered on all TV screens; visibility is controlled by the dashboard
// rotation timer in Index.tsx.
const OpenSceneOverlay = ({ visible }: OpenSceneOverlayProps) => {
  const ready = useImageReady(oppenScenAsset.url);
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
          src={oppenScenAsset.url}
          alt="Skolan har öppen scen"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {(getTvId() === 1 || getTvId() === 2) && (
          <DigitalClock size="large" className="bottom-4 right-4" />
        )}
      </div>
    </div>
  );
};

export default OpenSceneOverlay;
