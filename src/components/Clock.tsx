import { useState, useEffect } from "react";
import AnalogClock from "@/components/AnalogClock";

interface ClockProps {
  overlay?: boolean;
}

const Clock = ({ overlay = false }: ClockProps) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("sv-SE", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  if (overlay) {
    return (
      <div className="flex items-center gap-2">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-white/50 via-white/30 to-transparent rounded-full backdrop-blur-sm" />
          <AnalogClock time={time} className="w-20 h-20 md:w-28 md:h-28 2xl:w-36 2xl:h-36 relative" />
        </div>
        <div className="bg-gradient-to-r from-white/50 via-white/30 to-transparent px-3 py-1 rounded-md backdrop-blur-sm">
          <p className="text-6xl md:text-7xl 2xl:text-8xl font-bold text-white tabular-nums drop-shadow-lg">
            {formatTime(time)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 2xl:p-10 bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-lg">
      <div className="flex items-center gap-3 2xl:gap-5">
        <AnalogClock time={time} className="w-10 h-10 2xl:w-16 2xl:h-16" />
        <p className="text-3xl 2xl:text-5xl font-bold text-foreground tabular-nums">{formatTime(time)}</p>
      </div>
    </div>
  );
};

export default Clock;
