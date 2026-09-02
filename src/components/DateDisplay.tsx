import { Card } from "@/components/ui/card";
import { getSeasonalWeekIcon } from "@/lib/seasonalWeekIcon";

interface DateDisplayProps {
  compact?: boolean;
}

const DateDisplay = ({ compact = false }: DateDisplayProps) => {
  const today = new Date();


  const formatDate = (date: Date) => {
    return date.toLocaleDateString("sv-SE", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDateShort = (date: Date) => {
    return date.toLocaleDateString("sv-SE", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  };

  const formatYear = (date: Date) => {
    return date.getFullYear().toString();
  };

  const getWeekNumber = (date: Date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  };

  return (
    <div className="flex flex-col items-center">
      <Card className="px-3 pt-0 pb-3 2xl:px-4 2xl:pt-0 2xl:pb-4 bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20 overflow-hidden h-full flex items-start justify-center w-full">
        <div className="flex w-full min-w-0 flex-col gap-1.5 items-center text-center">
          {compact ? (
            <>
               <p className="max-w-full whitespace-nowrap text-[1.9rem] font-bold capitalize text-foreground 2xl:text-[2.42rem]">
                {formatDateShort(today)}
              </p>
              <div className="grid grid-cols-2 items-center w-full gap-2">
                <div className="flex justify-end pr-2">
                  <p className="text-[3.6rem] 2xl:text-[5rem] whitespace-nowrap inline-block" style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 700, color: 'hsl(var(--primary))', lineHeight: 1 }}>
                    {formatYear(today)}
                  </p>
                </div>
                <div className="flex justify-start">
                {(() => {
                  const icon = getSeasonalWeekIcon(today);
                  return (
                    <div className="relative flex items-center justify-center" style={{ width: '200px', marginTop: '-6mm', marginBottom: '-8px' }}>
                      <img src={icon.src} alt="Säsongsikon" className="w-full 2xl:w-[210px] h-auto" style={{ filter: `drop-shadow(0 4px 10px ${icon.shadowColor}88)` }} />
                      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ marginTop: `${icon.textOffsetMm}mm` }}>
                        <span style={{ fontSize: '18px', lineHeight: 1.1, color: icon.textColor, fontFamily: "'Fredoka', 'Nunito', sans-serif", fontWeight: 800, letterSpacing: '2px', WebkitTextStroke: `4px ${icon.strokeColor}`, paintOrder: 'stroke fill', textShadow: `0 2px 8px rgba(0,0,0,0.6), 0 0 18px ${icon.strokeColor}`, display: 'flex', flexDirection: 'column', alignItems: 'center' }}><span>VECKA</span><span style={{ fontSize: '28px', letterSpacing: '1px' }}>{getWeekNumber(today)}</span></span>
                      </div>
                    </div>
                  );
                })()}
                </div>
              </div>
            </>
          ) : (
            <div className="flex w-full min-w-0 flex-col items-center gap-0">
              <p className="max-w-full whitespace-nowrap text-[2.66rem] font-bold capitalize text-foreground 2xl:text-[3.29rem]" style={{ marginTop: '0' }}>
                {formatDateShort(today)}
              </p>
              <div className="grid grid-cols-2 items-center w-full gap-0" style={{ marginTop: '-1mm' }}>
                <div className="flex justify-end pr-1">
                  <p className="text-[3.2rem] 2xl:text-[4rem] inline-block" style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 700, color: 'hsl(var(--primary))', lineHeight: 1, transform: 'translateY(2px)' }}>
                    {formatYear(today)}
                  </p>
                </div>
                <div className="flex justify-start">
                {(() => {
                  const icon = getSeasonalWeekIcon(today);
                  return (
                    <div className="relative flex items-center justify-center" style={{ width: '170px', marginTop: '-3mm', marginBottom: '-4px', marginLeft: '-3mm' }}>
                      <img src={icon.src} alt="Säsongsikon" className="w-full 2xl:w-[180px] h-auto" style={{ filter: `drop-shadow(0 4px 10px ${icon.shadowColor}99)` }} />
                      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ marginTop: `${icon.textOffsetMm}mm` }}>
                        <span style={{ fontSize: '17px', lineHeight: 1.1, color: icon.textColor, fontFamily: "'Fredoka', 'Nunito', sans-serif", fontWeight: 800, letterSpacing: '1.5px', WebkitTextStroke: `4px ${icon.strokeColor}`, paintOrder: 'stroke fill', textShadow: `0 2px 8px rgba(0,0,0,0.6), 0 0 16px ${icon.strokeColor}`, display: 'flex', flexDirection: 'column', alignItems: 'center' }}><span>VECKA</span><span style={{ fontSize: '25px', letterSpacing: '1px' }}>{getWeekNumber(today)}</span></span>
                      </div>
                    </div>
                  );
                })()}
                </div>
              </div>
              {/* PARKIS UTMANINGEN - disabled until re-enabled */}
            </div>
          )}

        </div>
    </Card>
    </div>
  );
};

export default DateDisplay;
