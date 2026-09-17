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

function ymd(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

test("creates a room, tenant, lease, paid rent, and maintenance", async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 1024 });
  await login(page);

  const roomNumber = "990";
  const tenantFirst = "ทดสอบ";
  const tenantLast = "อีทูอี";
  const amount = "3210";
  const issue = "น้ำไม่ไหล E2E";
  const start = new Date();
  const end = new Date();
  end.setDate(end.getDate() + 60);

  await page.goto("/rooms/new");
  await page.getByLabel("เลขห้อง").fill(roomNumber);
  await page.getByLabel("ชั้น").fill("9");
  await page.getByLabel("ค่าเช่ารายเดือน (บาท)").fill("3500");
  await page.getByRole("button", { name: "บันทึก" }).click();
  await expect(page.getByRole("heading", { name: `ห้อง ${roomNumber}` })).toBeVisible();

  await page.goto("/tenants/new");
  await page.getByLabel("ชื่อ").fill(tenantFirst);
  await page.getByLabel("นามสกุล").fill(tenantLast);
  await page.getByLabel("เพศ").selectOption("FEMALE");
  await page.getByRole("button", { name: "บันทึก" }).click();
  await expect(page.getByRole("heading", { name: `น.ส.${tenantFirst} ${tenantLast}` })).toBeVisible();

  await page.goto("/leases/new");
  await page.getByLabel("ห้องพัก").selectOption({ label: roomNumber });
  await page.getByLabel("ผู้เช่า").selectOption({ label: `น.ส.${tenantFirst} ${tenantLast}` });
  await page.getByLabel("วันเริ่มสัญญา").fill(ymd(start));
  await page.getByLabel("วันสิ้นสุดสัญญา").fill(ymd(end));
  await page.getByLabel("ค่าเช่า (บาท)").fill("3500");
  await page.getByLabel("เงินมัดจำ (บาท)").fill("3500");
  await page.getByRole("button", { name: "บันทึก" }).click();
  await expect(page.getByRole("heading", { name: `สัญญาเช่า ห้อง ${roomNumber}` })).toBeVisible();

  await page.getByRole("link", { name: "บันทึกค่าเช่า" }).click();
  await page.getByLabel("จำนวนเงิน (บาท)").fill(amount);
  await page.getByLabel("สถานะการชำระ").selectOption("PAID");
  await page.getByRole("button", { name: "บันทึก" }).click();
  await expect(page.getByRole("heading", { name: "การเงิน" })).toBeVisible();
  await expect(page.getByText(roomNumber).first()).toBeVisible();
  await expect(page.getByText("฿ 3,210")).toBeVisible();

  await page.goto("/");
  await expect(page.getByText("ห้อง 990 - 3,210 บาท")).toBeVisible();
  await expect(page.getByText(/ห้อง 990 \| 3,210 บาท/)).toBeVisible();

  await page.goto("/maintenance/new");
  await page.getByLabel("ห้องพัก").selectOption({ label: roomNumber });
  await page.getByLabel("หัวข้อ").fill(issue);
  await page.getByRole("button", { name: "บันทึก" }).click();
  await expect(page.getByRole("heading", { name: issue })).toBeVisible();

  await page.goto("/maintenance");
  await expect(page.getByRole("link", { name: issue })).toBeVisible();
});
