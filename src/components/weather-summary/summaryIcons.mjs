export const SUMMARY_CODES = Object.freeze([0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 97, 99, 1001, 1002, 1003]);
const nightCodes = new Set([0,1,2,80,81,82,85,86]);
export function summaryIconUrl(code, isNight = false) {
  if (typeof code !== 'number' || !SUMMARY_CODES.includes(code)) return '/weather-icons/summary-v3/unknown.svg';
  // All drizzle intensities share the same visible symbol in both day columns.
  const displayCode = [51, 53, 55].includes(code) ? 53 : code;
  return `/weather-icons/summary-v3/${displayCode}${isNight && nightCodes.has(code) ? '-night' : ''}.svg`;
}
