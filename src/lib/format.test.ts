import { describe, expect, it } from "vitest";
import {
  formatBaht,
  formatBahtText,
  formatChangePct,
  formatRelativeTh,
  formatRent,
  formatThaiDateLong,
  formatThaiDateShort,
  formatThaiTime,
  satangToBaht,
  stripThaiTitle,
} from "./format";

const sample = new Date("2025-09-11T13:12:00Z");

describe("format money", () => {
  it("formats baht with the currency sign", () => {
    expect(formatBaht(126500)).toBe("฿ 126,500");
  });

  it("formats baht as Thai text", () => {
    expect(formatBahtText(3500)).toBe("3,500 บาท");
  });

  it("formats monthly rent", () => {
    expect(formatRent(3800)).toBe("3,800 บาท/เดือน");
  });

  it("converts satang to whole baht", () => {
    expect(satangToBaht(12_650_000)).toBe(126500);
  });
});

describe("format Thai date and time", () => {
  it("formats a long Buddhist date", () => {
    expect(formatThaiDateLong(sample)).toBe("11 กันยายน 2568");
  });

  it("formats a short Buddhist date", () => {
    expect(formatThaiDateShort(sample)).toBe("11 ก.ย. 2568");
  });

  it("formats 24-hour time with น.", () => {
    expect(formatThaiTime(sample)).toBe("20:12 น.");
  });
});

describe("formatRelativeTh", () => {
  const now = sample;

  it("uses เมื่อสักครู่ under one minute", () => {
    expect(formatRelativeTh(new Date(now.getTime() - 20_000), now)).toBe("เมื่อสักครู่");
  });

  it("uses minutes", () => {
    expect(formatRelativeTh(new Date(now.getTime() - 7 * 60_000), now)).toBe("7 นาทีที่แล้ว");
  });

  it("uses hours", () => {
    expect(formatRelativeTh(new Date(now.getTime() - 60 * 60_000), now)).toBe("1 ชม.ที่แล้ว");
  });

  it("uses days", () => {
    expect(formatRelativeTh(new Date(now.getTime() - 2 * 24 * 60 * 60_000), now)).toBe(
      "2 วันที่แล้ว",
    );
  });

  it("falls back to a short date after 7 days", () => {
    expect(formatRelativeTh(new Date(now.getTime() - 8 * 24 * 60 * 60_000), now)).toBe(
      "3 ก.ย. 2568",
    );
  });
});

describe("formatChangePct", () => {
  it("shows an up arrow", () => {
    expect(formatChangePct(12)).toBe("↑ 12%");
  });

  it("shows a down arrow", () => {
    expect(formatChangePct(-3)).toBe("↓ 3%");
  });

  it("shows an em dash when previous is missing", () => {
    expect(formatChangePct(null)).toBe("—");
  });
});

describe("stripThaiTitle", () => {
  it("removes น.ส.", () => {
    expect(stripThaiTitle("น.ส.วราภรณ์")).toBe("วราภรณ์");
  });

  it("removes นาย", () => {
    expect(stripThaiTitle("นายศักดิ์ชัย แสนสุข")).toBe("ศักดิ์ชัย แสนสุข");
  });
});
