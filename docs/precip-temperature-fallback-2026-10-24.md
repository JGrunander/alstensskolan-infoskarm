# Temperaturreserv för nederbördsrutan

Godkänd regel 24 oktober 2026. Rubrik, riskgränser, ikoner och övriga väderrutor behålls.

- Vid 0–5 %: Låg risk för nederbörd.
- Över 5 %: använd uttrycklig nederbördstyp från Open-Meteos väderkod/mängder först, därefter giltigt SMHI-stöd för samma prognostimme.
- Om typ saknas: använd Open-Meteos temperatur från den berörda prognostimmen. Över +1 °C ger regn, −1 till +1 °C inklusive gränserna ger regn/snö, under −1 °C ger snö.
- Temperatur är en reservbedömning, inte en garanti eller vädertjänstens typangivelse. Detta anges i rutans befintliga tooltip/källinformation via estimated-markeringen.
- Hagel kräver fortfarande uttrycklig väderkod; temperatur eller åska ensamt ger aldrig hagel.
- Vid saknad/ogiltig temperatur används nederbörd. Celsiusenheten och rimliga tal kontrolleras; null, strängvärden och saknad temperatur räknas inte som noll grader.
- Befintlig sannolikhet och gränser ändras inte. Den gäller all nederbörd, inte en separat beräknad sannolikhet för varje typ.
- Kommande 60 minuter kan överlappa två prognostimmar. Varje timme använder sin egen temperatur och sitt eget typstöd; regn och snö under olika överlappande timmar ger regn/snö.
- Cacheformat och nyckel uppdateras till v4 så att tidigare riskdata utan temperatur inte återanvänds.

Validering: 243 tester passerade; TypeScript-appkontroll godkänd. Livekontroll med 29 % risk och 10,8/10,5 °C gav Låg risk för regn, estimated=true. Giltigt SMHI-typstöd får företräde även när temperaturreserven redan ger en typ. Full produktionsbyggnad och fysisk TV-kontroll är inte verifierade.
