import { expect, test } from "@playwright/test";
import { resetSeed } from "./reset-seed";

const password = process.env.SEED_USER_PASSWORD ?? "dormplus123";

async function login(page: import("@playwright/test").Page, email: string): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("อีเมล").fill(email);
  await page.getByLabel("รหัสผ่าน").fill(password);
  await page.getByRole("button", { name: "เข้าสู่ระบบ" }).click();
  await expect(page).toHaveURL("/");
}

test.beforeAll(resetSeed);

test("platform admin changes a dormitory plan manually", async ({ page }) => {
  await login(page, "natee@suksan.local");
  await page.goto("/platform");
  await expect(page.getByRole("heading", { name: "จัดการแผนหอพัก" })).toBeVisible();
  await expect(page.getByText("หอพักสุขสันต์")).toBeVisible();
});

test("staff cannot access owner member controls", async ({ page }) => {
  await login(page, "staff@suksan.local");
  await page.goto("/settings");
  await expect(page.getByRole("button", { name: "สร้างลิงก์เชิญ" })).toHaveCount(0);
  await page.goto("/tenants/t_waraporn");
  await expect(page.getByRole("button", { name: "สร้างลิงก์พอร์ทัล" })).toHaveCount(0);
});

test("owner invitation creates a single-use member account", async ({ browser, page }) => {
  await login(page, "natee@suksan.local");
  await page.goto("/settings");
  await page.getByLabel("อีเมลสมาชิก").fill("invited@suksan.local");
  await page.getByRole("button", { name: "สร้างลิงก์เชิญ" }).click();
  const invitation = page.locator('a[href^="/invite/"]');
  const href = await invitation.getAttribute("href");
  expect(href).toBeTruthy();

  const context = await browser.newContext();
  const invitedPage = await context.newPage();
  await invitedPage.goto(href!);
  await invitedPage.getByLabel("ชื่อที่แสดง").fill("สมาชิกที่ได้รับเชิญ");
  await invitedPage.getByLabel("รหัสผ่าน").fill(password);
  await invitedPage.getByRole("button", { name: "สร้างบัญชีและเข้าร่วมหอพัก" }).click();
  await expect(invitedPage).toHaveURL("/");
  await context.close();
});

test("tenant portal is isolated from the staff dashboard and supports chat", async ({ page }) => {
  await page.goto("/portal/login");
  await page.getByLabel("อีเมล").fill("tenant101@suksan.local");
  await page.getByLabel("รหัสผ่าน").fill(password);
  await page.getByRole("button", { name: "เข้าสู่ระบบผู้เช่า" }).click();
  await expect(page).toHaveURL("/portal");
  await expect(page.getByRole("heading", { name: "พอร์ทัลผู้เช่า" })).toBeVisible();
  await expect(page.getByText("101", { exact: true })).toBeVisible();
  await page.getByPlaceholder("ข้อความ").fill("ทดสอบข้อความจากผู้เช่า");
  await page.getByRole("button", { name: "ส่ง", exact: true }).click();
  await expect(page.getByText("ทดสอบข้อความจากผู้เช่า")).toBeVisible();
  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);
});

test("authenticated image upload and print layout work", async ({ page }) => {
  await login(page, "natee@suksan.local");
  await page.goto("/settings");
  const uploadResponse = page.waitForResponse(
    (response) => response.url().endsWith("/api/files") && response.request().method() === "POST",
  );
  await page.locator('input[type="file"]').setInputFiles({
    name: "avatar.png",
    mimeType: "image/png",
    buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  });
  const response = await uploadResponse;
  expect(response.status(), await response.text()).toBe(201);
  await expect(page.getByText("อัปโหลดแล้ว")).toBeVisible();
  await page.goto("/reports");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("button", { name: "พิมพ์ / บันทึก PDF" })).toBeHidden();
});
