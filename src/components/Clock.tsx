import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Timer } from "lucide-react";

const Clock = () => {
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

  return (
    <Card className="p-6 2xl:p-10 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
      <div className="flex items-center gap-3 2xl:gap-5">
        <Timer className="w-8 h-8 2xl:w-14 2xl:h-14 text-cyan-400 animate-pulse drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
        <div>
          <p className="text-3xl 2xl:text-5xl font-bold text-foreground tabular-nums">{formatTime(time)}</p>
        </div>
      </div>
    </Card>
  );
};

export default Clock;
