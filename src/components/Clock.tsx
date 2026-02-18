import { useState, useEffect, memo } from "react";
import AnalogClock from "@/components/AnalogClock";

interface ClockProps {
  overlay?: boolean;
  slideshow?: boolean;
}

const Clock = memo(({ overlay = false, slideshow = false }: ClockProps) => {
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

  // Slideshow mode: only digital clock with black background
  // Using transform: translateZ(0) to create a separate compositing layer and avoid repaint flickering
  if (slideshow) {
    return (
      <div 
        className="bg-black px-5 py-3 rounded-lg border-2 border-gray-800"
        style={{ transform: 'translateZ(0)', willChange: 'contents' }}
      >
        <p 
          className="text-5xl md:text-6xl 2xl:text-7xl tabular-nums tracking-wider"
          style={{ 
            fontFamily: '"Segment7", "DS-Digital", "DSEG7 Classic", monospace',
            color: '#ffffff',
            textShadow: '0 0 10px rgba(255, 255, 255, 0.5), 0 0 20px rgba(255, 255, 255, 0.3)',
            letterSpacing: '0.1em'
          }}
        >
          {formatTime(time)}
        </p>
      </div>
    );
  }

  if (overlay) {
    return (
      <div className="flex items-center gap-1">
        <AnalogClock time={time} className="w-18 h-18 md:w-28 md:h-28 2xl:w-36 2xl:h-36" style={{ marginTop: '2.5mm' }} />
        <p className="text-6xl md:text-7xl 2xl:text-8xl font-bold text-white tabular-nums drop-shadow-lg" style={{ marginTop: 'calc(-1.5rem - 3mm)' }}>
          {formatTime(time)}
        </p>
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
});

Clock.displayName = 'Clock';

export default Clock;
