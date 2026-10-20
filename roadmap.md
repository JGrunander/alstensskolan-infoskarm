# V4 bildhuvud
- [ ] Redesign endast väderrutans inre grupper; jämför tre/fyra rutor på TV och mindre skärmar, kör tester, ingen publicering.
- [x] Skriva om faktaraden till "Temadagen är nu på <veckodag> den <datum>"; TV1–3 verifierade vid 1920×1080 (fredag 23 okt kl 14:30), ruta oförändrad 509×343px, fotrad 478×61px i två balanserade rader utan överlapp mot motivikonen och utan rullning; 80 tester godkända, automatisk build OK. Ingen publicering.
- [x] Justera endast fyrarutorsnamnens placering till 16px under avdelaren; verifiera Tore/Tor, långa och fem namn vid 1920×1080, med stabil mätarea och oförändrade rutmått.
- [x] Förstora endast fyrarutorslägets namn: TV1–3 × fyra namnfall verifierade vid 1920×1080. Oförändrad ruta 244,91×326,39px, namnarea 210,91×206,72px; Tore/Tor och ensamt 40px, Konstantin/Alexandra 37,95px, fem namn 28px, vikt700 och 17px sidomarginal. Smalvy och ommätning kontrollerade, inga runtimefel; befintligt hjärttest och automatisk build OK. Ingen publicering.
- [x] Återställ endast klockans transparenta analoga utseende och stora vita siffror; kontrollerat TV1–3 vid 1920×1080 och 1000/768/390px, även med helghälsning. Analog143,55px/digital95,7px vid faktisk headerbredd1914px. Två tidszonstester godkända, automatisk build OK. Ingen publicering.
- [x] Integrera V4 och ready-reserv utan att ändra kort, bilder eller scheman.
- [x] Kör befintliga tester och kontrollera automatiska byggsignaler.
- [x] Verifiera TV1–3, alla begärda bredder, 16 motiv, bildfel, påsk och reduced-motion.
- [x] Redovisa faktisk verifiering i förhandsvisningen; publicera inte.

Verifieringsgränser: lokal bildserver visar inte vissa befintliga datumkortsbilder; måndagens meny saknade data. Fredagens verkliga fem matrutor kontrollerades i separat sidstart. Ingen ändring i dessa moduler. Sidans befintliga 3px ram ger 1914px faktisk headerbredd i 1920px-fönster. Automatisk build OK; separat manuell build/typecheck körs inte i denna miljö.