# Project architecture rules

- Keep all archived and active weekly animal/insect asset pointers in `src/assets/veckans-djur-insekt/` so TV3 scheduling uses one maintained collection.
- Keep scheduled date-card flower selection in DateDisplay with optional asset-pointer configuration and explicit zoned cutoffs, so open kiosks update without a second image system or broken missing-asset imports.
- Keep the date-card heading at one CSS clamp size as the intended size and let DateCardLayout shrink it only when the measured label would not fit, so long Swedish month names are never cut off and the measured value cannot oscillate.
- Keep the date-card year and week art at one scale factor applied as a centred CSS transform in `DateCardLayout.css`, so the pictures can be resized without moving the heading, the divider or the card box.

- Weather card icons are the 36 SVGs in `public/weather-icons/v36/`, picked by `getWeatherIconName` from the shared WMO-like code, and the card sizes everything in `em` from one base font size so 3- and 4-card rows scale without overlap. Tile titles wrap with `text-balance` instead of truncating, so a long Swedish label is never cut off at any text size.
- Keep the weather card's day-column text at one intended em size and let `fitScale` shrink it only as much as the measured column requires, so a long Swedish weather word stays on one line instead of making the card taller and pushing the meal section below the TV edge.
- "Visste du?" i fyrarutsläget drivs av `src/components/visste-du-events.json` (kuraterade temadagar 2026/2027) via `VissteDuCard.tsx`/`visste-du.css`; helger visar inget, tidig stängning vinner alltid platsen, högsta prioritet vinner vid delat displayDate, och API-temadagarna (`FourCardDidYouKnow`) är fallback när ingen JSON-händelse finns. Dekorationerna är inline-SVG (humla/blomma) — inga emojis, eftersom kioskwebbläsarna saknar emojiteckensnitt.
