---
name: Phase 1 Dashboard
overview: Scaffold DormPlus จากศูนย์ แล้วสร้างหน้า Dashboard Phase 1 ให้ตรงภาพอ้างอิง โดยดึงข้อมูลจริงจาก Prisma seed ไม่ hard-code ตัวเลขในคอมโพเนนต์
todos:
  - id: copy-ref-scaffold
    content: Copy image.png to assets/reference-dashboard.png; scaffold Next.js + tokens + scripts; point DATABASE_URL at existing postgres_db
    status: completed
  - id: prisma-seed
    content: Prisma schema (SPEC §4) + seed.ts matching SPEC §8 numbers
    status: completed
  - id: format-kpi-tests
    content: lib/format.ts and lib/kpi.ts with unit tests before UI
    status: completed
  - id: dashboard-api
    content: lib/dashboard.ts + GET /api/dashboard/summary with Auth.js and dormitory membership checks
    status: completed
  - id: layout-cards
    content: Sidebar, Topbar, then dashboard cards with loading/empty/error; compose page grid
    status: completed
  - id: responsive-placeholders-e2e
    content: Responsive breakpoints, menu placeholders, Playwright e2e + visual check vs reference
    status: completed
isProject: false
---

# Phase 1: DormPlus Dashboard

สร้างเว็บแอปจากศูนย์ตาม [AGENT.md](AGENT.md) โดยยึด [RULES.md](RULES.md) > [SPEC.md](SPEC.md) > [DESIGN.md](DESIGN.md) > ภาพอ้างอิง

ภาพอ้างอิงอยู่ที่ [image.png](image.png) (ยังไม่มี `assets/reference-dashboard.png`) — ตอนเริ่มงานให้คัดลอกไปที่ `assets/reference-dashboard.png` แล้วเปิดดูทุกครั้งก่อนแก้ UI

## สถานะปัจจุบัน

โฟลเดอร์มีแค่ชุดสเปก ไม่มี `package.json`, โค้ด, หรือ Prisma งานนี้คือ greenfield ทั้งแอป

## ค่าเริ่มต้น (spec ไม่ล็อก)

- Stack ตาม SPEC §2: Next.js App Router, TypeScript strict, Tailwind + shadcn/ui, Recharts, Prisma + PostgreSQL, Zod, Auth.js, Vitest, Playwright, pnpm
- Auth: Auth.js Credentials + ผู้ใช้จาก seed (ยังไม่ต่อ Google/Supabase)
- ข้อความ UI รวมที่ `src/lib/i18n/th.ts`
- PostgreSQL: ใช้ container `postgres_db` ที่เปิดอยู่แล้ว ไม่สร้าง Docker Compose ในโปรเจกต์นี้
- หน้าอื่นนอก Dashboard เป็น placeholder "กำลังพัฒนา"

## ฐานข้อมูลที่มีอยู่ (ตรวจแล้ว)

Container ที่รันอยู่: `postgres_db` (image `postgres:16`) map พอร์ต `localhost:5432`

- User: `admin`
- Password: `password`
- Database ที่มีอยู่: `admin`, `postgres`, `raot_db_qas` — **ยังไม่มี `dormplus`**
- Adminer: `adminer_ui` ที่พอร์ต 8080 (ใช้ดูข้อมูลได้ ไม่ต้องติดตั้งเพิ่ม)

ตอน setup:

1. สร้าง database ใหม่ชื่อ `dormplus` บน instance นี้ (ไม่ใช้ `raot_db_qas`)
2. `.env` / `.env.example`:
   `DATABASE_URL="postgresql://admin:password@localhost:5432/dormplus"`
3. จากนั้น `pnpm db:migrate` และ `pnpm db:seed`

ห้าม commit `.env` ไฟล์ `.env.example` ใส่ค่า local Docker นี้ได้ เพราะเป็น credential ของเครื่องพัฒนา

## ข้อขัดแย้ง SPEC §11 — ทำตามข้อเสนอใน spec

- กราฟใช้ข้อมูลเดียวกับการ์ดสรุป ไม่ตามแท่งในภาพที่สูงเกิน
- การ์ดสรุป = เดือนนี้; กราฟใส่ subtitle "3 เดือนล่าสุด"
- เวลาแจ้งเตือนห้อง 101 คำนวณจาก `createdAt` จริง (= 7 นาทีที่แล้ว เมื่อเทียบ seed clock)
- ห้องพักล่าสุดเรียง `updatedAt` desc (ไม่ตามเลขห้องในภาพ)

