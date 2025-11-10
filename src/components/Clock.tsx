import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Clock as ClockIcon } from "lucide-react";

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
    <Card className="p-6 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
      <div className="flex items-center gap-3">
        <ClockIcon className="w-8 h-8 text-primary" />
        <div>
          <p className="text-sm text-muted-foreground font-medium">Klockan är</p>
          <p className="text-3xl font-bold text-foreground tabular-nums">
            {formatTime(time)}
          </p>
        </div>
      </div>
    </Card>
  );
};

export default Clock;
