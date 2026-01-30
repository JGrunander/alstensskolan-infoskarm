import { useEffect, useState } from "react";
import WeekendIcon, { type WeekendIconName } from "@/components/WeekendIcon";
import WinterSpriteIcon, { WINTER_SPRITE_ICONS } from "@/components/WinterSpriteIcon";

type Season = "winter" | "spring" | "summer" | "autumn";

// Säsongens alla ikoner
const seasonIcons: Record<Season, WeekendIconName[]> = {
  winter: ["snowflake", "snowman", "mittens", "sled", "hotcocoa", "star", "sparkle"],
  spring: ["tulip", "butterfly", "rainbow", "bee", "flower", "chick", "sparkle"],
  summer: ["sun", "icecream", "beachball", "sunglasses", "watermelon", "star", "sparkle"],
  autumn: ["leaf", "pumpkin", "mushroom", "acorn", "umbrella", "sparkle", "star"],
};

// Bestäm årstid baserat på månad
const getSeason = (month: number): Season => {
  if (month >= 11 || month <= 2) return "winter";
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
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
    "from-pink-300 via-rose-400 to-fuchsia-500",
    "from-green-300 via-emerald-400 to-teal-500",
    "from-yellow-300 via-lime-400 to-green-500",
    "from-violet-300 via-purple-400 to-fuchsia-500",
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
  spring: "drop-shadow-[0_2px_12px_rgba(244,114,182,0.6)]",
  summer: "drop-shadow-[0_2px_12px_rgba(251,191,36,0.6)]",
  autumn: "drop-shadow-[0_2px_12px_rgba(251,146,60,0.6)]",
};

// TEST MODE
const TEST_MODE = false;
const TEST_DURATION_MS = 5 * 60 * 1000;

const WeekendGreeting = () => {
  const [showMessage, setShowMessage] = useState(TEST_MODE);
  const [season, setSeason] = useState<Season>("winter");
  const [gradientIndex, setGradientIndex] = useState(0);
  const [leftIcons, setLeftIcons] = useState<WeekendIconName[]>(["snowflake", "snowman"]);
  const [rightIcons, setRightIcons] = useState<WeekendIconName[]>(["mittens", "star"]);
  const [textAnimClass, setTextAnimClass] = useState("animate-bounce-slow");

  // Shuffle icons helper
  const shuffleIcons = (currentSeason: Season) => {
    const icons = [...seasonIcons[currentSeason]];
    const shuffled = icons.sort(() => Math.random() - 0.5);
    setLeftIcons([shuffled[0], shuffled[1]]);
    setRightIcons([shuffled[2], shuffled[3]]);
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
      const timeout = setTimeout(() => setShowMessage(false), TEST_DURATION_MS);
      return () => clearTimeout(timeout);
    }

    const checkWeekendTime = () => {
      const now = new Date();
      const dayOfWeek = now.getDay();
      const hour = now.getHours();

      let shouldShow = false;
      if (dayOfWeek === 5 && hour >= 14) shouldShow = true;
      else if (dayOfWeek === 6) shouldShow = true;
      else if (dayOfWeek === 0 && hour < 23) shouldShow = true;

      setShowMessage(shouldShow);
    };

    checkWeekendTime();
    const checkInterval = setInterval(checkWeekendTime, 10 * 60 * 1000);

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

  const gradient = seasonGradients[season][gradientIndex];
  const textShadow = seasonTextShadows[season];

  // Animerade bokstäver
  const text = "Trevlig helg!";
  const letters = text.split("");

  return (
    <div className="relative mb-2 text-left -ml-2 overflow-visible">
      <div className="flex items-center gap-5 text-5xl md:text-6xl lg:text-7xl 2xl:text-8xl overflow-visible">
        {/* Vänster ikoner */}
        <span className="flex items-center gap-3 drop-shadow-lg">
          {leftIcons.map((icon, i) => (
            season === "winter" && WINTER_SPRITE_ICONS.includes(icon) ? (
              <WinterSpriteIcon
                key={`left-${icon}-${i}`}
                name={icon}
                className="w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 2xl:w-20 2xl:h-20 inline-block transition-all duration-700 rounded-lg"
                style={{ 
                  animationDelay: `${i * 0.15}s`, 
                  filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.4))",
                  animation: i % 2 === 0 ? "bounce-slow 2s ease-in-out infinite" : "wiggle 1.5s ease-in-out infinite"
                }}
              />
            ) : (
              <WeekendIcon
                key={`left-${icon}-${i}`}
                name={icon}
                className="w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 2xl:w-20 2xl:h-20 inline-block transition-all duration-700"
                style={{ 
                  animationDelay: `${i * 0.15}s`, 
                  filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.4))",
                  animation: i % 2 === 0 ? "bounce-slow 2s ease-in-out infinite" : "wiggle 1.5s ease-in-out infinite"
                }}
              />
            )
          ))}
        </span>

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

        {/* Höger ikoner */}
        <span className="flex items-center gap-3 drop-shadow-lg">
          {rightIcons.map((icon, i) => (
            season === "winter" && WINTER_SPRITE_ICONS.includes(icon) ? (
              <WinterSpriteIcon
                key={`right-${icon}-${i}`}
                name={icon}
                className="w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 2xl:w-20 2xl:h-20 inline-block transition-all duration-700 rounded-lg"
                style={{ 
                  animationDelay: `${(i + 2) * 0.15}s`, 
                  filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.4))",
                  animation: i % 2 === 0 ? "wiggle 1.5s ease-in-out infinite" : "bounce-slow 2s ease-in-out infinite"
                }}
              />
            ) : (
              <WeekendIcon
                key={`right-${icon}-${i}`}
                name={icon}
                className="w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 2xl:w-20 2xl:h-20 inline-block transition-all duration-700"
                style={{ 
                  animationDelay: `${(i + 2) * 0.15}s`, 
                  filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.4))",
                  animation: i % 2 === 0 ? "wiggle 1.5s ease-in-out infinite" : "bounce-slow 2s ease-in-out infinite"
                }}
              />
            )
          ))}
        </span>
      </div>
    </div>
  );
};

export default WeekendGreeting;