วันที่ใน hero เป็นค่าปัจจุบันจริง ไม่ใช่ 11 ก.ย. 2568 จากภาพ

## สถาปัตยกรรมข้อมูล

```mermaid
flowchart LR
  page["app/(dashboard)/page.tsx"] --> dashboard["lib/dashboard.ts"]
  api["GET /api/dashboard/summary"] --> dashboard
  dashboard --> kpi["lib/kpi.ts"]
  dashboard --> prisma["Prisma / PostgreSQL"]
  page --> format["lib/format.ts"]
  dashboard --> auth["Auth.js session + dormitory membership"]
```

หน้า Dashboard เป็น Server Component เรียก `lib/dashboard.ts` โดยตรง API route ใช้ฟังก์ชันชุดเดียวกัน เงินใน DB เป็นสตางค์ API/UI ส่ง-แสดงเป็นบาท วันเวลาใน DB เป็น UTC แสดงด้วย `Asia/Bangkok` ผ่าน `Intl.DateTimeFormat("th-TH")`

## โครงสร้างไฟล์หลักที่จะสร้าง

- `src/app/(dashboard)/layout.tsx` — Sidebar + Topbar
- `src/app/(dashboard)/page.tsx` — ประกอบการ์ดตาม grid ใน DESIGN.md §3
- `src/app/api/dashboard/summary/route.ts`
- `src/components/layout/Sidebar.tsx`, `Topbar.tsx`
- `src/components/dashboard/` — HeroBanner, KpiCard, IncomeExpenseCard, RoomStatusCard, LatestRoomsTable, RecentPaymentsList, NotificationsPanel, QuickMenu, PromoCard
- `src/lib/format.ts`, `kpi.ts`, `dashboard.ts`, `db.ts`, `i18n/th.ts`
- `prisma/schema.prisma`, `prisma/seed.ts`
- หน้า placeholder: `rooms`, `tenants`, `leases`, `finance`, `maintenance`, `reports`, `messages`, `settings`, `notifications`, `help`

## ลำดับลงมือ

**1. Scaffold**
- Next.js + Tailwind theme ตาม DESIGN.md §8, ฟอนต์ Prompt + Mali
- shadcn/ui, สคริปต์ `dev` / `lint` / `typecheck` / `test` / `test:e2e` / `db:migrate` / `db:seed`
- `.env.example` ชี้ไปที่ `postgres_db` ตามด้านบน ไม่เพิ่ม `docker-compose.yml`

**2. Schema + seed**
- Prisma ตาม SPEC §4
- Seed ตาม SPEC §8 ให้ได้ 48 ห้อง, ผู้เช่า 42 (ชาย 18 / หญิง 24), รายรับ/รายจ่าย ก.ค.–ก.ย. ที่ทำให้ได้ changePct +12 / +5 / +18, แจ้งซ่อมค้าง 3, แจ้งเตือน 4 (unread 3)

**3. Pure functions + unit test ก่อน UI**
- `format.ts` ตาม SPEC §9
- `kpi.ts` ตาม SPEC §5 รวมทิศสีรายจ่าย (ขึ้น = แดง)

**4. Data layer + API**
- `dashboard.ts` query รวม ไม่ N+1 กรอง `dormitoryId` ที่ผู้ใช้เป็นสมาชิก
- API: ไม่ล็อกอินหรือไม่ใช่สมาชิก → 403; เงินใน response เป็นบาท

**5. Layout แล้วการ์ดทีละใบ**
- แต่ละการ์ดมี loading (skeleton) / empty / error ของตัวเอง
- คลิกไป route ตาม DESIGN.md §4
- Badge กระดิ่ง: 0 ซ่อน, เกิน 99 เป็น `99+`

**6. Responsive + placeholder + e2e**
- Breakpoint ตาม DESIGN.md §3.2 ห้าม body เลื่อนแนวนอน
- E2E: โหลด Dashboard ด้วย seed แล้วเห็น "48 ห้อง", "฿ 126,500", "3 รายการ"
- เทียบ screenshot 1536px และ 390px กับภาพอ้างอิง

## Definition of Done

ผ่าน `pnpm lint && pnpm typecheck && pnpm test && pnpm build` และ checklist ใน SPEC §10 ไม่มีตัวเลขจากภาพ hard-code ในคอมโพเนนต์

## นอกขอบเขต Phase 1

CRUD ห้อง/ผู้เช่า/สัญญา/การเงิน/แจ้งซ่อม, รายงาน, ข้อความ real-time, หลายหอต่อบัญชี
