import { Hand } from "lucide-react";
import DigitalClock from "@/components/DigitalClock";
import fritidsMandag from "@/assets/fritids-mandag.png.asset.json";
import fritidsTisdag from "@/assets/fritids-tisdag.png.asset.json";
import fritidsOnsdag from "@/assets/fritids-onsdag.png.asset.json";
import fritidsTorsdag from "@/assets/fritids-torsdag.png.asset.json";
import fritidsFredag from "@/assets/fritids-fredag.png.asset.json";
import igelkott from "@/assets/veckans-djur-forskoleklass/veckans-djur-igelkott.png.asset.json";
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

// Veckans djur/insekt (igelkotten) ersätter fritidsschemat fredag 14:00
// till lördag 06:00. Därefter är bilden borttagen (ligger arkiverad i
// mappen veckans-djur-forskoleklass).
const isIgelkottActive = (now: Date): boolean => {
  const day = now.getDay();
  const hour = now.getHours();
  if (day === 5 && hour >= 14) return true;
  if (day === 6 && hour < 6) return true;
  return false;
};

// Väljer rätt dagsbild. Bytet sker kl. 06:00 varje morgon, dvs. före 06:00
// på måndag visas fortfarande fredagsbilden. Helger visar måndagsbilden.
const getDayImage = (now: Date) => {
  const day = now.getDay();
  const beforeSwitch = now.getHours() < 6;

  if (isIgelkottActive(now)) return { image: igelkott, alt: "Veckans djur – Igelkotten" };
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
  const igelkottActive = isIgelkottActive(now);
  const { image, alt } = getDayImage(now);
  // Markeringen gäller fritidsschemabilderna – inte veckans djur.
  const showSignLanguage = !igelkottActive;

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
        {showSignLanguage && (
          <div
            className="absolute z-10 bottom-4 left-4 2xl:bottom-6 2xl:left-6 flex items-center gap-[0.6em] rounded-full bg-black/70 border border-white/20 px-[1.4em] py-[0.55em]"
            style={{ fontSize: "1.4rem" }}
          >
            <Hand className="w-[1.5em] h-[1.5em] text-white/90 shrink-0" />
            <span
              className="font-extrabold text-white tracking-wide"
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              Vi jobbar med teckenspråk
            </span>
          </div>
        )}
        <DigitalClock size="large" className="bottom-4 right-4" />
      </div>
    </div>
  );
};

export default VeckansDjurOverlay;
