import { useEffect, useState } from "react";
import WeekendIcon, { type WeekendIconName } from "@/components/WeekendIcon";

interface WeekendTheme {
  gradient: string;
  decorations: WeekendIconName[];
  animation: string;
  textShadow: string;
}

type Season = "winter" | "spring" | "summer" | "autumn";

// Bestäm årstid baserat på månad (svenskt klimat)
const getSeason = (month: number): Season => {
  if (month >= 11 || month <= 2) return "winter";  // Nov, Dec, Jan, Feb
  if (month >= 3 && month <= 5) return "spring";   // Mar, Apr, Maj
  if (month >= 6 && month <= 8) return "summer";   // Jun, Jul, Aug
  return "autumn";                                  // Sep, Okt
};

// Säsongsbaserade teman
const seasonalThemes: Record<Season, WeekendTheme[]> = {
  winter: [
    {
      gradient: "from-sky-200 via-blue-300 to-indigo-400",
      decorations: ["snowflake", "snowman", "mittens", "sled", "hotcocoa"],
      animation: "animate-shimmer",
      textShadow: "drop-shadow-[0_2px_10px_rgba(147,197,253,0.6)]",
    },
    {
      gradient: "from-cyan-200 via-sky-300 to-blue-500",
      decorations: ["snowman", "snowflake", "hotcocoa", "mittens", "star"],
      animation: "animate-pulse",
      textShadow: "drop-shadow-[0_2px_10px_rgba(56,189,248,0.5)]",
    },
    {
      gradient: "from-slate-200 via-blue-200 to-indigo-300",
      decorations: ["mittens", "sled", "snowflake", "snowman", "sparkle"],
      animation: "animate-bounce-slow",
      textShadow: "drop-shadow-[0_2px_10px_rgba(165,180,252,0.5)]",
    },
    {
      gradient: "from-blue-300 via-indigo-400 to-purple-500",
      decorations: ["hotcocoa", "snowflake", "star", "snowman", "mittens"],
      animation: "animate-wiggle",
      textShadow: "drop-shadow-[0_2px_10px_rgba(129,140,248,0.5)]",
    },
  ],
  spring: [
    {
      gradient: "from-pink-300 via-rose-400 to-fuchsia-500",
      decorations: ["tulip", "butterfly", "rainbow", "bee", "flower"],
      animation: "animate-bounce-slow",
      textShadow: "drop-shadow-[0_2px_10px_rgba(244,114,182,0.5)]",
    },
    {
      gradient: "from-green-300 via-emerald-400 to-teal-500",
      decorations: ["flower", "chick", "tulip", "butterfly", "rainbow"],
      animation: "animate-pulse",
      textShadow: "drop-shadow-[0_2px_10px_rgba(52,211,153,0.5)]",
    },
    {
      gradient: "from-yellow-300 via-lime-400 to-green-500",
      decorations: ["bee", "tulip", "flower", "chick", "butterfly"],
      animation: "animate-shimmer",
      textShadow: "drop-shadow-[0_2px_10px_rgba(163,230,53,0.5)]",
    },
    {
      gradient: "from-violet-300 via-purple-400 to-fuchsia-500",
      decorations: ["rainbow", "butterfly", "sparkle", "flower", "tulip"],
      animation: "animate-wiggle",
      textShadow: "drop-shadow-[0_2px_10px_rgba(192,132,252,0.5)]",
    },
  ],
  summer: [
    {
      gradient: "from-yellow-300 via-orange-400 to-red-500",
      decorations: ["sun", "icecream", "beachball", "sunglasses", "watermelon"],
      animation: "animate-pulse",
      textShadow: "drop-shadow-[0_2px_10px_rgba(251,191,36,0.5)]",
    },
    {
      gradient: "from-cyan-300 via-sky-400 to-blue-500",
      decorations: ["swimming", "beachball", "sun", "icecream", "sunglasses"],
      animation: "animate-bounce-slow",
      textShadow: "drop-shadow-[0_2px_10px_rgba(56,189,248,0.5)]",
    },
    {
      gradient: "from-lime-300 via-green-400 to-emerald-500",
      decorations: ["watermelon", "sun", "bicycle", "icecream", "football"],
      animation: "animate-shimmer",
      textShadow: "drop-shadow-[0_2px_10px_rgba(132,204,22,0.5)]",
    },
    {
      gradient: "from-orange-300 via-amber-400 to-yellow-500",
      decorations: ["sunglasses", "icecream", "sun", "beachball", "swimming"],
      animation: "animate-wiggle",
      textShadow: "drop-shadow-[0_2px_10px_rgba(251,146,60,0.5)]",
    },
  ],
  autumn: [
    {
      gradient: "from-orange-400 via-amber-500 to-yellow-600",
      decorations: ["leaf", "pumpkin", "mushroom", "acorn", "umbrella"],
      animation: "animate-bounce-slow",
      textShadow: "drop-shadow-[0_2px_10px_rgba(251,146,60,0.5)]",
    },
    {
      gradient: "from-red-400 via-orange-500 to-amber-600",
      decorations: ["pumpkin", "leaf", "acorn", "mushroom", "football"],
      animation: "animate-pulse",
      textShadow: "drop-shadow-[0_2px_10px_rgba(248,113,113,0.5)]",
    },
    {
      gradient: "from-amber-400 via-yellow-500 to-orange-600",
      decorations: ["acorn", "mushroom", "leaf", "pumpkin", "umbrella"],
      animation: "animate-shimmer",
      textShadow: "drop-shadow-[0_2px_10px_rgba(251,191,36,0.5)]",
    },
    {
      gradient: "from-rose-400 via-red-500 to-orange-600",
      decorations: ["umbrella", "leaf", "pumpkin", "basketball", "acorn"],
      animation: "animate-wiggle",
      textShadow: "drop-shadow-[0_2px_10px_rgba(244,63,94,0.5)]",
    },
  ],
};

