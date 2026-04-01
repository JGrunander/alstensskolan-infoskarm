// Easter theme - only April 2, 2026 from 01:00 to 23:59
export const isEasterDay = (): boolean => {
  const now = new Date();
  return now.getFullYear() === 2026 && now.getMonth() === 3 && now.getDate() === 2 && now.getHours() >= 1;
};
