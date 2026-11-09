# Databasfri matsedel

Infoskärmens MealSchedule läser nu readMealFeed och behöver varken Supabase-databasen
eller funktionen fetch-meals. Den godkända källan är oförändrad: Skolmaten/Eiraskolan.

API: https://alstensskolan-matsedel-api.joakimgrunander.chatgpt.site/api/meals?year=2026&week=46

Tjänstens source repository är separat och hör till Sites-projekt
appgprj_6af186b4ac04819196c01284e67d8fbd. Återanvänd detta projekt vid ändringar.
Tjänsten är publicerad med anonym läsåtkomst, aktiverad på användarens begäran
2026-11-09. Vecka 46 verifierades i webbläsare med fem daterade rätter.
Tjänsten lämnar bara ut den offentliga matsedeln för den fasta skolan.

Flöde: Skolmaten -> databasfri Worker med veckocache -> infoskärm.
Direkt browser-fetch till Skolmaten fungerar inte eftersom dess CORS-policy bara
medger skolmaten.se. Använd ingen allmän CORS-proxy.

Källvalet i mealOverrides körs före nätverksanrop. Manuella lovmenyer gäller först.
API och klient validerar skola, vecka och varje datum. Klienten sparar en egen
veckonycklad reserv när lagring är tillåten. En gammal veckas mat visas aldrig för
nästa vecka. Nya försök sker automatiskt, och reservvisning märks i befintlig statusrad.

MCP-läsningen använder samma nya matsedelskälla. Supabase-pluginen är borttagen
ur Vite och den sedan tidigare avstängda radarhooken konstruerar inte längre en
Supabase-klient. Arkiverade klientfiler och funktionskällor behålls för historik.
Lovables projektkoppling är separat från koden och kan fortfarande blockera
publiceringen tills anslutningen kopplas bort i Lovables inställningar.
