import DigitalClock from "@/components/DigitalClock";
import fritidsMandag from "@/assets/fritids-mandag.png.asset.json";
import fritidsTisdag from "@/assets/fritids-tisdag.png.asset.json";
import fritidsOnsdag from "@/assets/fritids-onsdag.png.asset.json";
import fritidsTorsdag from "@/assets/fritids-torsdag.png.asset.json";
import fritidsFredag from "@/assets/fritids-fredag.png.asset.json";
import groda from "@/assets/veckans-djur-insekt/veckans-djur-groda.png.asset.json";
import { getTvId } from "@/lib/tvId";

interface VeckansDjurOverlayProps {
  visible: boolean;
}

// Veckans fritidsschema för TV 3 – en bild per skoldag.
const DAY_IMAGES = {
  1: { image: fritidsMandag, alt: "Fritidsschema – måndag" },
  2: { image: fritidsTisdag, alt: "Fritidsschema – tisdag" },
  3: { image: fritidsOnsdag, alt: "Fritidsschema – onsdag" },
  4: { image: fritidsTorsdag, alt: "Fritidsschema – torsdag" },
  5: { image: fritidsFredag, alt: "Fritidsschema – fredag" },
} as const;

// Veckans djur/insekt (grodan) ersätter fritidsschemabilden på TV 3
// från fredag 13:00 till söndag 23:59, då infoskärmen/fritidsschemat
// tar över igen. Tidigare bilder ligger arkiverade i samma bildsamling.
const isVeckansDjurActive = (now: Date): boolean => {
  const day = now.getDay();
  const hour = now.getHours();
  if (day === 5 && hour >= 13) return true;
  if (day === 6) return true;
  if (day === 0 && (hour < 23 || (hour === 23 && now.getMinutes() < 59))) return true;
  return false;
};

// Väljer rätt dagsbild. Bytet sker kl. 06:00 varje morgon, dvs. före 06:00
// på måndag visas fortfarande fredagsbilden. Helger visar måndagsbilden.
const getDayImage = (now: Date) => {
  const day = now.getDay();
  const beforeSwitch = now.getHours() < 6;

  if (isVeckansDjurActive(now)) return { image: groda, alt: "Veckans djur/insekt – Groda" };
  if (day === 0 || day === 6) return DAY_IMAGES[1];
  if (day === 1 && beforeSwitch) return DAY_IMAGES[5];
  if (beforeSwitch) return DAY_IMAGES[(day - 1) as 1 | 2 | 3 | 4];
  return DAY_IMAGES[day as 1 | 2 | 3 | 4 | 5];
};


// Visas ENDAST på TV 3. Bilden fyller skärmen i 16:9-format och tonas in/ut
// beroende på visible-prop från rotationen i Index.tsx.
const VeckansDjurOverlay = ({ visible }: VeckansDjurOverlayProps) => {
  if (getTvId() !== 3) return null;

  const now = new Date();
  const { image, alt } = getDayImage(now);
  const isFritidsSchema = !isVeckansDjurActive(now);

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
        <DigitalClock
          size="large"
          className={isFritidsSchema ? "top-4 left-4" : "bottom-4 right-4"}
        />
      </div>
    </div>
  );
};

export default VeckansDjurOverlay;
