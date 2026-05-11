## Mål
På måndagar visas hela veckan (mån–fre) i matsedeln, vilket gör att onsdag halvt klipps av nederst. Visa istället endast Måndag, Tisdag och Onsdag — Torsdag och Fredag döljs helt på måndagsvyn.

## Ändring
Fil: `src/components/MealSchedule.tsx`, raderna 184–221 (måndagsgrenen).

1. Begränsa kommande dagar till tisdag + onsdag genom att ta `.slice(0, 2)` på den kombinerade listan av `tomorrowMeal` + `futureMeals`.
2. Byt rutnätet från `grid-cols-4` till `grid-cols-2` så de två korten fyller bredden.
3. Eftersom korten blir bredare ökas typografin lätt: rättens namn till `text-base 2xl:text-lg`, datum till `text-sm 2xl:text-base`. `min-h` justeras eller behålls för konsekvent höjd.

Inga ändringar i andra dagars vy och ingen business-logik rörs.

## Resultat
Måndagsvyn visar:
- Idag (måndag) som stort prominent kort högst upp
- Tisdag och onsdag i en tvåkolumnsrad — onsdag fullt synlig, aldrig klippt
