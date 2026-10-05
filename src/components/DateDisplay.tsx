import { Card } from "@/components/ui/card";
import { getSeasonalWeekIcon } from "@/lib/seasonalWeekIcon";
import { useId } from "react";
import year2025Asset from "@/assets/year-2025.png.asset.json";
import blaklockaAsset from "@/assets/vecka39-blaklocka.png.asset.json";
import maskrosAsset from "@/assets/vecka40-maskros.png.asset.json";
import ljungAsset from "@/assets/vecka41-ljung.png.asset.json";

// Blåklocka (VECKA 39): visas söndag 20 sep 2026 kl 23:00 t.o.m. söndag 27 sep 23:59
const isBlaklockaActive = (date: Date) => {
  const start = new Date(2026, 8, 20, 23, 0, 0);
  const end = new Date(2026, 8, 27, 23, 59, 59);
  return date >= start && date <= end;
};

// Maskros (VECKA 40): visas måndag 28 sep 2026 kl. 06:00 t.o.m. söndag 4 okt 23:58
const isMaskrosActive = (date: Date) => {
  const start = new Date(2026, 8, 28, 6, 0, 0);
  const end = new Date(2026, 9, 4, 23, 58, 59);
  return date >= start && date <= end;
};

// Ljung (VECKA 41): byter in söndag 4 okt 2026 kl. 23:59 och ligger kvar hela nästa vecka t.o.m. söndag 11 okt 23:59
const isLjungActive = (date: Date) => {
  const start = new Date(2026, 9, 4, 23, 59, 0);
  const end = new Date(2026, 9, 11, 23, 59, 59);
  return date >= start && date <= end;
};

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
  const wordSize = compact ? 20 : 19;
  const numSize = compact ? 30 : 28;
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
        strokeWidth="6"
        paintOrder="stroke fill"
        style={{
          fontFamily: "'Fredoka', 'Nunito', sans-serif",
          fontWeight: 900,
          fontSize: wordSize,
          letterSpacing: `${letterSpacing}px`,
          lineHeight: 1.1,
        }}
      >
        <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
          VECKA
        </textPath>
      </text>
      <text
        fill={textColor}
        stroke={strokeColor}
        strokeWidth="6"
        paintOrder="stroke fill"
        style={{
          fontFamily: "'Fredoka', 'Nunito', sans-serif",
          fontWeight: 900,
          fontSize: numSize,
          letterSpacing: '1px',
          lineHeight: 1.1,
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
  large?: boolean;
}

const DateDisplay = ({ compact = false, large = false }: DateDisplayProps) => {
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
               <p className="max-w-full whitespace-nowrap text-[2rem] font-bold capitalize text-foreground 2xl:text-[2.5rem]" style={{ marginTop: '-3mm' }}>
                {formatDateShort(today)}
              </p>
              <div className="flex justify-evenly items-center w-full" style={{ marginTop: '-5mm' }}>
                <div className="flex justify-center">
                  <img src={year2025Asset.url} alt="2026" className="h-[3.63rem] 2xl:h-[4.51rem] w-auto object-contain" style={{ marginTop: '6mm' }} />
                </div>
                <div className="flex justify-start">
                {(() => {
                  if (isBlaklockaActive(today)) {
                    return (
                      <div className="relative flex items-center justify-center" style={{ width: '200px', marginTop: '0mm', marginBottom: '-8px' }}>
                        <img src={blaklockaAsset.url} alt="Vecka 39 – Blåklocka" className="w-full 2xl:w-[212px] h-auto" style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.35))' }} />
                      </div>
                    );
                  }
                  if (isLjungActive(today)) {
                    return (
                      <div className="relative flex items-center justify-center" style={{ width: '176px', marginTop: '11mm', marginBottom: '-8px' }}>
                        <img src={ljungAsset.url} alt="Vecka 41 – Ljung" className="w-full 2xl:w-[184px] h-auto" style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.35))' }} />
                      </div>
                    );
                  }
                  if (isMaskrosActive(today)) {
                    return (
                      <div className="relative flex items-center justify-center" style={{ width: '176px', marginTop: '11mm', marginBottom: '-8px' }}>
                        <img src={maskrosAsset.url} alt="Vecka 40 – Maskros" className="w-full 2xl:w-[184px] h-auto" style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.35))' }} />
                      </div>
                    );
                  }
                  const icon = getSeasonalWeekIcon(today);
                  return (
                    <div className="relative flex items-center justify-center" style={{ width: '200px', marginTop: '0mm', marginBottom: '-8px' }}>
                      <img src={icon.src} alt="Säsongsikon" className="w-full 2xl:w-[212px] h-auto" style={{ filter: `drop-shadow(0 4px 10px ${icon.shadowColor}88)` }} />
                      {!icon.hasBakedWeekLabel && (
                      <div className="absolute inset-0 flex items-center justify-center" style={{ marginTop: `${icon.textOffsetMm - 2}mm` }}>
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
              <p className={`max-w-full whitespace-nowrap font-bold capitalize text-foreground ${large ? 'text-[3rem] 2xl:text-[3.7rem]' : 'text-[2.75rem] 2xl:text-[3.4rem]'}`} style={{ marginTop: '-3mm' }}>
                {formatDateShort(today)}
              </p>
              <div className="grid w-full grid-cols-2 items-center" style={{ marginTop: '1mm' }}>
                <div className="flex min-w-0 items-center justify-center">
                  <img src={year2025Asset.url} alt="2026" className={`${large ? 'h-[4rem] 2xl:h-[4.9rem]' : 'h-[3.63rem] 2xl:h-[4.51rem]'} w-auto max-w-full object-contain`} />
                </div>
                <div className="flex min-w-0 items-center justify-center">
                {(() => {
                  if (isBlaklockaActive(today)) {
                    return (
                      <div className={`relative flex items-center justify-center ${large ? 'w-[190px] 2xl:w-[204px]' : 'w-[170px] 2xl:w-[179px]'}`}>
                        <img src={blaklockaAsset.url} alt="Vecka 39 – Blåklocka" className="h-auto w-full" style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.4))' }} />
                      </div>
                    );
                  }
                  if (isLjungActive(today)) {
                    return (
                      <div className={`relative flex items-center justify-center ${large ? 'w-[190px] 2xl:w-[204px]' : 'w-[176px] 2xl:w-[184px]'}`}>
                        <img src={ljungAsset.url} alt="Vecka 41 – Ljung" className="h-auto w-full" style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.4))' }} />
                      </div>
                    );
                  }
                  if (isMaskrosActive(today)) {
                    return (
                      <div className={`relative flex items-center justify-center ${large ? 'w-[190px] 2xl:w-[204px]' : 'w-[176px] 2xl:w-[184px]'}`}>
                        <img src={maskrosAsset.url} alt="Vecka 40 – Maskros" className="h-auto w-full" style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.4))' }} />
                      </div>
                    );
                  }
                  const icon = getSeasonalWeekIcon(today);
                  return (
                    <div className={`relative flex items-center justify-center ${large ? 'w-[190px] 2xl:w-[204px]' : 'w-[170px] 2xl:w-[179px]'}`}>
                      <img src={icon.src} alt="Säsongsikon" className="h-auto w-full" style={{ filter: `drop-shadow(0 4px 10px ${icon.shadowColor}99)` }} />
                      {!icon.hasBakedWeekLabel && (
                      <div className="absolute inset-0 flex items-center justify-center" style={{ marginTop: `${icon.textOffsetMm - 2}mm` }}>
                        <CurvedWeekLabel week={getWeekNumber(today)} compact={large} textColor={icon.textColor} strokeColor={icon.strokeColor} />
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
