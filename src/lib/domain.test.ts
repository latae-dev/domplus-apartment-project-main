import { describe, expect, it } from "vitest";
import {
  canAccessDormitory,
  canCreateActiveLease,
  canDeleteMessage,
  canDeleteRecords,
  canDeleteRoom,
  canDeleteTenant,
  canManageDorm,
  effectivePaymentStatus,
  isLeaseExpiring,
  isReportPeriod,
  occupancyAfterEndingActiveLease,
  remainingUnread,
  shouldNotifyPaymentReceived,
  wouldRemoveLastOwner,
} from "./domain";

describe("wouldRemoveLastOwner", () => {
  it("blocks removal or demotion of the only owner", () => {
    expect(wouldRemoveLastOwner("OWNER", null, 1)).toBe(true);
    expect(wouldRemoveLastOwner("OWNER", "STAFF", 1)).toBe(true);
    expect(wouldRemoveLastOwner("OWNER", "MANAGER", 2)).toBe(false);
    expect(wouldRemoveLastOwner("STAFF", null, 1)).toBe(false);
  });
});

describe("canCreateActiveLease", () => {
  it("allows a vacant room without an active lease", () => {
    expect(canCreateActiveLease("VACANT", false)).toBe(true);
  });

  it("rejects occupied rooms and rooms that already have a lease", () => {
    expect(canCreateActiveLease("OCCUPIED", false)).toBe(false);
    expect(canCreateActiveLease("VACANT", true)).toBe(false);
  });
});

describe("canDeleteRoom", () => {
  it("allows deleting a vacant room with no lease history", () => {
    expect(canDeleteRoom("VACANT", 0)).toBe(true);
  });

  it("rejects occupied rooms or rooms with leases", () => {
    expect(canDeleteRoom("OCCUPIED", 0)).toBe(false);
    expect(canDeleteRoom("VACANT", 1)).toBe(false);
  });
});

describe("canDeleteTenant", () => {
  it("blocks delete while an active lease exists", () => {
    expect(canDeleteTenant(1)).toBe(false);
    expect(canDeleteTenant(0)).toBe(true);
  });
});

describe("occupancyAfterEndingActiveLease", () => {
  it("vacates the room when no other active lease remains", () => {
    expect(occupancyAfterEndingActiveLease(0)).toBe("VACANT");
  });

  it("keeps the room occupied if another active lease remains", () => {
    expect(occupancyAfterEndingActiveLease(1)).toBe("OCCUPIED");
  });
});

describe("isLeaseExpiring", () => {
  const now = new Date("2026-09-17T00:00:00+07:00");

  it("is true when the end date is within 30 days", () => {
    expect(isLeaseExpiring(new Date("2026-10-02T00:00:00+07:00"), now)).toBe(true);
  });

  it("is false when already ended or too far away", () => {
    expect(isLeaseExpiring(new Date("2026-09-01T00:00:00+07:00"), now)).toBe(false);
    expect(isLeaseExpiring(new Date("2026-12-01T00:00:00+07:00"), now)).toBe(false);
  });
});

describe("effectivePaymentStatus", () => {
  const now = new Date("2026-09-17T00:00:00+07:00");

  it("keeps PAID unchanged", () => {
    expect(effectivePaymentStatus("PAID", "2026-07", now)).toBe("PAID");
  });

  it("marks pending periods before this month as overdue", () => {
    expect(effectivePaymentStatus("PENDING", "2026-08", now)).toBe("OVERDUE");
  });

  it("keeps the current month pending", () => {
    expect(effectivePaymentStatus("PENDING", "2026-09", now)).toBe("PENDING");
  });
});

describe("shouldNotifyPaymentReceived", () => {
  it("notifies only when transitioning to PAID", () => {
    expect(shouldNotifyPaymentReceived("PENDING", "PAID")).toBe(true);
    expect(shouldNotifyPaymentReceived(null, "PAID")).toBe(true);
    expect(shouldNotifyPaymentReceived("PAID", "PAID")).toBe(false);
    expect(shouldNotifyPaymentReceived("PENDING", "PENDING")).toBe(false);
  });
});

describe("canAccessDormitory", () => {
  it("allows only memberships of the user", () => {
    expect(canAccessDormitory(["d_1", "d_2"], "d_2")).toBe(true);
    expect(canAccessDormitory(["d_1"], "d_2")).toBe(false);
  });
});

describe("roles", () => {
  it("lets only the owner manage dorm settings", () => {
    expect(canManageDorm("OWNER")).toBe(true);
    expect(canManageDorm("MANAGER")).toBe(false);
    expect(canManageDorm("STAFF")).toBe(false);
  });

  it("lets owner and manager delete records", () => {
    expect(canDeleteRecords("OWNER")).toBe(true);
    expect(canDeleteRecords("MANAGER")).toBe(true);
    expect(canDeleteRecords("STAFF")).toBe(false);
  });

  it("lets authors and managers delete messages", () => {
    expect(canDeleteMessage("STAFF", "u1", "u1")).toBe(true);
    expect(canDeleteMessage("STAFF", "u1", "u2")).toBe(false);
    expect(canDeleteMessage("MANAGER", "u1", "u2")).toBe(true);
  });
});

describe("remainingUnread", () => {
  it("does not go below zero", () => {
    expect(remainingUnread(3, 1)).toBe(2);
    expect(remainingUnread(1, 5)).toBe(0);
  });
});

describe("isReportPeriod", () => {
  it("accepts YYYY-MM", () => {
    expect(isReportPeriod("2026-09")).toBe(true);
    expect(isReportPeriod("09-2026")).toBe(false);
  });
});
