import { Card } from "@/components/ui/card";
import { Calendar } from "lucide-react";

const DateDisplay = () => {
  const today = new Date();

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("sv-SE", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <Card className="p-6 2xl:p-10 bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
      <div className="flex items-center gap-3 2xl:gap-5">
        <Calendar className="w-8 h-8 2xl:w-14 2xl:h-14 text-secondary" />
        <div>
          <p className="text-xl 2xl:text-3xl font-bold text-foreground capitalize">{formatDate(today)}</p>
        </div>
      </div>
    </Card>
  );
};

export default DateDisplay;
