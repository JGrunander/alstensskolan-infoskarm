import { useState, useEffect } from "react";

interface DigitalClockProps {
  className?: string;
  size?: "default" | "large";
  style?: React.CSSProperties;
}

const DigitalClock = ({ className = "", size = "default", style }: DigitalClockProps) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatted = time.toLocaleTimeString("sv-SE", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const sizeClasses = {
    default: "text-4xl md:text-5xl 2xl:text-6xl px-4 py-2",
    large:
      "text-[2.6rem] md:text-[3.45rem] 2xl:text-[4.35rem] px-[1.15rem] py-[0.575rem]",
  };

  return (
    <div
      className={`absolute z-10 rounded-lg bg-black/70 border border-white/20 ${sizeClasses[size]} ${className}`}
      style={{ transform: `translateZ(0) ${style?.transform ?? ""}`.trim(), ...style }}
    >
      <p
        className="font-bold text-white tabular-nums tracking-wider"
        style={{
          fontFamily: '"Segment7", "DS-Digital", "DSEG7 Classic", monospace',
          textShadow:
            "0 0 10px rgba(255,255,255,0.5), 0 0 20px rgba(255,255,255,0.3)",
        }}
      >
        {formatted}
      </p>
    </div>
  );
};

export default DigitalClock;