// TEST MODE: Set to true to force display for 5 minutes (for testing positioning)
const TEST_MODE = false;
const TEST_DURATION_MS = 5 * 60 * 1000; // 5 minutes

const WeekendGreeting = () => {
  const [showMessage, setShowMessage] = useState(TEST_MODE);
  const [theme, setTheme] = useState<WeekendTheme>(seasonalThemes.winter[0]);

  useEffect(() => {
    const getRandomTheme = (): WeekendTheme => {
      const now = new Date();
      const month = now.getMonth(); // 0-11
      const season = getSeason(month);
      const themes = seasonalThemes[season];
      const randomIndex = Math.floor(Math.random() * themes.length);
      return themes[randomIndex];
    };

    // If in test mode, hide after TEST_DURATION_MS
    if (TEST_MODE) {
      setTheme(getRandomTheme());
      
      const timeout = setTimeout(() => {
        setShowMessage(false);
      }, TEST_DURATION_MS);
      
      return () => clearTimeout(timeout);
    }

    const checkWeekendTime = () => {
      const now = new Date();
      const dayOfWeek = now.getDay();
      const hour = now.getHours();

      let shouldShow = false;

      if (dayOfWeek === 5 && hour >= 14) {
        shouldShow = true;
      } else if (dayOfWeek === 6) {
        shouldShow = true;
      } else if (dayOfWeek === 0 && hour < 23) {
        shouldShow = true;
      }

      setShowMessage(shouldShow);

      if (shouldShow) {
        setTheme(getRandomTheme());
      }
    };

    checkWeekendTime();
    const interval = setInterval(checkWeekendTime, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (!showMessage) return null;

  return (
    <div className="relative mb-2 text-left -ml-2 overflow-visible">
      <div className="flex items-center gap-5 text-5xl md:text-6xl lg:text-7xl 2xl:text-8xl overflow-visible">
        {/* Left side decorations - colorful SVG icons (TV-safe) */}
        <span className="flex items-center gap-3 drop-shadow-lg">
          {theme.decorations.slice(0, 2).map((icon, i) => (
            <WeekendIcon
              key={`left-${i}`}
              name={icon}
              className="w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 2xl:w-20 2xl:h-20 inline-block animate-bounce-slow"
              style={{ animationDelay: `${i * 0.2}s`, filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.4))" }}
            />
          ))}
        </span>

        {/* Main text with gradient - STÖRRE */}
        <span
          className={`
            font-black 
            uppercase
            tracking-wider
            leading-[1.1]
            text-transparent 
            bg-clip-text 
            bg-gradient-to-r 
            ${theme.gradient}
            ${theme.animation}
            ${theme.textShadow}
          `}
        >
          Trevlig helg!
        </span>

        {/* Right side decorations - colorful SVG icons (TV-safe) */}
        <span className="flex items-center gap-3 drop-shadow-lg">
          {theme.decorations.slice(2, 4).map((icon, i) => (
            <WeekendIcon
              key={`right-${i}`}
              name={icon}
              className="w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 2xl:w-20 2xl:h-20 inline-block animate-bounce-slow"
              style={{ animationDelay: `${(i + 2) * 0.2}s`, filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.4))" }}
            />
          ))}
        </span>
      </div>
    </div>
  );
};

export default WeekendGreeting;
