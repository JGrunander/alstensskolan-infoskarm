import { Card } from "@/components/ui/card";
import { getSeasonalWeekIcon } from "@/lib/seasonalWeekIcon";
import { useId } from "react";
import year2026Asset from "@/assets/year-2026.png.asset.json";

interface CurvedWeekLabelProps {
  week: number;
  compact?: boolean;
  textColor: string;
  strokeColor: string;
}

const CurvedWeekLabel = ({ week, compact = false, textColor, strokeColor }: CurvedWeekLabelProps) => {
  const id = useId();
  const topArcId = `${id}-top`;
  const bottomArcId = `${id}-bottom`;
  const wordSize = compact ? 17 : 16;
  const numSize = compact ? 26 : 24;
  const letterSpacing = compact ? 2 : 1.5;

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full" style={{ overflow: 'visible' }}>
      <defs>
        <path id={topArcId} d="M 45,100 A 55,55 0 0 1 155,100" fill="none" />
        <path id={bottomArcId} d="M 45,100 A 55,55 0 0 0 155,100" fill="none" />
      </defs>
      <text
        fill={textColor}
        stroke={strokeColor}
        strokeWidth="4"
        paintOrder="stroke fill"
        style={{
          fontFamily: "'Fredoka', 'Nunito', sans-serif",
          fontWeight: 800,
          fontSize: wordSize,
          letterSpacing: `${letterSpacing}px`,
          lineHeight: 1.1,
          textShadow: `0 2px 8px rgba(0,0,0,0.6), 0 0 16px ${strokeColor}`,
        }}
      >
        <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
          VECKA
        </textPath>
      </text>
      <text
        fill={textColor}
        stroke={strokeColor}
        strokeWidth="4"
        paintOrder="stroke fill"
        style={{
          fontFamily: "'Fredoka', 'Nunito', sans-serif",
          fontWeight: 800,
          fontSize: numSize,
          letterSpacing: '1px',
          lineHeight: 1.1,
          textShadow: `0 2px 8px rgba(0,0,0,0.6), 0 0 16px ${strokeColor}`,
        }}
      >
        <textPath href={`#${bottomArcId}`} startOffset="50%" textAnchor="middle">
          {week}
        </textPath>
      </text>
    </svg>
  );
};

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
              <div className="flex justify-evenly items-center w-full" style={{ marginTop: '-5mm' }}>
                <div className="flex justify-center">
                  <p className="text-[3.6rem] 2xl:text-[5rem] whitespace-nowrap inline-block" style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 700, color: 'hsl(var(--primary))', lineHeight: 1 }}>
                    {formatYear(today)}
                  </p>
                </div>
                <div className="flex justify-start">
                {(() => {
                  const icon = getSeasonalWeekIcon(today);
                  return (
                    <div className="relative flex items-center justify-center" style={{ width: '145px', marginTop: '0mm', marginBottom: '-8px' }}>
                      <img src={icon.src} alt="Säsongsikon" className="w-full 2xl:w-[153px] h-auto" style={{ filter: `drop-shadow(0 4px 10px ${icon.shadowColor}88)` }} />
                      {!icon.hasBakedWeekLabel && (
                      <div className="absolute inset-0 flex items-center justify-center" style={{ marginTop: `${icon.textOffsetMm}mm` }}>
                        <CurvedWeekLabel week={getWeekNumber(today)} compact textColor={icon.textColor} strokeColor={icon.strokeColor} />
                      </div>
                      )}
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
              <div className="flex justify-evenly items-center w-full" style={{ marginTop: '-6mm' }}>
                <div className="flex justify-center">
                  <p className="text-[3.2rem] 2xl:text-[4rem] inline-block" style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 700, color: 'hsl(var(--primary))', lineHeight: 1, transform: 'translateY(2px)' }}>
                    {formatYear(today)}
                  </p>
                </div>
                <div className="flex justify-start">
                {(() => {
                  const icon = getSeasonalWeekIcon(today);
                  return (
                    <div className="relative flex items-center justify-center" style={{ width: '123px', marginTop: '9mm', marginBottom: '-4px' }}>
                      <img src={icon.src} alt="Säsongsikon" className="w-full 2xl:w-[130px] h-auto" style={{ filter: `drop-shadow(0 4px 10px ${icon.shadowColor}99)` }} />
                      {!icon.hasBakedWeekLabel && (
                      <div className="absolute inset-0 flex items-center justify-center" style={{ marginTop: `${icon.textOffsetMm}mm` }}>
                        <CurvedWeekLabel week={getWeekNumber(today)} textColor={icon.textColor} strokeColor={icon.strokeColor} />
                      </div>
                      )}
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
