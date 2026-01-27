import { Card } from "@/components/ui/card";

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

  const getWeekNumber = (date: Date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  };

  return (
    <Card className="p-6 2xl:p-10 bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
      <p className="text-2xl 2xl:text-4xl font-bold text-foreground capitalize whitespace-nowrap">
        {formatDate(today)}{" "}
        <span className="italic font-bold">
          Vecka {getWeekNumber(today)}
        </span>
      </p>
    </Card>
  );
};

export default DateDisplay;
