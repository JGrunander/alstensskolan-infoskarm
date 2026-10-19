import fs from 'node:fs';
const target='src/pages/Index.tsx';
let source=fs.readFileSync(target,'utf8');
if (source.includes('<SchoolHeaderV4 />')) { console.log('V4 är redan kopplad.'); process.exit(0); }
const startMarker='        <div className="relative overflow-hidden shadow-lg">';
const endMarker='        <InfoCardsGrid />';
const start=source.indexOf(startMarker), end=source.indexOf(endMarker,start);
if(start<0 || end<0 || source.indexOf(startMarker,start+1)>=0 || !source.slice(start,end).includes('src={schoolImage}')) {
 throw new Error('Index.tsx har ändrats. Ingen fil ändrad: koppla SchoolHeaderV4 manuellt i stället.');
}
source=source.slice(0,start)+'        <SchoolHeaderV4 />\n'+source.slice(end);
source=source.replace('import WeekendGreeting from "@/components/WeekendGreeting";', 'import SchoolHeaderV4 from "@/components/SchoolHeaderV4";');
if(!source.includes('import SchoolHeaderV4 ')) throw new Error('Ingen säker importpunkt hittades. Ingen fil ändrad.');
for(const line of ['import Clock from "@/components/Clock";','import ShieldLogo from "@/components/ShieldLogo";','import schoolImage from "@/assets/alstens-school-entrance.png";','import schoolMap from "@/assets/school-map-expedition.png";','import stockholmVapen from "@/assets/stockholm-vapen-black.png";']) source=source.replace(line+'\n','');
fs.writeFileSync(target,source);
console.log('Kopplat SchoolHeaderV4. Schema, kontroller, kort och overlays är bevarade.');
