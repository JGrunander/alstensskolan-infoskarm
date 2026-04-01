// Calculate Easter Sunday using the Anonymous Gregorian algorithm (Computus)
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
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1; // 0-indexed
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
};

// Skärtorsdag = Easter Sunday - 3 days (last school day before påsklov)
const getSkartorsdag = (year: number): Date => {
  const easter = getEasterSunday(year);
  const skartorsdag = new Date(easter);
  skartorsdag.setDate(easter.getDate() - 3);
  return skartorsdag;
};

// Easter theme active on Skärtorsdag from 01:00 to 23:59
export const isEasterDay = (): boolean => {
  const now = new Date();
  const year = now.getFullYear();
  const skartorsdag = getSkartorsdag(year);

  return (
    now.getFullYear() === skartorsdag.getFullYear() &&
    now.getMonth() === skartorsdag.getMonth() &&
    now.getDate() === skartorsdag.getDate() &&
    now.getHours() >= 1
  );
};
