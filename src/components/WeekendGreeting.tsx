import { useState, useEffect } from "react";

interface WeekendTheme {
  gradient: string;
  emoji: string;
  decorations: string[];
  animation: string;
  textShadow: string;
}

const weekendThemes: WeekendTheme[] = [
  {
    gradient: "from-yellow-300 via-amber-400 to-orange-500",
    emoji: "🎈",
    decorations: ["🎈", "🧸", "🪁", "⭐", "🌈"],
    animation: "animate-pulse",
    textShadow: "drop-shadow-[0_2px_10px_rgba(251,191,36,0.5)]",
  },
  {
    gradient: "from-emerald-300 via-teal-400 to-cyan-500",
    emoji: "🦋",
    decorations: ["🦋", "🐸", "🌻", "🌈", "🧸"],
    animation: "animate-bounce-slow",
    textShadow: "drop-shadow-[0_2px_10px_rgba(20,184,166,0.5)]",
  },
  {
    gradient: "from-pink-400 via-purple-500 to-indigo-600",
    emoji: "🎉",
    decorations: ["🎉", "🎊", "🎁", "🧁", "🍭"],
    animation: "animate-wiggle",
    textShadow: "drop-shadow-[0_2px_10px_rgba(168,85,247,0.5)]",
  },
  {
    gradient: "from-rose-400 via-pink-500 to-fuchsia-600",
    emoji: "🌈",
    decorations: ["🌈", "🦄", "💖", "🎀", "🧸"],
    animation: "animate-pulse",
    textShadow: "drop-shadow-[0_2px_10px_rgba(236,72,153,0.5)]",
  },
  {
    gradient: "from-sky-400 via-blue-500 to-indigo-600",
    emoji: "🎮",
    decorations: ["🎮", "⚽", "🏀", "🛝", "🎯"],
    animation: "animate-shimmer",
    textShadow: "drop-shadow-[0_2px_10px_rgba(59,130,246,0.5)]",
  },
  {
    gradient: "from-lime-400 via-green-500 to-emerald-600",
    emoji: "🍦",
    decorations: ["🍦", "🍭", "🍬", "🧁", "🍩"],
    animation: "animate-bounce-slow",
    textShadow: "drop-shadow-[0_2px_10px_rgba(34,197,94,0.5)]",
  },
  {
    gradient: "from-orange-400 via-red-500 to-pink-600",
    emoji: "🎪",
    decorations: ["🎪", "🎠", "🎡", "🤹", "🎭"],
    animation: "animate-wiggle",
    textShadow: "drop-shadow-[0_2px_10px_rgba(239,68,68,0.5)]",
  },
  {
    gradient: "from-violet-400 via-purple-500 to-fuchsia-600",
    emoji: "🦄",
    decorations: ["🦄", "🌟", "🪄", "🧚", "🌙"],
    animation: "animate-shimmer",
    textShadow: "drop-shadow-[0_2px_10px_rgba(139,92,246,0.5)]",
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
    <div className="relative mb-1 text-left -ml-2 overflow-visible">
      <div className="flex items-center gap-4 text-4xl md:text-5xl 2xl:text-6xl overflow-visible">
        {/* Left side decorations - using text instead of emoji for better TV compatibility */}
        <span className="flex items-center gap-2 text-3xl md:text-4xl 2xl:text-5xl" style={{ filter: 'none' }}>
          {theme.decorations.slice(0, 2).map((emoji, i) => (
            <span 
              key={`left-${i}`}
              className="inline-block animate-bounce-slow"
              style={{ 
                animationDelay: `${i * 0.2}s`,
                display: 'inline-block',
                minWidth: '1em',
              }}
            >
              {emoji}
            </span>
          ))}
        </span>

        {/* Main text with gradient */}
        <span
          className={`
            font-extrabold 
            uppercase
            tracking-wide
            leading-[1.15]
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

        {/* Right side decorations */}
        <span className="flex items-center gap-2 text-3xl md:text-4xl 2xl:text-5xl" style={{ filter: 'none' }}>
          {theme.decorations.slice(2, 4).map((emoji, i) => (
            <span 
              key={`right-${i}`}
              className="inline-block animate-bounce-slow"
              style={{ 
                animationDelay: `${(i + 2) * 0.2}s`,
                display: 'inline-block',
                minWidth: '1em',
              }}
            >
              {emoji}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
};

export default WeekendGreeting;