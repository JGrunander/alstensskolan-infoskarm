import { useEffect, useState } from "react";
import DigitalClock from "@/components/DigitalClock";
import fritidsMandag from "@/assets/fritids-mandag.png.asset.json";
import fritidsTisdag from "@/assets/fritids-tisdag.png.asset.json";
import fritidsOnsdag from "@/assets/fritids-onsdag.png.asset.json";
import fritidsTorsdag from "@/assets/fritids-torsdag.png.asset.json";
import fritidsFredag from "@/assets/fritids-fredag.png.asset.json";
import { getTvId } from "@/lib/tvId";
import { useImageReady } from "@/hooks/use-image-ready";

interface VeckansDjurOverlayProps {
  visible: boolean;
}

// Ligger i public/ och kräver därför ingen genererad .asset.json-fil.
// Behåll äldre djurbilder (inklusive renen) i bildarkivet.
const ringduva = { url: "/veckans-djur-insekt/veckans-djur-ringduva.png" } as const;

const DAY_IMAGES = {
  1: { image: fritidsMandag, alt: "Fritidsschema – måndag" },
  2: { image: fritidsTisdag, alt: "Fritidsschema – tisdag" },
  3: { image: fritidsOnsdag, alt: "Fritidsschema – onsdag" },
  4: { image: fritidsTorsdag, alt: "Fritidsschema – torsdag" },
  5: { image: fritidsFredag, alt: "Fritidsschema – fredag" },
} as const;

// Samma veckoschema som före uppdateringen: fre 13:00 till sön 23:59
// (bytet sker vid 23:59:00). Tiden avläses i skärmens lokala tidszon.
const isVeckansDjurActive = (now: Date): boolean => {
  const day = now.getDay();
  const hour = now.getHours();
  if (day === 5 && hour >= 13) return true;
  if (day === 6) return true;
  if (day === 0 && (hour < 23 || (hour === 23 && now.getMinutes() < 59))) return true;
  return false;
};

// Ordinarie fritidsschemabild växlar kl. 06:00 på vardagar.
const getDayImage = (now: Date) => {
  const day = now.getDay();
  const beforeSwitch = now.getHours() < 6;

  if (isVeckansDjurActive(now)) return { image: ringduva, alt: "Veckans djur/insekt – Ringduva" };
  if (day === 0 || day === 6) return DAY_IMAGES[1];
  if (day === 1 && beforeSwitch) return DAY_IMAGES[5];
  if (beforeSwitch) return DAY_IMAGES[(day - 1) as 1 | 2 | 3 | 4];
  return DAY_IMAGES[day as 1 | 2 | 3 | 4 | 5];
};

// TV3 växlar mellan huvudskärm 25 s och fritids-/djurbild 20 s.
// Rotationen styrs fortfarande av Index.tsx – ändra inte den där.
const VeckansDjurOverlay = ({ visible }: VeckansDjurOverlayProps) => {
  // Uppdatera bildvalet vid schemagränser även utan omrendering av Index.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const { image, alt } = getDayImage(now);
  const ready = useImageReady(image.url);
  if (getTvId() !== 3) return null;

  const isFritidsSchema = !isVeckansDjurActive(now);
  // Höstlov vecka 44, endast 2026. Återgå automatiskt vecka 45.
  // Svenska midnätter anges uttryckligen så skärmens tidszon inte flyttar pausen.
  const fritidsPaused = now.getTime() >= Date.parse("2026-10-26T00:00:00+01:00")
    && now.getTime() < Date.parse("2026-11-02T00:00:00+01:00");
  // Huvudskärmen ligger kvar bakom; veckans djur behåller sin ordinarie visning.
  if (isFritidsSchema && fritidsPaused) return null;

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
          src={image.url}
          alt={alt}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <DigitalClock
          size="large"
          // Fritidsschema: 20 % större, förankrad uppe till vänster.
          // Ringduva: uppe till höger i den mörkgröna toppremsan, utan att täcka fakta.
          className={isFritidsSchema ? "top-4 left-4" : "top-2 right-4"}
          // DigitalClock använder inline transform; skala därför via style,
          // INTE med Tailwind-klassen scale-*, som annars skulle skrivas över.
          style={isFritidsSchema ? {
            transform: "scale(1.2)",
            transformOrigin: "top left",
          } : {
            transform: "scale(0.84)",
            transformOrigin: "top right",
          }}
        />
      </div>
    </div>
  );
};

export default VeckansDjurOverlay;
