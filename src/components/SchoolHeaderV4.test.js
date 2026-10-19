import { describe, test, expect } from "bun:test";
import { readFileSync } from "node:fs";

// Exercise the actual adapter expressions without importing browser image modules.
const source = readFileSync(new URL("./SchoolHeaderV4.tsx", import.meta.url), "utf8");
const formatter = source.slice(source.indexOf("const schoolTime ="), source.indexOf("function HeaderClock"));
const computation = source.slice(source.indexOf("  const [now, setNow]"), source.indexOf("  return ("));
const adapter = new Function("useState", "useEffect", `${formatter}\n${computation}\nreturn { text: schoolTime.format(now), hours: analogTime.getHours(), minutes: analogTime.getMinutes(), seconds: analogTime.getSeconds() };`);
function display(instant) {
  return adapter(() => [new Date(instant), () => {}], () => {});
}

describe("V4 school clock uses Stockholm for both displays", () => {
  test("summer time: 12:23:45 UTC is 14:23:45 on both clocks", () => {
    expect(display("2026-10-16T12:23:45Z")).toEqual({ text: "14:23:45", hours: 14, minutes: 23, seconds: 45 });
  });
  test("winter time: 12:23:45 UTC is 13:23:45 on both clocks", () => {
    expect(display("2026-12-18T12:23:45Z")).toEqual({ text: "13:23:45", hours: 13, minutes: 23, seconds: 45 });
  });
});