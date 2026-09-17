import { expect, test } from "@playwright/test";
import { resetSeed } from "./reset-seed";

test.beforeAll(() => {
  resetSeed();
});

async function login(page: import("@playwright/test").Page): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("อีเมล").fill("natee@suksan.local");
  await page.getByLabel("รหัสผ่าน").fill("dormplus123");
  await page.getByRole("button", { name: "เข้าสู่ระบบ" }).click();
  await expect(page.getByRole("link", { name: /ห้องทั้งหมด/ })).toBeVisible();
}

test("reports, messages, notifications, and dorm switching", async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 1024 });
  await login(page);

  await page.goto("/reports");
  await expect(page.getByRole("heading", { name: "รายงาน" })).toBeVisible();
  await expect(page.getByText("รายรับรวม")).toBeVisible();
  await expect(page.getByRole("link", { name: "ส่งออก CSV" })).toBeVisible();

  const note = `บันทึกทีม ${Date.now()}`;
  await page.getByRole("button", { name: /กล่องข้อความ/ }).click();
  await expect(page.getByRole("dialog", { name: "กล่องข้อความ" })).toBeVisible();
  await page.getByRole("tab", { name: "โน้ตทีม" }).click();
  await page.getByPlaceholder("เขียนข้อความถึงทีมหอ...").fill(note);
  await page.getByRole("button", { name: "ส่งข้อความ" }).click();
  await expect(page.getByText(note)).toBeVisible();
  await page.getByRole("tab", { name: "แชทผู้เช่า" }).click();
  await expect(page.getByText("น.ส.วราภรณ์ ใจดี").first()).toBeVisible();
  await page.getByLabel("เลือกผู้เช่า").selectOption("t_waraporn");
  const outbound = `ถึงผู้เช่า ${Date.now()}`;
  await page.getByPlaceholder("เขียนข้อความถึงผู้เช่า...").fill(outbound);
  await page.getByRole("button", { name: "ส่งถึงผู้เช่า" }).click();
  await expect(page.getByText(outbound)).toBeVisible();

  await page.getByRole("button", { name: /การแจ้งเตือน/ }).click();
  await expect(page.getByRole("dialog", { name: "แจ้งเตือน" })).toBeVisible();
  const markAll = page.getByRole("button", { name: "อ่านทั้งหมด" });
  if (await markAll.isVisible()) {
    await markAll.click();
  }
  await expect(page.getByRole("button", { name: "อ่านทั้งหมด" })).toHaveCount(0);

  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "ตั้งค่า" })).toBeVisible();
  await expect(page.getByRole("button", { name: "ออกจากระบบ" }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "สร้างหอพัก" })).toBeVisible();

  await page.getByRole("button", { name: "เมนูบัญชี" }).click();
  await expect(page.getByRole("menuitem", { name: "ตั้งค่า" })).toBeVisible();

  await page.goto("/help");
  await expect(page.getByRole("heading", { name: "ดูวิธีใช้งาน" })).toBeVisible();

  await page.goto("/");
  await page.getByLabel("เลือกหอพัก").selectOption({ label: "หอพักตัวอย่าง" });
  await expect(page.getByLabel("เลือกหอพัก")).toHaveValue("d_2");
  await expect(page.getByText(/ห้องพัก 2 ห้อง/)).toBeVisible();
  await page.getByLabel("เลือกหอพัก").selectOption({ label: "หอพักสุขสันต์" });
  await expect(page.getByLabel("เลือกหอพัก")).toHaveValue("d_1");
  await expect(page.getByText(/ห้องพัก 2 ห้อง/)).toHaveCount(0);
});
