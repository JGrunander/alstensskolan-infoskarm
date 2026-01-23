import { useState, useEffect } from "react";

interface WeekendTheme {
  gradient: string;
  emoji: string;
  animation: string;
  textShadow: string;
}

const weekendThemes: WeekendTheme[] = [
  {
    gradient: "from-yellow-300 via-amber-400 to-orange-500",
    emoji: "🎈",
    animation: "animate-pulse",
    textShadow: "drop-shadow-[0_2px_10px_rgba(251,191,36,0.5)]",
  },
  {
    gradient: "from-emerald-300 via-teal-400 to-cyan-500",
    emoji: "🦋",
    animation: "animate-bounce-slow",
    textShadow: "drop-shadow-[0_2px_10px_rgba(20,184,166,0.5)]",
  },
  {
    gradient: "from-pink-400 via-purple-500 to-indigo-600",
    emoji: "🎉",
    animation: "animate-wiggle",
    textShadow: "drop-shadow-[0_2px_10px_rgba(168,85,247,0.5)]",
  },
  {
    gradient: "from-rose-400 via-pink-500 to-fuchsia-600",
    emoji: "🌈",
    animation: "animate-pulse",
    textShadow: "drop-shadow-[0_2px_10px_rgba(236,72,153,0.5)]",
  },
  {
    gradient: "from-sky-400 via-blue-500 to-indigo-600",
    emoji: "🎮",
    animation: "animate-shimmer",
    textShadow: "drop-shadow-[0_2px_10px_rgba(59,130,246,0.5)]",
  },
  {
    gradient: "from-lime-400 via-green-500 to-emerald-600",
    emoji: "🍦",
    animation: "animate-bounce-slow",
    textShadow: "drop-shadow-[0_2px_10px_rgba(34,197,94,0.5)]",
  },
  {
    gradient: "from-orange-400 via-red-500 to-pink-600",
    emoji: "🎪",
    animation: "animate-wiggle",
    textShadow: "drop-shadow-[0_2px_10px_rgba(239,68,68,0.5)]",
  },
  {
    gradient: "from-violet-400 via-purple-500 to-fuchsia-600",
    emoji: "🦄",
    animation: "animate-shimmer",
    textShadow: "drop-shadow-[0_2px_10px_rgba(139,92,246,0.5)]",
  },
];

const WeekendGreeting = () => {
  const [showMessage, setShowMessage] = useState(false);
  const [theme, setTheme] = useState<WeekendTheme>(weekendThemes[0]);

  useEffect(() => {
    const checkWeekendTime = () => {
      const now = new Date();
      const dayOfWeek = now.getDay(); // 0 = Sunday, 5 = Friday, 6 = Saturday
      const hour = now.getHours();

      let shouldShow = false;

      if (dayOfWeek === 5 && hour >= 14) {
        // Friday after 14:00
        shouldShow = true;
      } else if (dayOfWeek === 6) {
        // Saturday all day
        shouldShow = true;
      } else if (dayOfWeek === 0 && hour < 23) {
        // Sunday until 23:00
        shouldShow = true;
      }

      setShowMessage(shouldShow);

      if (shouldShow) {
        // Pick a random theme
        const randomIndex = Math.floor(Math.random() * weekendThemes.length);
        setTheme(weekendThemes[randomIndex]);
      }
    };

    checkWeekendTime();
    
    // Change theme every 10 minutes for variety
    const interval = setInterval(checkWeekendTime, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (!showMessage) return null;

  return (
    <div className="relative mb-1 text-left -ml-2">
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
        <span className="inline-block animate-bounce-slow text-transparent bg-clip-text bg-none" style={{ WebkitTextFillColor: 'initial' }}>{theme.emoji}</span>
        {" "}Trevlig helg!{" "}
        <span className="inline-block animate-bounce-slow text-transparent bg-clip-text bg-none" style={{ animationDelay: "0.2s", WebkitTextFillColor: 'initial' }}>{theme.emoji}</span>
      </p>
    </div>
  );
};

export default WeekendGreeting;