// Utility to read the TV identifier from the URL (?tv=1, ?tv=2, ?tv=3)
// Defaults to 1 if not specified or invalid. All TVs show the same content
// by default; specific overrides can be added per TV id when needed.

export type TvId = 1 | 2 | 3;

export const getTvId = (): TvId => {
  if (typeof window === "undefined") return 1;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("tv");
  const n = raw ? parseInt(raw, 10) : 1;
  if (n === 2) return 2;
  if (n === 3) return 3;
  return 1;
};
