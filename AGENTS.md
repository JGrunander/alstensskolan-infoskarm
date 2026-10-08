# Project architecture rules

- Keep all archived and active weekly animal/insect asset pointers in `src/assets/veckans-djur-insekt/` so TV3 scheduling uses one maintained collection.
- Keep scheduled date-card flower selection in DateDisplay with optional asset-pointer configuration and explicit zoned cutoffs, so open kiosks update without a second image system or broken missing-asset imports.
- Keep optional weather PNGs at the eight specified public/weather-icons paths with load/error SVG fallback in the existing measured icon layer, so missing uploads never break the weather card.
