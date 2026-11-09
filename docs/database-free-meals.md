# Databasfri matsedel

Infoskärmens MealSchedule läser nu readMealFeed och behöver varken Supabase-databasen
eller funktionen fetch-meals. Den godkända källan är oförändrad: Skolmaten/Eiraskolan.

API: https://alstensskolan-matsedel-api.joakimgrunander.chatgpt.site/api/meals?year=2026&week=46

Tjänstens source repository är separat och hör till Sites-projekt
appgprj_6af186b4ac04819196c01284e67d8fbd. Återanvänd detta projekt vid ändringar.
Tjänsten är byggd och publicerad med privat åtkomst som standard. Anonym läsåtkomst
måste aktiveras innan skärmens kod tas i drift; TV-apparaterna ska inte behöva logga in.
Tjänsten lämnar bara ut den offentliga matsedeln för den fasta skolan.

Flöde: Skolmaten -> databasfri Worker med veckocache -> infoskärm.
Direkt browser-fetch till Skolmaten fungerar inte eftersom dess CORS-policy bara
medger skolmaten.se. Använd ingen allmän CORS-proxy.

Källvalet i mealOverrides körs före nätverksanrop. Manuella lovmenyer gäller först.
API och klient validerar skola, vecka och varje datum. Klienten sparar en egen
veckonycklad reserv när lagring är tillåten. En gammal veckas mat visas aldrig för
nästa vecka. Nya försök sker automatiskt, och reservvisning märks i befintlig statusrad.

Supabase används fortfarande av andra delar och de gamla MCP-verktygen. Den här
ändringen gör enbart skärmens matsedel oberoende. Lovables koppling kan fortfarande
blockera publiceringen av hela sidan medan Supabase-projektet är pausat.
