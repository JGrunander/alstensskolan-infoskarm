import springImg from "@/assets/week-spring.png";
import summerImg from "@/assets/week-summer.png";
import autumnImg from "@/assets/week-autumn.png";
import winterImg from "@/assets/week-winter.png";
import easterImg from "@/assets/week-easter.png";
import halloweenImg from "@/assets/week-halloween.png";
import adventImg from "@/assets/week-advent.png";
import summerBreakImg from "@/assets/week-summerbreak.png";
import juneFlowerImg from "@/assets/week-june-flower.png";
import midsummerImg from "@/assets/week-midsummer.png";
import dahliaImg from "@/assets/week-dahlia.png";
import dahliaV3Img from "@/assets/week-dahlia-v3.png.asset.json";
import dahliaV4Img from "@/assets/week-dahlia-v6.png.asset.json";
import dahliaV7Img from "@/assets/week-dahlia-v7.png";
import dahliaV8Img from "@/assets/week-dahlia-v8.png.asset.json";
import dahliaV9Img from "@/assets/week-dahlia-v9.png.asset.json";
import prastkrageV1Img from "@/assets/week-prastkrage-v1.png.asset.json";
import blaklockaV1Img from "@/assets/week-blaklocka-v1.png.asset.json";


export interface SeasonalWeekIcon {
  src: string;
  textColor: string;
  strokeColor: string;
  shadowColor: string;
  /** Vertical offset (mm) to align text with the visual center of the icon */
  textOffsetMm: number;
  /** True when "VECKA" + veckonumret redan finns tryckt i bilden */
  hasBakedWeekLabel?: boolean;
}

// Anonymous Gregorian Easter algorithm
const getEasterSunday = (year: number): Date => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
};

const daysBetween = (a: Date, b: Date): number => {
  const ms = b.getTime() - a.getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
};

// ISO-veckonummer (måndag som första dag)
const getIsoWeek = (date: Date): number => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
};

export const getSeasonalWeekIcon = (date: Date = new Date()): SeasonalWeekIcon => {
  const month = date.getMonth(); // 0-11
  const day = date.getDate();

  // --- Special overrides (highest priority) ---

  // Easter week: from Palm Sunday (-7) through Easter Monday (+1)
  const easter = getEasterSunday(date.getFullYear());
  const diffToEaster = daysBetween(easter, date);
  if (diffToEaster >= -7 && diffToEaster <= 1) {
    return {
      src: easterImg,
      textColor: "#7a3a00",
      strokeColor: "rgba(255,255,255,0.6)",
      shadowColor: "#f4c542",
      textOffsetMm: 0,
    };
  }

  // Halloween week: Oct 25-31
  if (month === 9 && day >= 25) {
    return {
      src: halloweenImg,
      textColor: "#ffffff",
      strokeColor: "rgba(0,0,0,0.6)",
      shadowColor: "#c2410c",
      textOffsetMm: 2,
    };
  }

  // Advent / December: pepparkaka
  if (month === 11) {
    return {
      src: adventImg,
      textColor: "#7a3a00",
      strokeColor: "rgba(255,255,255,0.7)",
      shadowColor: "#d97706",
      textOffsetMm: 0,
    };
  }

  // Early June (before summer break) — daisy/prästkrage in bloom
  if (month === 5 && day < 10) {
    return {
      src: juneFlowerImg,
      textColor: "#ffffff",
      strokeColor: "#1f5132",
      shadowColor: "#86efac",
      textOffsetMm: -2,
    };
  }

  // Midsummer is over — fall through to summer flower

  // Summer break: Jun 10 – Aug 20 — using the June flower
  if ((month === 5 && day >= 10) || month === 6 || (month === 7 && day <= 20)) {
    return {
      src: juneFlowerImg,
      textColor: "#ffffff",
      strokeColor: "#1f5132",
      shadowColor: "#86efac",
      textOffsetMm: -2,
    };
  }

  // Vecka 36 2026 — dahlia med färdigtryckt "VECKA 36" och tydligare "Dahlia"
  if (date.getFullYear() === 2026 && getIsoWeek(date) === 36) {
    return {
      src: dahliaV9Img.url,
      textColor: "#ffffff",
      strokeColor: "#9d174d",
      shadowColor: "#f472b6",
      textOffsetMm: 0,
      hasBakedWeekLabel: true,
    };
  }

  // Vecka 38 2026 — blåklocka med färdigtryckt "VECKA 38" (från måndag 01:00)
  if (
    date.getFullYear() === 2026 &&
    getIsoWeek(date) === 38 &&
    !(date.getDay() === 1 && date.getHours() < 1)
  ) {
    return {
      src: blaklockaV1Img.url,
      textColor: "#ffffff",
      strokeColor: "#3730a3",
      shadowColor: "#a5b4fc",
      textOffsetMm: 0,
      hasBakedWeekLabel: true,
    };
  }

  // Vecka 37 2026 — prästkrage med färdigtryckt "VECKA 37"
  if (
    date.getFullYear() === 2026 &&
    (getIsoWeek(date) === 37 ||
      (getIsoWeek(date) === 38 && date.getDay() === 1 && date.getHours() < 1))
  ) {
    return {
      src: prastkrageV1Img.url,
      textColor: "#1f5132",
      strokeColor: "rgba(255,255,255,0.85)",
      shadowColor: "#86efac",
      textOffsetMm: 0,
      hasBakedWeekLabel: true,
    };
  }


  // Late August through September — rosa dahlia
  if ((month === 7 && day >= 21) || month === 8) {
    return {
      src: dahliaV3Img.url,
      textColor: "#ffffff",
      strokeColor: "#9d174d",
      shadowColor: "#f472b6",
      textOffsetMm: 0,
    };
  }

  // --- Default seasons ---
  // Spring (Mar-May)
  if (month >= 2 && month <= 4) {
    return {
      src: springImg,
      textColor: "#ffffff",
      strokeColor: "#b91c5c",
      shadowColor: "#ec4899",
      textOffsetMm: -6,
    };
  }
  // Summer (Jun-Aug fallback)
  if (month >= 5 && month <= 7) {
    return {
      src: summerImg,
      textColor: "#ffffff",
      strokeColor: "rgba(180, 83, 9, 0.85)",
      shadowColor: "#f59e0b",
      textOffsetMm: 0,
    };
  }
  // Autumn (Sep-Nov)
  if (month >= 8 && month <= 10) {
    return {
      src: autumnImg,
      textColor: "#ffffff",
      strokeColor: "rgba(0,0,0,0.5)",
      shadowColor: "#ea580c",
      textOffsetMm: 0,
    };
  }
  // Winter (Dec-Feb) — Dec already handled above as advent
  return {
    src: winterImg,
    textColor: "#1e3a8a",
    strokeColor: "rgba(255,255,255,0.7)",
    shadowColor: "#7dd3fc",
    textOffsetMm: 0,
  };
};
