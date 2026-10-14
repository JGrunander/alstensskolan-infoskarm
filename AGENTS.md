# Project architecture rules

- Keep all archived and active weekly animal/insect asset pointers in `src/assets/veckans-djur-insekt/` so TV3 scheduling uses one maintained collection.
- Keep scheduled date-card flower selection in DateDisplay with optional asset-pointer configuration and explicit zoned cutoffs, so open kiosks update without a second image system or broken missing-asset imports.
- Keep optional weather PNGs at the eight specified public/weather-icons paths with load/error SVG fallback in the existing measured icon layer; size alpha-cropped motifs and tight SVG bounds with aspect-preserving text-band collision tests so transparent padding never shrinks the visible icon.
- Keep the date-card heading at one CSS clamp size as the intended size and let DateCardLayout shrink it only when the measured label would not fit, so long Swedish month names are never cut off and the measured value cannot oscillate.
