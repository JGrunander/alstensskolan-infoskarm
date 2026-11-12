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

export function tomorrowIconUrl(code) {
  const kind = [96,99].includes(code) ? 'hail'
    : [1001,1002].includes(code) ? 'mixed'
    : [71,73,75,77,85,86,1003].includes(code) ? 'snow'
    : [51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code) ? 'rain' : null;
  if (!kind) return summaryIconUrl(code, false);
  const shape = kind === 'rain' ? drop : kind === 'snow' ? snow : kind === 'hail' ? hail
    : '<g transform="translate(0 8) scale(.65)">'+drop+'</g><g transform="translate(23 19) scale(.6)">'+snow+'</g>';
  const cloud = '<path d="M16 43h64a16 16 0 0 0 0-32 20 20 0 0 0-37-3 17 17 0 0 0-28 11 12 12 0 0 0 1 24Z" fill="#edf8fc" stroke="#205b49" stroke-width="2.5" stroke-linejoin="round"/>';
  return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 82"><g transform="translate(0 5)">'+cloud+'</g><g transform="translate(34 49) scale(.5)">'+shape+'</g></svg>');
}
