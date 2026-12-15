import DigitalClock from "@/components/DigitalClock";
import { useImageReady } from "@/hooks/use-image-ready";
import "./ChristmasBreakOverlay.css";

const POSTER_URL = "/images/jullov-2026.webp";

/** Bilden förladdas. En snövit, cirkelformad övergång rullar ut
 * från nedre vänster som en snöboll när bilden visas och stängs.
 */
const ChristmasBreakOverlay = ({ visible }: { visible: boolean }) => {
  const ready = useImageReady(POSTER_URL);
  const showing = visible && ready;
  return (
    <div className="christmas-break-overlay" data-showing={showing} aria-hidden={!showing}>
      <div className="christmas-break-snow" />
      <div className="christmas-break-picture">
        <div className="christmas-break-frame">
          <img src={POSTER_URL} alt="God jul! Ha ett fint jullov!" />
          <DigitalClock size="large" className="top-[2%] right-[2%]" style={{ fontSize: "2.9cqw", lineHeight: 1.1, transformOrigin: "top right" }} />
        </div>
      </div>
    </div>
  );
};
export default ChristmasBreakOverlay;
