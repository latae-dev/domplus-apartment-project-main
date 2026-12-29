# DormPlus

ระบบจัดการหอพักภาษาไทยบน Next.js, PostgreSQL และ Prisma รองรับหลายหอพัก (Multi-tenant) รายงาน การแจ้งเตือน จัดการสมาชิก ไฟล์ภายในระบบ Audit Log และพอร์ทัลผู้เช่า

## Tech Stack

- **Frontend / Full Stack:** Next.js, React, TypeScript, Tailwind CSS, Recharts
- **Backend / Database:** PostgreSQL, Prisma ORM, NextAuth, Zod
- **Testing:** Vitest, Playwright (E2E)

## เริ่มใช้งาน

```bash
pnpm install
cp .env.example .env
pnpm db:migrate
pnpm db:seed
pnpm dev
```

บัญชีตัวอย่างสำหรับ development ใช้รหัสผ่านจาก `SEED_USER_PASSWORD`:

- `natee@suksan.local` — OWNER และ platform admin
- `manager@suksan.local` — MANAGER
- `staff@suksan.local` — STAFF
- `tenant101@suksan.local` — tenant portal (เข้าที่ `/portal/login`)

## ตรวจสอบคุณภาพ

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
```

ดูขั้นตอน backup, restore และข้อจำกัด single-instance ที่ `docs/OPERATIONS.md`

## เอกสารประกอบ

| ไฟล์ | เนื้อหา |
| --- | --- |
| `DESIGN.md` | ระบบดีไซน์: สี ฟอนต์ ระยะ layout และสเปกคอมโพเนนต์ |
| `SPEC.md` | ขอบเขตงาน, data model, สูตร KPI, API, seed data, acceptance criteria |
| `RULES.md` | มาตรฐานการเขียนโค้ด ภาษา วันที่/เงิน accessibility และความปลอดภัย |
| `assets/reference-dashboard.png` | ภาพหน้าจอต้นแบบ |

> หมายเหตุ: ชื่อบุคคลและข้อมูลตัวอย่างทั้งหมดเป็นข้อมูลสมมติสำหรับทดสอบระบบ