import fs from 'node:fs';
const path='src/components/WeatherCard.tsx';
const changes=[["import { usePrecipForecast } from \"./usePrecipForecast\";", "import { usePrecipForecast } from \"./usePrecipForecast\";\nimport { summaryIconUrl } from \"./weather-summary/summaryIcons.mjs\";\nimport \"./weather-summary/summaryIcons.css\";"], ["className=\"flex-1 min-w-0 flex flex-col items-center\"", "className=\"weather-summary-v2 flex-1 min-w-0 flex flex-col items-center\""], ["className=\"flex items-center justify-center gap-[0.4em] w-full min-w-0 mt-[0.05em] flex-1\"", "className=\"weather-summary-v2__row flex items-center justify-center w-full min-w-0 mt-[0.05em] flex-1\""], ["<img src={weatherIconUrl(icon)} alt=\"\" onClick={onIconClick} className=\"w-[6.44em] h-[6.44em] shrink-0 object-contain\" />", "<img src={icon} alt=\"\" onClick={onIconClick} className=\"weather-summary-v2__icon\" />"], ["const todayIcon = getWeatherIconName(today.weatherCode, forceRain ? false : !!sun?.isNight);", "const todayIcon = summaryIconUrl(today.weatherCode, forceRain ? false : !!sun?.isNight);"], ["const tomorrowIcon = getWeatherIconName(weather.tomorrow.weatherCode, false);", "const tomorrowIcon = summaryIconUrl(weather.tomorrow.weatherCode, false);"], ["if (code === 95) return \"Åskväder\";", "if (code === 95) return \"Åskväder\";\n  if (code === 97) return \"Kraftigt åskväder\";"]];
const original=fs.readFileSync(path,'utf8');
if(original.includes('weather-summary/summaryIcons.mjs')) { console.log('Redan installerat. Ingen ändring.'); process.exit(0); }
let code=original;
for(const [before,after] of changes) {
 if(code.split(before).length !== 2) throw new Error('Källkod har ändrats. Avbryter utan att skriva. Integrera manuellt enligt LOVABLE_PROMPT.md.');
 code=code.replace(before,after);
}
if(process.argv.includes('--dry-run')) {console.log('DRY RUN OK');process.exit(0);}
fs.copyFileSync(path,path+'.summary-v2.bak');fs.writeFileSync(path,code);console.log('Endast Idag/Imorgon uppdaterade.');
