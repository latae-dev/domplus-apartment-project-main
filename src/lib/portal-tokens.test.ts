import { describe, expect, it } from "vitest";
import { isUsablePortalToken } from "./portal-tokens";

describe("isUsablePortalToken", () => {
  const now = new Date("2026-09-17T10:00:00Z");

  it("accepts only a matching, unused, unexpired token", () => {
    expect(
      isUsablePortalToken(
        { type: "INVITE", usedAt: null, expiresAt: new Date("2026-09-18T10:00:00Z") },
        "INVITE",
        now,
      ),
    ).toBe(true);
    expect(
      isUsablePortalToken(
        { type: "INVITE", usedAt: now, expiresAt: new Date("2026-09-18T10:00:00Z") },
        "INVITE",
        now,
      ),
    ).toBe(false);
    expect(
      isUsablePortalToken(
        { type: "RESET", usedAt: null, expiresAt: now },
        "RESET",
        now,
      ),
    ).toBe(false);
  });
});
