// Easter theme - only April 2, 2026 from 01:00 to 23:59
// TEMPORARY PREVIEW: force Easter on for 10 min — revert by 2026-04-01T13:10
const FORCE_EASTER_PREVIEW = true;

export const isEasterDay = (): boolean => {
  if (FORCE_EASTER_PREVIEW) return true;
  const now = new Date();
  return now.getFullYear() === 2026 && now.getMonth() === 3 && now.getDate() === 2 && now.getHours() >= 1;
};
