import { useEffect, useState } from "react";
import SeasonSpriteIcon, { getSeasonIconCount } from "@/components/SeasonSpriteIcon";

type Season = "winter" | "spring" | "summer" | "autumn";

// Bestäm årstid baserat på månad
const getSeason = (month: number): Season => {
  if (month >= 11 || month <= 1) return "winter";
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 8) return "summer";
  return "autumn";
};

// Gradienter per säsong
const seasonGradients: Record<Season, string[]> = {
  winter: [
    "from-sky-200 via-blue-300 to-indigo-400",
    "from-cyan-200 via-sky-300 to-blue-500",
    "from-slate-200 via-blue-200 to-indigo-300",
    "from-blue-300 via-indigo-400 to-purple-500",
  ],
  spring: [
    "from-pink-300 via-rose-300 to-green-400",
    "from-lime-300 via-emerald-400 to-cyan-400",
    "from-yellow-200 via-pink-300 to-rose-400",
    "from-green-300 via-lime-300 to-yellow-300",
  ],
  summer: [
    "from-yellow-300 via-orange-400 to-red-500",
    "from-cyan-300 via-sky-400 to-blue-500",
    "from-lime-300 via-green-400 to-emerald-500",
    "from-orange-300 via-amber-400 to-yellow-500",
  ],
  autumn: [
    "from-orange-400 via-amber-500 to-yellow-600",
    "from-red-400 via-orange-500 to-amber-600",
    "from-amber-400 via-yellow-500 to-orange-600",
    "from-rose-400 via-red-500 to-orange-600",
  ],
};

const seasonTextShadows: Record<Season, string> = {
  winter: "drop-shadow-[0_2px_12px_rgba(147,197,253,0.7)]",
  spring: "drop-shadow-[0_2px_12px_rgba(134,239,172,0.6)]",
  summer: "drop-shadow-[0_2px_12px_rgba(251,191,36,0.6)]",
  autumn: "drop-shadow-[0_2px_12px_rgba(251,146,60,0.6)]",
};

// TEST MODE - visa alltid tills manuellt avstängd
const TEST_MODE = false;

// Check if it's Easter break (April 2, 2026 from 01:00 through the day)
const isEasterBreak = (): boolean => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed, April = 3
  const day = now.getDate();
  const hour = now.getHours();
  
  // April 2, 2026 from 01:00 through April 6 (Annandag Påsk)
  if (year === 2026 && month === 3) {
    if (day === 2 && hour >= 1) return true;
    if (day >= 3 && day <= 6) return true;
  }
  return false;
};

// Easter-specific gradients
const easterGradients = [
  "from-yellow-300 via-pink-300 to-purple-400",
  "from-green-300 via-yellow-300 to-pink-400",
  "from-purple-300 via-pink-300 to-yellow-300",
  "from-amber-300 via-rose-400 to-violet-400",
];

