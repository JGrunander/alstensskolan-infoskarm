import week51Image from "../../vecka-51-ny.png";
import week52Image from "@/assets/vecka-52-pepparkaka.webp";
import week1Image from "@/assets/vecka-1-nyar.webp";
import week2Image from "@/assets/vecka-2-vinter.webp";
import DateCardLayout from "./DateCardLayout";
import { getSeasonalWeekIcon } from "@/lib/seasonalWeekIcon";
import { useEffect, useId, useState } from "react";
// Transparent year artwork: sunlight stays inside the digits.
import year2026Frost from "@/assets/year-2026-transparent.webp";
import blaklockaAsset from "@/assets/vecka39-blaklocka.png.asset.json";
import maskrosAsset from "@/assets/vecka40-maskros.png.asset.json";
import ljungAsset from "@/assets/vecka41-ljung.png.asset.json";
import rodkloverConfig from "@/assets/vecka42-rodklover.config.json";
import karleksortImage from "@/assets/vecka43-karleksort.png";
import krysantemumImage from "@/assets/vecka45-krysantemum.webp";
import rollekaAsset from "@/assets/vecka44-rolleka.png.asset.json";
import blaklintAsset from "@/assets/vecka46-blaklint.png.asset.json";
import ringblommaImage from "@/assets/vecka47-ringblomma.webp";

const julrosUrl = '/vecka48-julros.webp';
const amaryllisUrl = '/vecka49-amaryllis.webp?v=2';
const julkaktusUrl = '/vecka50-julkaktus.webp';

// Tidpunkterna är angivna i Stockholms sommartid (UTC+02:00).
// Rödklöver behåller sin befintliga starttid.
export const RODKLOVER_START = Date.parse('2026-10-11T23:59:00+02:00');
export const KARLEKSORT_START = Date.parse('2026-10-18T23:59:00+02:00');
// Svensk vintertid (UTC+01:00) efter söndagens tidsomställning.
export const ROLLEKA_START = Date.parse('2026-10-25T23:59:00+01:00');
export const KRYSANTEMUM_START = Date.parse('2026-11-02T00:00:00+01:00');
export const KRYSANTEMUM_END = Date.parse('2026-11-09T00:00:00+01:00');
// Vecka 46: 9 nov 00:00 till 16 nov 00:00 (exklusivt), svensk vintertid.
export const BLAKLINT_START = KRYSANTEMUM_END;
export const BLAKLINT_END = Date.parse('2026-11-16T00:00:00+01:00');
export const RINGBLOMMA_START = BLAKLINT_END;
export const RINGBLOMMA_END = Date.parse('2026-11-23T00:00:00+01:00');
export const JULROS_START = RINGBLOMMA_END;
export const JULROS_END = Date.parse('2026-11-30T00:00:00+01:00');
export const AMARYLLIS_START = JULROS_END;
export const AMARYLLIS_END = Date.parse('2026-12-07T00:00:00+01:00');
export const JULKAKTUS_START = AMARYLLIS_END;
export const JULKAKTUS_END = Date.parse('2026-12-14T00:00:00+01:00');
export const WEEK52_START = Date.parse('2026-12-21T00:00:00+01:00');
export const WEEK52_END = Date.parse('2026-12-28T00:00:00+01:00');
// Beställd visningsordning (avsiktligt inte ISO-veckonummer vid årsskiftet 2026/27).
export const WEEK1_ART_START = WEEK52_END;
export const WEEK2_ART_START = Date.parse('2027-01-04T00:00:00+01:00');
export const WEEK2_ART_END = Date.parse('2027-01-11T00:00:00+01:00');
const LJUNG_START = Date.parse('2026-10-04T23:59:00+02:00');

// Optional pointer: no missing import or invented image while awaiting upload.
const weeklyAssetPointers = import.meta.glob<{ url: string }>(
  '../assets/vecka*.png.asset.json', { eager: true, import: 'default' }
);
const rodkloverUrl = weeklyAssetPointers[rodkloverConfig.assetPointer]?.url;

