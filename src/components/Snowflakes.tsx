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

  // Hide snowflakes after January 6th
  const now = new Date();
  const cutoffDate = new Date(now.getFullYear(), 0, 7); // January 7th
  const isChristmasSeason = now < cutoffDate || now.getMonth() >= 11; // Before Jan 7 or December

  useEffect(() => {
    if (!isChristmasSeason) return;
    
    const flakes: Snowflake[] = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      animationDuration: 5 + Math.random() * 10,
      opacity: 0.4 + Math.random() * 0.6,
      size: 8 + Math.random() * 16,
      delay: Math.random() * 5,
    }));
    setSnowflakes(flakes);
  }, [isChristmasSeason]);

  if (!isChristmasSeason) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {snowflakes.map((flake) => (
        <div
          key={flake.id}
          className="absolute text-white animate-fall"
          style={{
            left: `${flake.left}%`,
            animationDuration: `${flake.animationDuration}s`,
            animationDelay: `${flake.delay}s`,
            opacity: flake.opacity,
            fontSize: `${flake.size}px`,
          }}
        >
          ❄
        </div>
      ))}
    </div>
  );
};

export default Snowflakes;
