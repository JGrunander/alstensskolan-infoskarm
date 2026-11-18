import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("./VeckansDjurOverlay.tsx", import.meta.url), "utf8");
const start = source.indexOf("const isVeckansDjurActive");
const end = source.indexOf("// TV3 växlar mellan huvudskärm");
if (start < 0 || end < start) throw new Error("Schemakoden kunde inte hittas");
const js = ts.transpileModule(source.slice(start, end), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
}).outputText;

const ekorre = { url: "/veckans-djur-insekt/veckans-djur-ekorre.svg" };
const DAYS = Object.fromEntries(
  Array.from({ length: 5 }, (_, index) => [index + 1, { image: `dag-${index + 1}` }]),
);
const { getDayImage, isVeckansDjurActive } = new Function(
  "ekorre", "DAY_IMAGES", `${js}; return { getDayImage, isVeckansDjurActive };`,
)(ekorre, DAYS);

describe("TV3: Veckans djur/insekt – Ekorre", () => {
  
  test("fredag 23 oktober: schema 12:59, ekorre från 13:00", () => {
    expect(getDayImage(new Date(2026, 9, 23, 12, 59, 59)).image).toBe("dag-5");
    expect(getDayImage(new Date(2026, 9, 23, 13, 0, 0)).image).toBe(ekorre);
  });
  test("lördag, söndag fram till 23:58, återgång 23:59", () => {
    expect(isVeckansDjurActive(new Date(2026, 9, 24, 17, 0))).toBe(true);
    expect(getDayImage(new Date(2026, 9, 25, 23, 58, 59)).image).toBe(ekorre);
    expect(getDayImage(new Date(2026, 9, 25, 23, 59, 0)).image).toBe("dag-1");
  });
  test("fritidsschema måndag före 06:00 = fredag, från 06:00 = måndag", () => {
    expect(getDayImage(new Date(2026, 9, 26, 5, 59)).image).toBe("dag-5");
    expect(getDayImage(new Date(2026, 9, 26, 6, 0)).image).toBe("dag-1");
  });
  test("klockan ligger till höger för ekorren och vänster för schemat", () => {
    expect(source).toContain('isFritidsSchema ? "top-4 left-4" : "top-2 right-4"');
    expect(source).toContain('transformOrigin: "top right"');
    expect(source).toContain('transform: "scale(0.84)"');
    expect(source).toContain("<DigitalClock");
  });
});