const WeekendGreeting = () => {
  const [showMessage, setShowMessage] = useState(TEST_MODE);
  const [season, setSeason] = useState<Season>("winter");
  const [gradientIndex, setGradientIndex] = useState(0);
  const [leftIconIndices, setLeftIconIndices] = useState<number[]>([0, 1]);
  const [rightIconIndices, setRightIconIndices] = useState<number[]>([2, 3]);
  const [textAnimClass, setTextAnimClass] = useState("animate-bounce-slow");
  const [isEaster, setIsEaster] = useState(isEasterBreak());

  // Shuffle icons helper - now uses indices
  const shuffleIcons = (currentSeason: Season) => {
    const count = getSeasonIconCount(currentSeason);
    const indices = Array.from({ length: count }, (_, i) => i);
    const shuffled = indices.sort(() => Math.random() - 0.5);
    setLeftIconIndices([shuffled[0], shuffled[1]]);
    setRightIconIndices([shuffled[2], shuffled[3]]);
  };

  // Rotate text animation
  const rotateTextAnim = () => {
    const anims = ["animate-bounce-slow", "animate-pulse", "animate-shimmer", "animate-wiggle"];
    setTextAnimClass(prev => {
      const idx = anims.indexOf(prev);
      return anims[(idx + 1) % anims.length];
    });
  };

  // Rotate gradient
  const rotateGradient = (currentSeason: Season) => {
    setGradientIndex(prev => (prev + 1) % seasonGradients[currentSeason].length);
  };

  useEffect(() => {
    const now = new Date();
    const currentSeason = getSeason(now.getMonth());
    setSeason(currentSeason);
    shuffleIcons(currentSeason);

    if (TEST_MODE) {
      return;
    }

    const checkVisibility = () => {
      const now = new Date();
      const dayOfWeek = now.getDay();
      const hour = now.getHours();

      // Easter break: text shows from 14:00 on April 2 (like normal weekend rules)
      const easter = isEasterBreak();
      setIsEaster(easter);

      if (easter) {
        // On Skärtorsdagen (April 2), show from 14:00 like a normal Friday
        const day = now.getDate();
        if (day === 2) {
          setShowMessage(hour >= 14);
        } else {
          // April 3-6: always show
          setShowMessage(true);
        }
        return;
      }

      let shouldShow = false;
      if (dayOfWeek === 5 && hour >= 14) shouldShow = true;
      else if (dayOfWeek === 6) shouldShow = true;
      else if (dayOfWeek === 0 && hour < 23) shouldShow = true;

      setShowMessage(shouldShow);
    };

    checkVisibility();
    const checkInterval = setInterval(checkVisibility, 10 * 60 * 1000);

    // Byt ikoner var 8:e sekund
    const iconInterval = setInterval(() => shuffleIcons(currentSeason), 8000);
    
    // Byt text-animation var 6:e sekund
    const textAnimInterval = setInterval(rotateTextAnim, 6000);
    
    // Byt gradient var 10:e sekund
    const gradientInterval = setInterval(() => rotateGradient(currentSeason), 10000);

    return () => {
      clearInterval(checkInterval);
      clearInterval(iconInterval);
      clearInterval(textAnimInterval);
      clearInterval(gradientInterval);
    };
  }, []);

  if (!showMessage) return null;

  const activeGradients = isEaster ? easterGradients : seasonGradients[season];
  const gradient = activeGradients[gradientIndex % activeGradients.length];
  const textShadow = isEaster 
    ? "drop-shadow-[0_2px_12px_rgba(250,204,21,0.7)]" 
    : seasonTextShadows[season];

  // Animerade bokstäver
  const text = isEaster ? "Trevligt Påsklov!" : "Trevlig helg!";
  const letters = text.split("");

  return (
    <div className="relative mb-2 text-left -ml-2 overflow-visible" style={{ marginTop: '12mm' }}>
      <div className="flex items-center gap-5 text-5xl md:text-6xl lg:text-7xl 2xl:text-8xl overflow-visible">
        {/* Vänster ikoner - döljs tills vårtemat är klart */}

        {/* Animerad text med individuella bokstäver */}
        <span className="flex">
          {letters.map((letter, i) => (
            <span
              key={i}
              className={`
                font-black 
                uppercase
                tracking-wider
                leading-[1.1]
                text-transparent 
                bg-clip-text 
                bg-gradient-to-r 
                ${gradient}
                ${textShadow}
                transition-all duration-500
              `}
              style={{
                animation: `${
                  i % 4 === 0 ? "bounce-slow 2s ease-in-out infinite" :
                  i % 4 === 1 ? "wiggle 1.2s ease-in-out infinite" :
                  i % 4 === 2 ? "shimmer 2s ease-in-out infinite" :
                  "pulse 2s ease-in-out infinite"
                }`,
                animationDelay: `${i * 0.08}s`,
              }}
            >
              {letter === " " ? "\u00A0" : letter}
            </span>
          ))}
        </span>

        {/* Höger ikoner - döljs tills vårtemat är klart */}
      </div>
    </div>
  );
};

export default WeekendGreeting;