// Tredje parametern är valfri för att bevara nuvarande tester/anrop.
// Om vecka 43-bilden inte går att läsa visas den tidigare bilden i stället.
export const getScheduledFlower = (
  date: Date,
  readyRodkloverUrl?: string | null,
  readyKarleksortUrl?: string | null,
  readyRollekaUrl?: string | null,
  readyKrysantemumUrl?: string | null,
  readyBlaklintUrl?: string | null,
  readyRingblommaUrl?: string | null,
  readyJulrosUrl?: string | null,
  readyAmaryllisUrl?: string | null,
  readyJulkaktusUrl?: string | null,
  readyWeek52Url?: string | null,
  readyWeek1Url?: string | null,
  readyWeek2Url?: string | null
) => {
  const time = date.getTime();
  if (time >= WEEK1_ART_START && time < WEEK2_ART_START) {
    return readyWeek1Url ? { src: readyWeek1Url, alt: 'Vecka 1 – Nyår' } : null;
  }
  if (time >= WEEK2_ART_START && time < WEEK2_ART_END) {
    return readyWeek2Url ? { src: readyWeek2Url, alt: 'Vecka 2 – Vinterlykta' } : null;
  }
  if (time >= WEEK52_START && time < WEEK52_END) {
    return readyWeek52Url ? { src: readyWeek52Url, alt: 'Vecka 52 – Pepparkakshjärta' } : null;
  }
  if (time >= JULKAKTUS_START && time < JULKAKTUS_END) {
    return readyJulkaktusUrl ? { src: readyJulkaktusUrl, alt: 'Vecka 50 – Julkaktus' } : null;
  }
  if (time >= AMARYLLIS_START && time < AMARYLLIS_END) {
    return readyAmaryllisUrl ? { src: readyAmaryllisUrl, alt: 'Vecka 49 – Amaryllis' } : null;
  }
  if (time >= JULROS_START && time < JULROS_END) {
    return readyJulrosUrl ? { src: readyJulrosUrl, alt: 'Vecka 48 – Julros' } : null;
  }
  if (time < LJUNG_START || time >= RINGBLOMMA_END) return null;
  if (time >= RINGBLOMMA_START && readyRingblommaUrl) {
    return { src: readyRingblommaUrl, alt: 'Vecka 47 – Ringblomma' };
  }
  if (time >= BLAKLINT_START && readyBlaklintUrl) {
    return { src: readyBlaklintUrl, alt: 'Vecka 46 – Blåklint' };
  }
  if (time >= KRYSANTEMUM_START && readyKrysantemumUrl) {
    return { src: readyKrysantemumUrl, alt: 'Vecka 45 – Krysantemum' };
  }
  if (time >= ROLLEKA_START && readyRollekaUrl) {
    return { src: readyRollekaUrl, alt: 'Vecka 44 – Rölleka' };
  }
  if (time >= KARLEKSORT_START && readyKarleksortUrl) {
    return { src: readyKarleksortUrl, alt: 'Vecka 43 – Kärleksört' };
  }
  if (time >= RODKLOVER_START && readyRodkloverUrl) {
    return { src: readyRodkloverUrl, alt: rodkloverConfig.alt };
  }
  return { src: ljungAsset.url, alt: 'Vecka 41 – Ljung' };
};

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
  const [today, setToday] = useState(() => new Date());
  const [readyRodkloverUrl, setReadyRodkloverUrl] = useState<string | null>(null);
  const [readyKarleksortUrl, setReadyKarleksortUrl] = useState<string | null>(null);
  const [readyKrysantemumUrl, setReadyKrysantemumUrl] = useState<string | null>(null);
  const [readyRollekaUrl, setReadyRollekaUrl] = useState<string | null>(null);
  const [readyBlaklintUrl, setReadyBlaklintUrl] = useState<string | null>(null);

  const [readyWeek52Url, setReadyWeek52Url] = useState<string | null>(null);
  const [readyWeek1Url, setReadyWeek1Url] = useState<string | null>(null);
  const [readyWeek2Url, setReadyWeek2Url] = useState<string | null>(null);
  const [readyJulkaktusUrl, setReadyJulkaktusUrl] = useState<string | null>(null);
  const [readyAmaryllisUrl, setReadyAmaryllisUrl] = useState<string | null>(null);
  const [readyJulrosUrl, setReadyJulrosUrl] = useState<string | null>(null);
  const [readyRingblommaUrl, setReadyRingblommaUrl] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setToday(new Date());
    const interval = setInterval(update, 60_000);
    // Uppdatera också exakt vid bildbytena, utan att invänta minutintervallet.
    const cutoffTimers = [RODKLOVER_START, KARLEKSORT_START, ROLLEKA_START, KRYSANTEMUM_START, KRYSANTEMUM_END, BLAKLINT_END, JULROS_START, AMARYLLIS_START, JULKAKTUS_START, JULKAKTUS_END, WEEK52_START, WEEK52_END, WEEK2_ART_START, WEEK2_ART_END]
      .map(cutoff => cutoff - Date.now())
      .filter(remaining => remaining > 0 && remaining <= 2_147_483_647)
      .map(remaining => setTimeout(update, remaining));
    document.addEventListener('visibilitychange', update);
    window.addEventListener('focus', update);
    return () => {
      clearInterval(interval);
      cutoffTimers.forEach(clearTimeout);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('focus', update);
    };
  }, []);

  useEffect(() => {
    if (!rodkloverUrl) return;
    const image = new Image();
    image.onload = () => setReadyRodkloverUrl(rodkloverUrl);
    image.onerror = () => setReadyRodkloverUrl(null);
    image.src = rodkloverUrl;
    return () => { image.onload = null; image.onerror = null; };
  }, []);

  // Förladda vecka 43-ikonen. Rödklöver ligger kvar tills bilden är redo.
  useEffect(() => {
    const image = new Image();
    image.onload = () => setReadyKarleksortUrl(karleksortImage);
    image.onerror = () => setReadyKarleksortUrl(null);
    image.src = karleksortImage;
    return () => { image.onload = null; image.onerror = null; };
  }, []);

  // Tidigare blomma ligger kvar tills vecka 44-bilden är färdigladdad.
  useEffect(() => {
    const image = new Image();
    image.onload = () => setReadyRollekaUrl(rollekaAsset.url);
    image.onerror = () => setReadyRollekaUrl(null);
    image.src = rollekaAsset.url;
    return () => { image.onload = null; image.onerror = null; };
  }, []);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setReadyKrysantemumUrl(krysantemumImage);
    image.onerror = () => setReadyKrysantemumUrl(null);
    image.src = krysantemumImage;
    return () => { image.onload = null; image.onerror = null; };
  }, []);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setReadyBlaklintUrl(blaklintAsset.url);
    image.onerror = () => setReadyBlaklintUrl(null);
    image.src = blaklintAsset.url;
    return () => { image.onload = null; image.onerror = null; };
  }, []);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setReadyRingblommaUrl(ringblommaImage);
    image.onerror = () => setReadyRingblommaUrl(null);
    image.src = ringblommaImage;
    return () => { image.onload = null; image.onerror = null; };
  }, []);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setReadyJulrosUrl(julrosUrl);
    image.onerror = () => setReadyJulrosUrl(null);
    image.src = julrosUrl;
    return () => { image.onload = null; image.onerror = null; };
  }, []);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setReadyAmaryllisUrl(amaryllisUrl);
    image.onerror = () => setReadyAmaryllisUrl(null);
    image.src = amaryllisUrl;
    return () => { image.onload = null; image.onerror = null; };
  }, []);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setReadyJulkaktusUrl(julkaktusUrl);
    image.onerror = () => setReadyJulkaktusUrl(null);
    image.src = julkaktusUrl;
    return () => { image.onload = null; image.onerror = null; };
  }, []);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setReadyWeek52Url(week52Image);
    image.onerror = () => setReadyWeek52Url(null);
    image.src = week52Image;
    return () => { image.onload = null; image.onerror = null; };
  }, []);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setReadyWeek1Url(week1Image);
    image.onerror = () => setReadyWeek1Url(null);
    image.src = week1Image;
    return () => { image.onload = null; image.onerror = null; };
  }, []);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setReadyWeek2Url(week2Image);
    image.onerror = () => setReadyWeek2Url(null);
    image.src = week2Image;
    return () => { image.onload = null; image.onerror = null; };
  }, []);

  const scheduledFlower = getScheduledFlower(today, readyRodkloverUrl, readyKarleksortUrl, readyRollekaUrl, readyKrysantemumUrl, readyBlaklintUrl, readyRingblommaUrl, readyJulrosUrl, readyAmaryllisUrl, readyJulkaktusUrl, readyWeek52Url, readyWeek1Url, readyWeek2Url);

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

  const renderWeekContent = () => {
    const shadow = 'drop-shadow(0 2px 4px rgba(0,0,0,0.18))';
    if (today.getTime() >= JULKAKTUS_END && today.getTime() < WEEK52_START) {
      return <img src={week51Image} alt="Vecka 51" style={{ filter: shadow }} />;
    }
    if (isBlaklockaActive(today)) {
      return <img src={blaklockaAsset.url} alt="Vecka 39 – Blåklocka" style={{ filter: shadow }} />;
    }
    if (scheduledFlower) {
      return (
        <img
          src={scheduledFlower.src}
          alt={scheduledFlower.alt}
          onError={() => {
            if (scheduledFlower.alt === 'Vecka 1 – Nyår') {
              setReadyWeek1Url(null);
            } else if (scheduledFlower.alt === 'Vecka 2 – Vinterlykta') {
              setReadyWeek2Url(null);
            } else if (scheduledFlower.alt === 'Vecka 52 – Pepparkakshjärta') {
              setReadyWeek52Url(null);
            } else if (scheduledFlower.alt === 'Vecka 50 – Julkaktus') {
              setReadyJulkaktusUrl(null);
            } else if (scheduledFlower.alt === 'Vecka 49 – Amaryllis') {
              setReadyAmaryllisUrl(null);
            } else if (scheduledFlower.alt === 'Vecka 48 – Julros') {
              setReadyJulrosUrl(null);
            } else if (scheduledFlower.alt === 'Vecka 47 – Ringblomma') {
              setReadyRingblommaUrl(null);
            } else if (scheduledFlower.alt === 'Vecka 46 – Blåklint') {
              setReadyBlaklintUrl(null);
            } else if (scheduledFlower.alt === 'Vecka 45 – Krysantemum') {
              setReadyKrysantemumUrl(null);
            } else if (scheduledFlower.alt === 'Vecka 44 – Rölleka') {
              setReadyRollekaUrl(null);
            } else if (scheduledFlower.alt === 'Vecka 43 – Kärleksört') {
              setReadyKarleksortUrl(null);
            } else {
              setReadyRodkloverUrl(null);
            }
          }}
          style={{ filter: shadow }}
        />
      );
    }
    if (isMaskrosActive(today)) {
      return <img src={maskrosAsset.url} alt="Vecka 40 – Maskros" style={{ filter: shadow }} />;
    }
    const icon = getSeasonalWeekIcon(today);
    return (
      <div className="relative">
        <img src={icon.src} alt="Säsongsikon" style={{ filter: `drop-shadow(0 2px 4px ${icon.shadowColor}55)` }} />
        {!icon.hasBakedWeekLabel && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ marginTop: `${icon.textOffsetMm - 2}mm` }}>
            <CurvedWeekLabel week={getWeekNumber(today)} compact={compact || large} textColor={icon.textColor} strokeColor={icon.strokeColor} />
          </div>
        )}
      </div>
    );
  };

  const dateLabel = formatDateShort(today).replace(/(^|\s)(\p{L})/gu, (_m, sp, ch) => sp + ch.toUpperCase());

  return (
    <div className="flex h-full w-full flex-col">
      <DateCardLayout
        dateLabel={dateLabel}
        year={today.getFullYear()}
        yearImageUrl={today.getFullYear() === 2026 ? year2026Frost : null}
        weekContent={renderWeekContent()}
      />
    </div>
  );
};

export default DateDisplay;
