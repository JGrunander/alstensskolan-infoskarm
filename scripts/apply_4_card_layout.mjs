/**
 * Apply minimal, guarded edits to the EXISTING Lovable file.
 * From project snapshot 52687da3e1926d23bba0d298bcb7e7d189255655 (2026-10-15).
 * Run in project root: node scripts/apply_4_card_layout.mjs --check
 * Then: node scripts/apply_4_card_layout.mjs --apply
 * Safeguards: no source file written unless every old marker matches exactly once.
 */
import fs from "node:fs";
const file = "src/components/InfoCardsGrid.tsx";
const raw = fs.readFileSync(file, "utf8");
if (raw.includes('from "@/components/FourCardSpecials"')) {
  console.log("Already patched – no changes.");
  process.exit(0);
}
let src = raw;
function replaceOne(needle, replacement) {
  const first = src.indexOf(needle);
  if (first === -1 || src.indexOf(needle, first + needle.length) !== -1) {
    throw new Error(`Could not find unique marker: ${needle.slice(0, 110)}`);
  }
  src = src.slice(0, first) + replacement + src.slice(first + needle.length);
}
function replaceBetween(start, end, replacement) {
  const at = src.indexOf(start);
  const last = src.indexOf(end, at + start.length);
  if (at === -1 || last === -1) throw new Error(`Missing expected block: ${start.slice(0, 90)}`);
  if (src.indexOf(start, at + start.length) !== -1) throw new Error(`Duplicate block: ${start.slice(0, 90)}`);
  src = src.slice(0, at) + replacement + src.slice(last);
}
replaceOne(
  'import Nameday from "@/components/Nameday";',
  'import Nameday from "@/components/Nameday";\nimport { FourCardEarlyClosing, FourCardDidYouKnow } from "@/components/FourCardSpecials";\nimport "./InfoCardsGrid.four.css";'
);
replaceOne(
  '  const gridCols = showSpecialCard ? "md:grid-cols-4" : "md:grid-cols-3";',
  '  const gridCols = showSpecialCard ? "info-cards-grid--four" : "md:grid-cols-3";'
);
replaceOne(
  '    <div className={`grid grid-cols-1 ${gridCols} gap-2 2xl:gap-2.5 relative z-20`}>',
  '    <div className={`info-cards-grid grid grid-cols-1 ${gridCols} gap-2 2xl:gap-2.5 relative z-20`}>',
);
replaceOne(
  '        <>\n            {shouldShowSkolavslutningCard ? (',
  '        <div className="info-special-slot">\n            {shouldShowSkolavslutningCard ? (',
);
// The existing APT rule, label and close time are preserved. Only layout/visuals change.
replaceBetween(
  '          ) : shouldShowAptCard && aptDate ? (\n',
  '          ) : shouldShowWeeklyCard ? (',
  '          ) : shouldShowAptCard && aptDate ? (\n            <FourCardEarlyClosing dayLabel={getAptDayLabel(aptDate)} time="15:15" />\n',
);
// The current API / theme-day data is preserved; one fact at a time prevents overflow.
replaceBetween(
  '          ) : hasSpecialDaysData ? (\n',
  '          ) : null}\n        </>\n      )}',
  '          ) : hasSpecialDaysData ? (\n            <FourCardDidYouKnow\n              items={displayDays.map((upcoming) => ({\n                prefix: getWeekdayPrefix(upcoming.date, upcoming.weekday, upcoming.isThemeDay),\n                name: upcoming.name,\n              }))}\n            />\n',
);
replaceOne(
  '          ) : null}\n        </>\n      )}',
  '          ) : null}\n        </div>\n      )}',
);
replaceOne(
  '      <Nameday large={isThreeCardLayout} />',
  '      <Nameday large={isThreeCardLayout} compact={showSpecialCard} />',
);
// Other historic special cards (skolavslutning, viking, match, events)
// remain in place; CSS only adds responsive typography safeguards.
replaceOne(
  'className="p-0 border-0 overflow-hidden relative shadow-xl flex items-center justify-center"',
  'className="legacy-special-image p-0 border-0 overflow-hidden relative shadow-xl flex items-center justify-center"',
);
replaceOne(
  'className="p-6 2xl:p-10 bg-gradient-to-br from-primary/15 to-primary/5 border-primary/30"',
  'className="legacy-special-card p-6 2xl:p-10 bg-gradient-to-br from-primary/15 to-primary/5 border-primary/30"',
);
// There are exactly two original same-class cards: Matchtröjan and Vikingadagen.
const legacyNeedle = 'className="p-0 border-0 overflow-hidden relative shadow-xl"';
if (src.split(legacyNeedle).length - 1 !== 2) throw new Error("Expected 2 legacy thematic cards");
src = src.replaceAll(legacyNeedle, 'className="legacy-special-card p-0 border-0 overflow-hidden relative shadow-xl"');
if (!src.includes('<FourCardDidYouKnow') || !src.includes('compact={showSpecialCard}')) throw new Error('Postcondition failed');
if (process.argv.includes('--apply')) {
  fs.writeFileSync(file, src, 'utf8');
  console.log('Patched '+file+' ('+(src.length-raw.length)+' characters changed net).');
} else {
  console.log('PASS: all target markers present. No file written (pass --apply to apply).');
}
