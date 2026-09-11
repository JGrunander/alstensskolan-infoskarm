import fritidsMandag from "@/assets/fritids-mandag.png.asset.json";
import DigitalClock from "@/components/DigitalClock";
import fritidsTisdag from "@/assets/fritids-tisdag.png.asset.json";
import fritidsOnsdag from "@/assets/fritids-onsdag.png.asset.json";
import fritidsTorsdag from "@/assets/fritids-torsdag.png.asset.json";
import fritidsFredag from "@/assets/fritids-fredag.png.asset.json";
import veckansDjur from "@/assets/veckans-djur-spindel.png.asset.json";
import veckansDjurMyra from "@/assets/veckans-djur-myra.png.asset.json";
import { getTvId } from "@/lib/tvId";

// Fritids-veckoplaneringen startar måndag 7 september 2026 kl 06:00.
// Tills dess fortsätter djurbilden att visas på TV 3.
const FRITIDS_WEEK_START = new Date(2026, 8, 7, 6, 0, 0);

interface VeckansDjurOverlayProps {
  visible: boolean;
}

// Veckans planering-bilderna är tillfälligt utbytta mot Veckans Djur-bilden
// (myran). Originalbilderna finns kvar och kan återaktiveras.
const DAY_IMAGES = {
  1: { image: veckansDjurMyra, alt: "Veckans Djur/insekt – myra" },
  2: { image: veckansDjurMyra, alt: "Veckans Djur/insekt – myra" },
  3: { image: veckansDjurMyra, alt: "Veckans Djur/insekt – myra" },
  4: { image: veckansDjurMyra, alt: "Veckans Djur/insekt – myra" },
  5: { image: veckansDjurMyra, alt: "Veckans Djur/insekt – myra" },
} as const;

// Väljer rätt dagsbild. Bytet sker kl. 06:00 varje morgon, dvs. före 06:00
// på måndag visas fortfarande fredagsbilden. Helger visar måndagsbilden.
const getDayImage = (now: Date) => {
  const day = now.getDay();
  const beforeSwitch = now.getHours() < 6;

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
  const showFritidsSchedule = now >= FRITIDS_WEEK_START;

  const { image, alt } = showFritidsSchedule
    ? getDayImage(now)
    : { image: veckansDjur, alt: "Veckans djur – spindel" };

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
        {showFritidsSchedule && (
          <DigitalClock size="large" className="top-4 left-4" />
        )}
      </div>
    </div>
  );
};

export default VeckansDjurOverlay;
