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

const grasugga = { url: "/veckans-djur-insekt/veckans-djur-grasugga-20261211.webp" };
const DAYS = Object.fromEntries(
  Array.from({ length: 5 }, (_, index) => [index + 1, { image: `dag-${index + 1}` }]),
);
const { getDayImage, isVeckansDjurActive } = new Function(
  "grasugga", "DAY_IMAGES", `${js}; return { getDayImage, isVeckansDjurActive };`,
)(grasugga, DAYS);

describe("TV3: Veckans djur/insekt – Gråsugga", () => {
  
  test("fredag 15 januari: schema 12:59, gråsugga från 13:00", () => {
    expect(getDayImage(new Date(2027, 0, 15, 12, 59, 59)).image).toBe("dag-5");
    expect(getDayImage(new Date(2027, 0, 15, 13, 0, 0)).image).toBe(grasugga);
  });
  test("lördag, söndag fram till 23:58, återgång 23:59", () => {
    expect(isVeckansDjurActive(new Date(2027, 0, 16, 17, 0))).toBe(true);
    expect(getDayImage(new Date(2027, 0, 17, 23, 58, 59)).image).toBe(grasugga);
    expect(getDayImage(new Date(2027, 0, 17, 23, 59, 0)).image).toBe("dag-1");
  });
  test("fritidsschema måndag före 06:00 = fredag, från 06:00 = måndag", () => {
    expect(getDayImage(new Date(2027, 0, 11, 5, 59)).image).toBe("dag-5");
    expect(getDayImage(new Date(2027, 0, 11, 6, 0)).image).toBe("dag-1");
  });
  test("klockan ligger till höger för gråsuggan och vänster för schemat", () => {
    expect(source).toContain('isFritidsSchema ? "top-4 left-4" : "top-2 right-4"');
    expect(source).toContain('transformOrigin: "top right"');
    expect(source).toContain('transform: "scale(1.05)"');
    expect(source).toContain("<DigitalClock");
  });
});
