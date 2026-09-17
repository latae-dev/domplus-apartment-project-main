import { describe, expect, it } from "vitest";
import { csvCell, resolveReportPeriod } from "./domain";

describe("csvCell", () => {
  it("quotes commas and doubles quotes", () => {
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell(3500)).toBe("3500");
  });
});

describe("resolveReportPeriod", () => {
  it("falls back to the Bangkok month of now", () => {
    expect(resolveReportPeriod(undefined, new Date("2026-09-17T00:00:00+07:00"))).toBe("2026-09");
    expect(resolveReportPeriod("2026-01")).toBe("2026-01");
    expect(resolveReportPeriod("nope", new Date("2026-09-17T00:00:00+07:00"))).toBe("2026-09");
  });
});
