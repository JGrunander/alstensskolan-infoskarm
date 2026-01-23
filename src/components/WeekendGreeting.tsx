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
    decorations: ["🎈", "🎁", "🎀", "✨", "🌟"],
    animation: "animate-pulse",
    textShadow: "drop-shadow-[0_2px_10px_rgba(251,191,36,0.5)]",
  },
  {
    gradient: "from-emerald-300 via-teal-400 to-cyan-500",
    emoji: "🦋",
    decorations: ["🦋", "🌸", "🌺", "🍀", "🌿"],
    animation: "animate-bounce-slow",
    textShadow: "drop-shadow-[0_2px_10px_rgba(20,184,166,0.5)]",
  },
  {
    gradient: "from-pink-400 via-purple-500 to-indigo-600",
    emoji: "🎉",
    decorations: ["🎉", "🎊", "🥳", "💜", "🪩"],
    animation: "animate-wiggle",
    textShadow: "drop-shadow-[0_2px_10px_rgba(168,85,247,0.5)]",
  },
  {
    gradient: "from-rose-400 via-pink-500 to-fuchsia-600",
    emoji: "🌈",
    decorations: ["🌈", "☀️", "🌤️", "💖", "🦩"],
    animation: "animate-pulse",
    textShadow: "drop-shadow-[0_2px_10px_rgba(236,72,153,0.5)]",
  },
  {
    gradient: "from-sky-400 via-blue-500 to-indigo-600",
    emoji: "🎮",
    decorations: ["🎮", "🕹️", "🎲", "🎯", "🏆"],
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
    decorations: ["🎪", "🤡", "🎠", "🎡", "🎢"],
    animation: "animate-wiggle",
    textShadow: "drop-shadow-[0_2px_10px_rgba(239,68,68,0.5)]",
  },
  {
    gradient: "from-violet-400 via-purple-500 to-fuchsia-600",
    emoji: "🦄",
    decorations: ["🦄", "⭐", "💫", "🔮", "🪄"],
    animation: "animate-shimmer",
    textShadow: "drop-shadow-[0_2px_10px_rgba(139,92,246,0.5)]",
  },
];

const FloatingDecoration = ({ 
  emoji, 
  index, 
  side 
}: { 
  emoji: string; 
  index: number; 
  side: "left" | "right";
}) => {
  const baseDelay = index * 0.3;
  const topPosition = 10 + (index * 25) % 80;
  const horizontalOffset = side === "left" ? -60 - (index * 15) : 60 + (index * 15);
  
  return (
    <span
      className="absolute text-2xl md:text-3xl 2xl:text-4xl animate-bounce-slow"
      style={{
        top: `${topPosition}%`,
        [side]: `${Math.abs(horizontalOffset)}px`,
        animationDelay: `${baseDelay}s`,
        animationDuration: `${2 + (index * 0.5)}s`,
      }}
    >
      {emoji}
    </span>
  );
};

const WeekendGreeting = () => {
  const [showMessage, setShowMessage] = useState(false);
  const [theme, setTheme] = useState<WeekendTheme>(weekendThemes[0]);

  useEffect(() => {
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
    <div className="relative mb-1 text-left -ml-2">
      {/* Floating decorations on the left */}
      {theme.decorations.slice(0, 3).map((emoji, index) => (
        <FloatingDecoration key={`left-${index}`} emoji={emoji} index={index} side="left" />
      ))}
      
      {/* Floating decorations on the right */}
      {theme.decorations.slice(2, 5).map((emoji, index) => (
        <FloatingDecoration key={`right-${index}`} emoji={emoji} index={index} side="right" />
      ))}

      <p
        className={`
          text-4xl md:text-5xl 2xl:text-6xl 
          font-extrabold 
          uppercase
          tracking-wide
          leading-[1.15]
          py-1
          text-transparent 
          bg-clip-text 
          bg-gradient-to-r 
          ${theme.gradient}
          ${theme.animation}
          ${theme.textShadow}
        `}
      >
        <span 
          className="inline-block animate-bounce-slow" 
          style={{ WebkitTextFillColor: 'initial' }}
        >
          {theme.emoji}
        </span>
        {" "}Trevlig helg!{" "}
        <span 
          className="inline-block animate-bounce-slow" 
          style={{ animationDelay: "0.2s", WebkitTextFillColor: 'initial' }}
        >
          {theme.emoji}
        </span>
      </p>
    </div>
  );
};

export default WeekendGreeting;