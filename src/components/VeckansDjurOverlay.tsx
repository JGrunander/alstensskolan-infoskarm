import { useState, useEffect } from "react";
import fritidsMandag from "@/assets/fritids-mandag.png.asset.json";
import fritidsTisdag from "@/assets/fritids-tisdag.png.asset.json";
import fritidsOnsdag from "@/assets/fritids-onsdag.png.asset.json";
import fritidsTorsdag from "@/assets/fritids-torsdag.png.asset.json";
import fritidsFredag from "@/assets/fritids-fredag.png.asset.json";
import veckansDjur from "@/assets/veckans-djur-spindel.png.asset.json";
import { getTvId } from "@/lib/tvId";

// Fritids-veckoplaneringen startar måndag 7 september 2026 kl 06:00.
// Tills dess fortsätter djurbilden att visas på TV 3.
const FRITIDS_WEEK_START = new Date(2026, 8, 7, 6, 0, 0);

interface VeckansDjurOverlayProps {
  visible: boolean;
}

const DAY_IMAGES = {
  1: { image: fritidsMandag, alt: "Fritids veckoplanering – måndag" },
  2: { image: fritidsTisdag, alt: "Fritids veckoplanering – tisdag" },
  3: { image: fritidsOnsdag, alt: "Fritids veckoplanering – onsdag" },
  4: { image: fritidsTorsdag, alt: "Fritids veckoplanering – torsdag" },
  5: { image: fritidsFredag, alt: "Fritids veckoplanering – fredag" },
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

// Digital klocka som visas uppe i vänstra hörnet under fritids-schemat.
const DigitalClock = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatted = time.toLocaleTimeString("sv-SE", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div
      className="absolute top-4 left-4 z-10 px-4 py-2 rounded-lg bg-black/70 border border-white/20"
      style={{ transform: "translateZ(0)" }}
    >
      <p
        className="text-4xl md:text-5xl 2xl:text-6xl font-bold text-white tabular-nums tracking-wider"
        style={{
          fontFamily: '"Segment7", "DS-Digital", "DSEG7 Classic", monospace',
          textShadow: "0 0 10px rgba(255,255,255,0.5), 0 0 20px rgba(255,255,255,0.3)",
        }}
      >
        {formatted}
      </p>
    </div>
  );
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
        {showFritidsSchedule && <DigitalClock />}
      </div>
    </div>
  );
};

export default VeckansDjurOverlay;
