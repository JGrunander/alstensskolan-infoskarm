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
        <div className="flex flex-col gap-1.5 items-center text-center">
          {compact ? (
            <>
               <p className="text-[2.8rem] 2xl:text-[3.8rem] font-bold text-foreground capitalize whitespace-nowrap">
                {formatDateShort(today)}
              </p>
              <div className="flex items-center justify-center gap-1 w-full">
                <p className="text-[3rem] 2xl:text-[4.2rem] font-bold whitespace-nowrap" style={{ fontFamily: "'Playfair Display', 'Georgia', serif", fontStyle: 'italic', fontWeight: 900, letterSpacing: '-0.02em', backgroundImage: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--secondary)) 60%, hsl(var(--accent)) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', textShadow: '0 2px 4px rgba(0,0,0,0.08)' }}>
                  {formatYear(today)}
                </p>
                {(() => {
                  const icon = getSeasonalWeekIcon(today);
                  return (
                    <div className="relative flex items-center justify-center" style={{ width: '230px', marginTop: '-8mm', marginBottom: '-10px' }}>
                      <img src={icon.src} alt="Säsongsikon" className="w-full 2xl:w-[235px] h-auto" style={{ filter: `drop-shadow(0 4px 10px ${icon.shadowColor}66)` }} />
                      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ marginTop: `${icon.textOffsetMm}mm` }}>
                        <span style={{ fontSize: '22px', lineHeight: 1.1, color: icon.textColor, fontFamily: "'Fredoka', 'Nunito', sans-serif", fontWeight: 800, letterSpacing: '2px', WebkitTextStroke: `4px ${icon.strokeColor}`, paintOrder: 'stroke fill', textShadow: `0 2px 6px rgba(0,0,0,0.55), 0 0 14px ${icon.strokeColor}`, display: 'flex', flexDirection: 'column', alignItems: 'center' }}><span>VECKA</span><span style={{ fontSize: '36px', letterSpacing: '1px' }}>{getWeekNumber(today)}</span></span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-0">
              <p className="text-[3.2rem] 2xl:text-[4.5rem] font-bold text-foreground capitalize whitespace-nowrap" style={{ marginTop: '-2mm' }}>
                {formatDateShort(today)}
              </p>
              <div className="flex items-center justify-center gap-3 w-full" style={{ marginTop: '-2mm' }}>
                <p className="text-[3.4rem] 2xl:text-[4.8rem]" style={{ fontFamily: "'Playfair Display', 'Georgia', serif", fontStyle: 'italic', fontWeight: 900, letterSpacing: '-0.02em', backgroundImage: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--secondary)) 60%, hsl(var(--accent)) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', textShadow: '0 2px 6px rgba(0,0,0,0.08)', padding: '0 0.25rem' }}>
                  {formatYear(today)}
                </p>
                {(() => {
                  const icon = getSeasonalWeekIcon(today);
                  return (
                    <div className="relative flex items-center justify-center" style={{ width: '270px', marginTop: '-12mm', marginBottom: '-15px' }}>
                      <img src={icon.src} alt="Säsongsikon" className="w-full 2xl:w-[275px] h-auto" style={{ filter: `drop-shadow(0 4px 12px ${icon.shadowColor}66)` }} />
                      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ marginTop: `${icon.textOffsetMm}mm` }}>
                        <span style={{ fontSize: '30px', lineHeight: 1.1, color: icon.textColor, fontFamily: "'Fredoka', 'Nunito', sans-serif", fontWeight: 800, letterSpacing: '2px', WebkitTextStroke: `5px ${icon.strokeColor}`, paintOrder: 'stroke fill', textShadow: `0 2px 8px rgba(0,0,0,0.55), 0 0 16px ${icon.strokeColor}`, display: 'flex', flexDirection: 'column', alignItems: 'center' }}><span>VECKA</span><span style={{ fontSize: '44px', letterSpacing: '1px' }}>{getWeekNumber(today)}</span></span>
                      </div>
                    </div>
                  );
                })()}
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
