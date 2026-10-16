import cykeldagAsset from "@/assets/cykeldag-4orna.png.asset.json";
import DigitalClock from "@/components/DigitalClock";
import { useImageReady } from "@/hooks/use-image-ready";

interface CykeldagOverlayProps {
  visible: boolean;
}

// Helskärmsoverlay för "4:ornas Cykeldag". Visas på TV 1 & 2 och styrs av
// rotationstimern i Index.tsx (25 s infoskärm / 20 s bild).
const CykeldagOverlay = ({ visible }: CykeldagOverlayProps) => {
  const ready = useImageReady(cykeldagAsset.url);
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
          src={cykeldagAsset.url}
          alt="4:ornas Cykeldag"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <DigitalClock
          size="large"
          className="bottom-4 left-1/2 bg-black/40"
          style={{ transform: "translateX(calc(-50% - 2cm)) translateY(1cm)" }}
        />
      </div>
    </div>
  );
};

export default CykeldagOverlay;
