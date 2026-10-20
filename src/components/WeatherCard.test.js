import { describe, expect, test } from 'bun:test';
import { readFileSync, existsSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('./WeatherCard.tsx', import.meta.url), 'utf8');
const part = source.slice(source.indexOf('const MIXED ='), source.indexOf('type Extras'))
  + source.slice(source.indexOf('export const yrSymbolToWmo'), source.indexOf('const fetchFromOpenMeteo'))
  + source.slice(source.indexOf('export const FIT_FLOOR'), source.indexOf('const useFitScale'));
const js = ts.transpileModule(part.replaceAll('export const', 'const').replace(/^export type .*$/gm, ''), { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
const { getWeatherIconName, getNowcast, windDirectionLabel, yrSymbolToWmo, smhiToWmo, feelsLikeChipTone, getSunState, windChillFeelsLike, fitScale, FIT_FLOOR } =
  new Function(`${js}; return {getWeatherIconName, getNowcast, windDirectionLabel, yrSymbolToWmo, smhiToWmo, feelsLikeChipTone, getSunState, windChillFeelsLike, fitScale, FIT_FLOOR};`)();

describe('Sun row pictures', () => {
  test('sunset shows the old sun-over-sea picture, sunrise shows the new icon', () => {
    expect(source).toContain('import sunsetIcon from "@/assets/sunset-icon.png"');
    expect(source).toContain('import sunriseIcon from "@/assets/icons/sunrise.svg"');
    expect(source).toContain('src={sunUp ? sunriseIcon : sunsetIcon}');
    expect(existsSync(new URL('../assets/sunset-icon.png', import.meta.url))).toBe(true);
  });
});

describe('36 weather icons', () => {
  test('every mapped icon file exists', () => {
    const codes = [0,1,2,3,45,48,51,53,55,56,57,61,63,65,66,67,71,73,75,77,80,81,82,85,86,95,96,99,1001,1002,1003,-1];
    for (const c of codes) for (const n of [false, true]) {
      expect(existsSync(new URL(`../../public/weather-icons/v36/${getWeatherIconName(c, n)}.svg`, import.meta.url))).toBe(true);
    }
  });
  test('clear nights show the moon, sleet shows the mixed icon', () => {
    expect(getWeatherIconName(0, true)).toBe('06_klart_natt');
    expect(getWeatherIconName(0, false)).toBe('01_soligt');
    expect(getWeatherIconName(yrSymbolToWmo('sleet'), false)).toBe('28_snoblandat_regn');
  expect(getWeatherIconName(smhiToWmo(26), false)).toBe('23_snofall');
  });
});

describe('Feels-like chip color', () => {
  test('colder than the temperature is blue, warmer is warm, equal is neutral', () => {
    expect(feelsLikeChipTone(5, 8)).toBe('colder');
    expect(feelsLikeChipTone(8, 5)).toBe('warmer');
    expect(feelsLikeChipTone(8, 8)).toBe('same');
  });
});

describe('Feels-like differs from the temperature when it is windy', () => {
  // Bug this locks in: with the old cap at 10 °C, an 11 °C day showed "Känns som 11°" — identical to the temperature.
  test('11°C with 5 m/s wind feels like 9°, not 11°', () => {
    expect(windChillFeelsLike(11, 5)).toBe(9);
    expect(windChillFeelsLike(11, 5)).toBeLessThan(11);
  });
  test('10°C with wind still uses the wind chill formula', () => {
    expect(windChillFeelsLike(10, 5)).toBe(8);
  });
  test('no wind gives the temperature itself', () => {
    expect(windChillFeelsLike(11, 0)).toBe(11);
    expect(windChillFeelsLike(8, 0)).toBe(8);
  });
  test('warm days above 15°C keep the plain temperature', () => {
    expect(windChillFeelsLike(20, 5)).toBe(20);
  });
});

describe('Precipitation next hour', () => {
  test('rain starting, stopping and dry', () => {
    expect(getNowcast([0, 0, 0.4, 0.5], [0,0,0,0], false).text).toBe('Regn börjar om ca 30 min');
    expect(getNowcast([0.5, 0.3, 0, 0], [0,0,0,0], false).text).toBe('Regn slutar om ca 30 min');
    expect(getNowcast([0, 0.2, 0.2, 0], [0, 0.1, 0, 0], false).text).toBe('Snö börjar om ca 15 min');
    expect(getNowcast([0, 0, 0, 0], [0,0,0,0], false).text).toBe('Uppehåll');
  });
  test('never says "Ingen nederbörd"', () => {
    expect(getNowcast([], [], false).text).not.toContain('Ingen nederbörd');
  });
  test('wind direction in Swedish', () => {
    expect(windDirectionLabel(225)).toBe('SV');
    expect(windDirectionLabel(90)).toBe('O');
    expect(windDirectionLabel(359)).toBe('N');
  });
});

describe('sun state in Europe/Stockholm', () => {
  const daily = {
    time: ['2026-10-14', '2026-10-15', '2026-10-16'],
    sunrise: ['2026-10-14T07:25', '2026-10-15T07:27', '2026-10-16T07:29'],
    sunset: ['2026-10-14T17:44', '2026-10-15T17:41', '2026-10-16T17:39'],
  };
  const at = (iso) => getSunState(daily, Date.parse(iso)); // CEST = UTC+2
  test('03:00 is night, next is sunrise today with up arrow', () => {
    expect(at('2026-10-14T01:00:00Z')).toEqual({ isNight: true, next: 'sunrise', time: '07:25' });
  });
  test('08:00 is day, next is sunset today', () => {
    expect(at('2026-10-14T06:00:00Z')).toEqual({ isNight: false, next: 'sunset', time: '17:44' });
  });
  test('18:30 is night, next is sunrise tomorrow', () => {
    expect(at('2026-10-14T16:30:00Z')).toEqual({ isNight: true, next: 'sunrise', time: '07:27' });
  });
  test('23:59 is night, next is sunrise tomorrow', () => {
    expect(at('2026-10-14T21:59:00Z')).toEqual({ isNight: true, next: 'sunrise', time: '07:27' });
  });
  test('00:00 after midnight matches the new day row', () => {
    expect(at('2026-10-14T22:00:00Z')).toEqual({ isNight: true, next: 'sunrise', time: '07:27' });
  });
  test('exactly sunrise is day, exactly sunset is night', () => {
    expect(at('2026-10-14T05:25:00Z').isNight).toBe(false);
    expect(at('2026-10-14T15:44:00Z').isNight).toBe(true);
  });
  test('winter time (UTC+1) uses Stockholm wall clock', () => {
    const w = { time: ['2026-12-01'], sunrise: ['2026-12-01T08:24'], sunset: ['2026-12-01T14:55'] };
    expect(getSunState(w, Date.parse('2026-12-01T07:30:00Z')).next).toBe('sunset');
    expect(getSunState(w, Date.parse('2026-12-01T07:20:00Z')).next).toBe('sunrise');
  });
  test('missing data gives null, missing tomorrow gives no time claim', () => {
    expect(getSunState(daily, Date.parse('2026-10-20T10:00:00Z'))).toBe(null);
    expect(at('2026-10-16T17:00:00Z')).toEqual({ isNight: true, next: 'sunrise', time: null });
  });
});

describe('Idag/Imorgon columns are 15 % larger', () => {
  const em = (re) => parseFloat(source.match(re)[1]);
  test('all text grew 15 % except the temperatures, which stay as they were', () => {
    const dayChip = em(/text-\[([0-9.]+)em\] font-bold leading-tight[^"]*bg-\[hsl\(var\(--weather-chip\)\)\]/);
    expect(dayChip).toBe(2.11);
    expect(dayChip / 1.918).toBeCloseTo(1.1, 2); // "Idag"/"Imorgon" 10 % större
    expect(em(/text-\[([0-9.]+)em\] font-extrabold leading-none/)).toBe(4.485);
    expect(em(/text-\[([0-9.]+)em\] font-bold leading-tight[^"]*mt-\[0.05em\]/)).toBe(2.222);
    const feelsTier = em(/text-\[([0-9.]+)em\] font-semibold whitespace-nowrap/);
    expect(feelsTier).toBe(2.099);
    expect(feelsTier / 1.825).toBeCloseTo(1.15, 2);
  });
  test('the day icons are exactly 15 % larger', () => {
    expect(em(/w-\[([0-9.]+)em\] h-\[[0-9.]+em\] shrink-0 object-contain/)).toBeCloseTo(5.6 * 1.15, 4);
  });
  test('the tile titles and the nowcast line grew another 15 %', () => {
    expect(em(/text-\[([0-9.]+)em\] font-semibold leading-tight text-\[hsl/)).toBe(1.886);
    expect(em(/text-\[([0-9.]+)em\] font-bold leading-tight min-w-0/)).toBe(2.142);
  });
});

describe('Weather text never wraps to a second line', () => {
  // Varför: en vädertext som "Mestadels klart" gick över två rader och gjorde
  // väderrutan ~34 px högre, Which knuffade ner matsedeln under TV-kanten.
  test('a word that fits keeps its intended size', () => {
    expect(fitScale(80, 186.6)).toBe(1);
  });
  test('"Mestadels klart" shrinks only as much as the column requires', () => {
    const s = fitScale(194, 186.6);
    expect(s).toBeCloseTo(186.6 / 194, 5);
    expect(s).toBeGreaterThan(FIT_FLOOR);
    expect(31.57 * s).toBeGreaterThan(23.87); // aldrig mindre än den gamla vädertexten
  });
  test('never shrinks below the floor', () => {
    expect(fitScale(400, 186.6)).toBe(FIT_FLOOR);
  });
  test('a missing measurement never shrinks the text', () => {
    expect(fitScale(0, 0)).toBe(1);
    expect(fitScale(100, 0)).toBe(1);
    expect(fitScale(0, 186.6)).toBe(1);
  });
  test('the description and the feels-like chip are measured before they are drawn', () => {
    expect(source).toContain('useFitScale(2.222, description, room)');
    expect(source).toContain('useFitScale(2.099, feelsText, room)');
    expect(source).toContain('new ResizeObserver(measure)');
  });
});

describe('Smallest text in the weather card', () => {
  const tiers = [...source.matchAll(/text-\[([0-9.]+)em\]/g)].map((m) => parseFloat(m[1]));
  test('the tile titles are 1.886em, 38 % above the original 1.363em tier', () => {
    const titleTier = parseFloat(source.match(/text-\[([0-9.]+)em\] font-semibold leading-tight text-\[hsl/)[1]);
    expect(titleTier).toBe(1.886);
    expect(titleTier / 1.363).toBeCloseTo(1.38, 2);
  });
  test('the smallest text left in the card is the 1.886em tile title', () => {
    expect(Math.min(...tiers)).toBe(1.886);
  });
  test('the feels-like chip is 2.099em and no small wind direction tier remains', () => {
    expect(tiers.filter((t) => t === 2.099).length).toBe(1);
    expect(tiers.filter((t) => t === 1.909 || t === 1.863).length).toBe(0);
  });
  test('the three large values are 2.473em and the temperature stayed 4.485em', () => {
    expect(tiers.filter((t) => ![2.11, 4.485, 2.222, 2.099, 1.886, 2.142].includes(t)).sort((a, b) => a - b))
      .toEqual([2.473, 2.473, 2.473]);
  });
  test('tile titles and nowcast are measured so long texts shrink instead of wrapping', () => {
    expect(source).toContain('useFitScale(TILE_TITLE_EM, title, room)');
    expect(source).toContain('useFitScale(NOWCAST_EM, displayText, room)');
  });
  test('the precipitation icon grew another 15 % to 3.9675em while the wind icon stayed 3em', () => {
    expect(source.match(/weatherIconUrl\(nowcastIcon\)[^>]*className="w-\[([0-9.]+)em\]/)[1]).toBe('3.9675');
    expect(source.match(/weatherIconUrl\('36_vindbyar'\)[^>]*className="w-\[([0-9.]+)em\]/)[1]).toBe('3');
  });
  test('the first tile is named "Väder 1h framåt" and wind speed and direction share one line', () => {
    expect(source).toContain('<Tile title="Väder 1h framåt">');
    expect(source).not.toContain('<Tile title="Nederbörd nästa 1h">');
    const wind = source.match(/<Tile title="Vind">[\s\S]*?<\/Tile>/)[0];
    expect(wind).not.toContain('flex-col');
    expect(wind).toContain('WindText');
    // Vindstyrkan är full storlek; riktningsbokstaven är ersatt av en kompasspil.
    expect(source).not.toContain('const WIND_DIR_FACTOR = 0.72');
    expect(source).toContain('WIND_ARROW_FACTOR = 0.85');
    expect(source).toContain('dirDeg');
    expect(wind).not.toMatch(/WIND_DIRS/);
    expect(source).toContain("transform: arrowDeg != null ? `rotate(${arrowDeg}deg)`");
    expect(source).toContain('const WIND_EM = 2.473');
    expect(source).toContain('useFitScale(WIND_EM, valueText, room)');
  });
});
