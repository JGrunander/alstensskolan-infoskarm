# Väder och helghälsning – 24 oktober 2026

Dagens väder återger Open-Meteos aktuella väderkod. Radar, nederbörd och risk kan inte ändra huvudikonen. Skolpositionen är fortsatt 59.32578, 17.957518. Huvudhämtning sker var femte minut; både vädertid och hämtningstid begränsar färskheten. SMHI-reserven använder SNOW1gv1 med tidsgräns och kontroll av produkt, position och saknade värden.

Helghälsningens yttre ruta och SVG-lager är transparenta. Fallbacktext döljs bara när vald bild laddats. De 16 originalen, proportionerna, årstidsvalet, schemat, påskutseendet och sidhuvudets klocka/karta behålls. CSS-ändringen kan inte ta bort ljus bakgrund inbakad i originalbilderna.

## Radar

GitHub-ändringar driftsätter inte i sig Supabase-funktionen. Deploya den fasta skolväderfunktionen `weather-nowcast` till befintligt Supabase-projekt. Konfigurationen öppnar enbart denna offentliga väderfunktion; övriga funktioners inställningar behålls.

Kör `node scripts/check-weather-live.mjs` med Node 20+ och verifiera även appens faktiska anrop. Om miljön kräver den publika appnyckeln kan den tillföras som `SUPABASE_ANON_KEY` lokalt; den skrivs inte ut. Godkänn radar först vid HTTP 200, status ok, aktuell genereringstid och giltig täckning/tidsserie. Saknad radar ger fortsatt modellbaserad riskprognos, inte ett påhittat besked om uppehåll.

## Verifiering

- Lokal typkontroll: `npx tsc --noEmit -p tsconfig.app.json` godkänd.
- Lokal testkörning: `npm exec --yes --package=bun@1.4.4 -- bun test`, 208 tester godkända.
- npm-låsfilen synkroniserad med befintliga beroendekrav efter att ren installation misslyckats på den äldre låsfilen.
- Fullständigt produktionsbygge är inte verifierat: den lokala källkopian saknar några oförändrade bildfiler; GitHubs byggjobb avslutades med startup_failure före några jobb körts.
- Ändrade väder- och headerkomponenter kunde bundlas lokalt. Visuell webbläsarkontroll kunde inte slutföras eftersom testwebbläsaren inte gick att installera i arbetsmiljön.
- Behåll ändringarna för granskning tills fullständigt bygge och visuell kontroll av huvudvy/TV1–TV3 i 1920×1080 slutförts, eller användaren uttryckligen godkänt överföring med dessa kvarstående begränsningar.
