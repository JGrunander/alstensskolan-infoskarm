import { useEffect, useState } from "react";
import WeekendIcon, { type WeekendIconName } from "@/components/WeekendIcon";

interface WeekendTheme {
  gradient: string;
  decorations: WeekendIconName[];
  animation: string;
  textShadow: string;
}

const weekendThemes: WeekendTheme[] = [
  // Sport & rörelse teman
  {
    gradient: "from-green-400 via-emerald-500 to-teal-600",
    decorations: ["football", "bicycle", "tennis", "basketball", "swimming"],
    animation: "animate-bounce-slow",
    textShadow: "drop-shadow-[0_2px_10px_rgba(34,197,94,0.5)]",
  },
  {
    gradient: "from-orange-400 via-amber-500 to-yellow-500",
    decorations: ["basketball", "skateboard", "football", "tennis", "bicycle"],
    animation: "animate-pulse",
    textShadow: "drop-shadow-[0_2px_10px_rgba(251,146,60,0.5)]",
  },
  {
    gradient: "from-sky-400 via-blue-500 to-indigo-600",
    decorations: ["swimming", "bicycle", "tennis", "football", "skateboard"],
    animation: "animate-shimmer",
    textShadow: "drop-shadow-[0_2px_10px_rgba(59,130,246,0.5)]",
  },
  {
    gradient: "from-lime-400 via-green-500 to-emerald-600",
    decorations: ["tennis", "football", "basketball", "bicycle", "swimming"],
    animation: "animate-wiggle",
    textShadow: "drop-shadow-[0_2px_10px_rgba(132,204,22,0.5)]",
  },
  // Klassiska teman med blandning
  {
    gradient: "from-yellow-300 via-amber-400 to-orange-500",
    decorations: ["balloon", "star", "football", "sparkle", "bicycle"],
    animation: "animate-pulse",
    textShadow: "drop-shadow-[0_2px_10px_rgba(251,191,36,0.5)]",
  },
  {
    gradient: "from-pink-400 via-purple-500 to-indigo-600",
    decorations: ["sparkle", "star", "heart", "cupcake", "lollipop"],
    animation: "animate-wiggle",
    textShadow: "drop-shadow-[0_2px_10px_rgba(168,85,247,0.5)]",
  },
  {
    gradient: "from-rose-400 via-pink-500 to-fuchsia-600",
    decorations: ["basketball", "star", "heart", "balloon", "tennis"],
    animation: "animate-pulse",
    textShadow: "drop-shadow-[0_2px_10px_rgba(236,72,153,0.5)]",
  },
  {
    gradient: "from-orange-400 via-red-500 to-pink-600",
    decorations: ["carousel", "skateboard", "sparkle", "balloon", "football"],
    animation: "animate-wiggle",
    textShadow: "drop-shadow-[0_2px_10px_rgba(239,68,68,0.5)]",
  },
];

// TEST MODE: Set to true to force display for 5 minutes (for testing positioning)
const TEST_MODE = false;
const TEST_DURATION_MS = 5 * 60 * 1000; // 5 minutes

const WeekendGreeting = () => {
  const [showMessage, setShowMessage] = useState(TEST_MODE);
  const [theme, setTheme] = useState<WeekendTheme>(weekendThemes[0]);

  useEffect(() => {
    // If in test mode, hide after TEST_DURATION_MS
    if (TEST_MODE) {
      const randomIndex = Math.floor(Math.random() * weekendThemes.length);
      setTheme(weekendThemes[randomIndex]);
      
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
        const randomIndex = Math.floor(Math.random() * weekendThemes.length);
        setTheme(weekendThemes[randomIndex]);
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