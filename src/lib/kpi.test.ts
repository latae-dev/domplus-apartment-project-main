import { describe, expect, it } from "vitest";
import {
  bangkokMonthRange,
  changePct,
  changeTone,
  lastNMonthPeriods,
  lastThreeMonthPeriods,
  occupancyPct,
  profit,
} from "./kpi";

describe("occupancyPct", () => {
  it("rounds 42/48 to 88", () => {
    expect(occupancyPct(42, 48)).toBe(88);
  });

  it("returns 0 when there are no rooms", () => {
    expect(occupancyPct(0, 0)).toBe(0);
  });
});

describe("changePct", () => {
  it("matches the seed income change", () => {
    expect(changePct(126500, 112900)).toBe(12);
  });

  it("matches the seed expense change", () => {
    expect(changePct(52300, 49800)).toBe(5);
  });

  it("matches the seed profit change", () => {
    expect(changePct(74200, 63100)).toBe(18);
  });

  it("returns null when the previous value is 0", () => {
    expect(changePct(100, 0)).toBeNull();
  });
});

describe("profit", () => {
  it("subtracts expense from income", () => {
    expect(profit(126500, 52300)).toBe(74200);
  });
});

describe("changeTone", () => {
  it("treats a rise in income or profit as good", () => {
    expect(changeTone("income", 12)).toBe("good");
    expect(changeTone("profit", 18)).toBe("good");
  });

  it("treats a rise in expense as bad", () => {
    expect(changeTone("expense", 5)).toBe("bad");
  });

  it("treats a drop in expense as good", () => {
    expect(changeTone("expense", -4)).toBe("good");
  });
});

describe("bangkokMonthRange", () => {
  it("uses Asia/Bangkok for the current month", () => {
    const now = new Date("2025-09-11T13:12:00Z");
    const current = bangkokMonthRange(now, 0);
    expect(current.period).toBe("2025-09");
    expect(current.start.toISOString()).toBe("2025-08-31T17:00:00.000Z");
    expect(current.end.toISOString()).toBe("2025-09-30T17:00:00.000Z");
  });

  it("returns the last three periods oldest first", () => {
    const now = new Date("2025-09-11T13:12:00Z");
    expect(lastThreeMonthPeriods(now)).toEqual(["2025-07", "2025-08", "2025-09"]);
    expect(lastNMonthPeriods(now, 12)[0]).toBe("2024-10");
    expect(lastNMonthPeriods(now, 12)).toHaveLength(12);
  });
});
