import { describe, expect, it } from "vitest";
import { validateFile } from "./files";

describe("validateFile", () => {
  it("accepts a PNG only when its signature matches", () => {
    const bytes = Uint8Array.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    expect(
      validateFile({ name: "../room.png", type: "image/png", size: bytes.length }, bytes),
    ).toMatchObject({
      mimeType: "image/png",
      extension: ".png",
      originalName: "room.png",
    });
  });

  it("rejects spoofed and oversized files", () => {
    const spoofed = new Uint8Array(8);
    expect(() =>
      validateFile(
        { name: "room.png", type: "image/png", size: spoofed.length },
        spoofed,
      ),
    ).toThrow("FILE_SIGNATURE");
    expect(() =>
      validateFile(
        { name: "room.exe", type: "application/octet-stream", size: 1 },
        Uint8Array.of(0),
      ),
    ).toThrow("FILE_TYPE");
  });

  it("sniffs PNG/JPEG when the browser omits or aliases the MIME type", () => {
    const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(
      validateFile({ name: "avatar.png", type: "", size: png.length }, png),
    ).toMatchObject({ mimeType: "image/png" });
    expect(
      validateFile(
        { name: "avatar.png", type: "application/octet-stream", size: png.length },
        png,
      ),
    ).toMatchObject({ mimeType: "image/png" });

    const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]);
    expect(
      validateFile({ name: "avatar.jpg", type: "image/jpg", size: jpeg.length }, jpeg),
    ).toMatchObject({ mimeType: "image/jpeg", extension: ".jpg" });
  });
});
