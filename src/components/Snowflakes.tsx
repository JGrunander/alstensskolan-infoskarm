import { useEffect, useState } from "react";

interface Snowflake {
  id: number;
  left: number;
  animationDuration: number;
  opacity: number;
  size: number;
  delay: number;
}

const Snowflakes = () => {
  const [snowflakes, setSnowflakes] = useState<Snowflake[]>([]);

  // Snow theme active only on January 14, 2026
  const today = new Date();
  const isSnowThemeActive = today.getFullYear() === 2026 && today.getMonth() === 0 && today.getDate() === 14;

  useEffect(() => {
    if (!isSnowThemeActive) return;
    
    const flakes: Snowflake[] = Array.from({ length: 60 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      animationDuration: 5 + Math.random() * 10,
      opacity: 0.5 + Math.random() * 0.5,
      size: 10 + Math.random() * 18,
      delay: Math.random() * 5,
    }));
    setSnowflakes(flakes);
  }, [isSnowThemeActive]);

  if (!isSnowThemeActive) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-10">
      {snowflakes.map((flake) => (
        <div
          key={flake.id}
          className="absolute animate-fall"
          style={{
            left: `${flake.left}%`,
            animationDuration: `${flake.animationDuration}s`,
            animationDelay: `${flake.delay}s`,
            opacity: flake.opacity * 0.5,
            fontSize: `${flake.size}px`,
            color: '#ffffff',
            textShadow: '0 0 5px rgba(255,255,255,0.4)',
          }}
        >
          ❄
        </div>
      ))}
    </div>
  );
};

export default Snowflakes;
