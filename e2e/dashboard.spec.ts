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

test("dashboard shows seeded KPI values", async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 1024 });
  await login(page);
  await expect(page.getByRole("link", { name: /ห้องทั้งหมด/ })).toContainText("48 ห้อง");
  await expect(page.getByRole("link", { name: /รายได้เดือนนี้/ })).toContainText("฿ 126,500");
  await expect(page.getByRole("link", { name: /แจ้งซ่อมค้าง/ })).toContainText("3 รายการ");
  await page.screenshot({ path: "test-results/dashboard-1536.png", fullPage: true });
  await expect(page).toHaveScreenshot("dashboard-1536.png", {
    fullPage: true,
    animations: "disabled",
    maxDiffPixelRatio: 0.01,
  });
});

test("dashboard is usable on a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page);
  await expect(page.getByRole("link", { name: /ห้องทั้งหมด/ })).toContainText("48 ห้อง");
  await page.getByRole("button", { name: "เปิดเมนู" }).click();
  await expect(page.getByRole("combobox", { name: "เลือกหอพัก" }).last()).toBeVisible();
  await page.screenshot({ path: "test-results/dashboard-390.png", fullPage: true });
  await expect(page).toHaveScreenshot("dashboard-390.png", {
    fullPage: true,
    animations: "disabled",
    maxDiffPixelRatio: 0.01,
  });
});
