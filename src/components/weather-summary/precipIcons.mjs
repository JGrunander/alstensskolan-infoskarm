import { summaryIconUrl } from './summaryIcons.mjs';

const drop = '<path d="M32 6C26 17 15 28 15 40a17 17 0 0 0 34 0C49 28 38 17 32 6Z" fill="#209ded"/>';
const snow = '<g fill="none" stroke="#209ded" stroke-width="4" stroke-linecap="round"><path d="M32 8v48M11 20l42 24M11 44l42-24M24 13l8 8 8-8M24 51l8-8 8 8M12 29l11-3-3-11M52 35l-11 3 3 11M12 35l11 3-3 11M52 29l-11-3 3-11"/></g>';
const hail = '<circle cx="32" cy="32" r="19" fill="#e6f5ff" stroke="#209ded" stroke-width="4"/>';
export function riskIconUrl(kind) {
  const shape = kind === 'rain' ? drop : kind === 'snow' ? snow : kind === 'hail' ? hail
    : kind === 'mixed' ? '<g transform="translate(0 8) scale(.65)">'+drop+'</g><g transform="translate(23 19) scale(.6)">'+snow+'</g>'
    : kind === 'generic' ? '<g fill="none" stroke="#209ded" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="32" cy="9" rx="21" ry="5"/><path d="M11 9l12 16v33h18V25L53 9M23 25h18M35 34h6M35 42h6M35 50h6M19 58h26"/></g>'
    : '<text x="32" y="45" text-anchor="middle" font-family="sans-serif" font-size="40" fill="#209ded">?</text>';
  return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'+shape+'</svg>');
}

// Tomorrow's weather summary: the symbol sits INSIDE the outlined cloud.
// Codes come from the existing WMO-like forecast mapping; do not infer
// weather from descriptive text and never change the forecast classification.
const tomorrowCloud = '<path d="M18 59H81C92 59 97 52 97 43C97 32 90 25 80 25C78 13 69 9 60 11C54 12 49 17 46 23C38 17 28 20 25 29C24 31 24 34 24 36C14 34 6 41 6 48C6 55 11 59 18 59Z" fill="#edf8fc" stroke="#205b49" stroke-width="2.5" stroke-linejoin="round"/>';
const blue = '#137bd2';
const tomorrowDrop = '<path d="M0-13C-4-6-9 0-9 6a9 9 0 0 0 18 0C9 0 4-6 0-13Z" fill="'+blue+'"/>';
const tomorrowSnow = '<g stroke="'+blue+'" stroke-width="3.4" stroke-linecap="round"><path d="M0-14v28M-12-7l24 14M-12 7l24-14"/><path d="M-5-9l5 5 5-5M-5 9l5-5 5 5"/></g>';
const centered = (shape, x=50, y=40, scale=1) => '<g transform="translate('+x+' '+y+') scale('+scale+')">'+shape+'</g>';
const rain = centered(tomorrowDrop);
const drizzle = centered(tomorrowDrop,50,34,.7)+centered(tomorrowDrop,35,44,.42)+centered(tomorrowDrop,65,44,.42);
const showers = '<g stroke="'+blue+'" stroke-width="5" stroke-linecap="round"><path d="M36 34l-8 14M53 34l-8 14M70 34l-8 14"/></g>';
const snowSymbol = centered(tomorrowSnow,50,40,1.0);
const mixed = centered(tomorrowSnow,38,40,.75)+centered(tomorrowDrop,64,40,.75);
const hailSymbol = '<g fill="#e7f6ff" stroke="'+blue+'" stroke-width="2.5"><circle cx="37" cy="45" r="5"/><circle cx="51" cy="32" r="5"/><circle cx="64" cy="45" r="5"/></g>';
const lightning = '<path d="M46 27L35 44h12l-4 13 20-23H51l6-7Z" fill="#ffc400"/>';
const thunder = lightning+'<g stroke="'+blue+'" stroke-width="4.5" stroke-linecap="round"><path d="M69 39l-5 10M79 39l-5 10"/></g>';
const sun = '<g fill="none" stroke="#ffc400" stroke-width="3" stroke-linecap="round"><path d="M50 8v4M50 42v4M29 27h4M67 27h4M35 12l4 4M61 38l4 4M65 12l-4 4M39 38l-4 4"/></g><circle cx="50" cy="27" r="12" fill="#ffc400"/>';
const tomorrowSymbol = code => {
  if ([71,73,75,77,85,86].includes(code)) return centered('<g transform="translate(-32 -32)">'+snow+'</g>',50,38,.68);
  if ([51,53,55,56,57].includes(code)) return drizzle;
  if ([61,63,65,66,67].includes(code)) return rain;
  if ([80,81,82].includes(code)) return showers;
  if (code === 1001) return mixed;
  if (code === 1002) return lightning+mixed;
  if (code === 1003) return lightning+snowSymbol;
  if ([96,99].includes(code)) return lightning+hailSymbol;
  if ([95,97].includes(code)) return thunder;
  // Cloudy, clear, fog, etc retain their existing approved summary icons.
  return null;
};
export function tomorrowIconUrl(code) {
  const symbol = tomorrowSymbol(code);
  if (!symbol) return summaryIconUrl(code, false);
  return 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 70">'+tomorrowCloud+symbol+'</svg>'
  );
}
