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

const ringduva = { url: "/veckans-djur-insekt/veckans-djur-ringduva.png" };
const DAYS = Object.fromEntries(
  Array.from({ length: 5 }, (_, index) => [index + 1, { image: `dag-${index + 1}` }]),
);
const { getDayImage, isVeckansDjurActive } = new Function(
  "ringduva", "DAY_IMAGES", `${js}; return { getDayImage, isVeckansDjurActive };`,
)(ringduva, DAYS);

describe("TV3: Veckans djur/insekt – Ringduva", () => {
  test("bilden har PNG-format och exakt 1920 × 1080", () => {
    const bytes = readFileSync(new URL("../../public/veckans-djur-insekt/veckans-djur-ringduva.png", import.meta.url));
    expect(bytes.subarray(1, 4).toString()).toBe("PNG");
    expect(bytes.readUInt32BE(16)).toBe(1920);
    expect(bytes.readUInt32BE(20)).toBe(1080);
  });
  test("fredag 23 oktober: schema 12:59, älg från 13:00", () => {
    expect(getDayImage(new Date(2026, 9, 23, 12, 59, 59)).image).toBe("dag-5");
    expect(getDayImage(new Date(2026, 9, 23, 13, 0, 0)).image).toBe(ringduva);
  });
  test("lördag, söndag fram till 23:58, återgång 23:59", () => {
    expect(isVeckansDjurActive(new Date(2026, 9, 24, 17, 0))).toBe(true);
    expect(getDayImage(new Date(2026, 9, 25, 23, 58, 59)).image).toBe(ringduva);
    expect(getDayImage(new Date(2026, 9, 25, 23, 59, 0)).image).toBe("dag-1");
  });
  test("fritidsschema måndag före 06:00 = fredag, från 06:00 = måndag", () => {
    expect(getDayImage(new Date(2026, 9, 26, 5, 59)).image).toBe("dag-5");
    expect(getDayImage(new Date(2026, 9, 26, 6, 0)).image).toBe("dag-1");
  });
  test("klockan ligger till höger för ringduvan och vänster för schemat", () => {
    expect(source).toContain('isFritidsSchema ? "top-4 left-4" : "top-2 right-4"');
    expect(source).toContain('transformOrigin: "top right"');
    expect(source).toContain('transform: "scale(0.84)"');
    expect(source).toContain("<DigitalClock");
  });
});
