---
name: Phase 2 CRUD
overview: แทนที่หน้า placeholder ด้วย CRUD ทั้ง 6 โมดูล (ห้องพัก, ผู้เช่า, สัญญาเช่า, การชำระเงิน, รายจ่าย, แจ้งซ่อม) ในสไตล์ Dashboard เดิม รวมกฎธุรกิจที่ผูกสถานะห้อง/สัญญา และแจ้งเตือนอัตโนมัติตาม SPEC §6
todos:
  - id: shell-authz
    content: Split dashboard rail off CRUD pages; add requireSessionDorm + lightweight sidebar query
    status: completed
  - id: domain-notifications
    content: Domain helpers + auto notifications (SPEC §6) with unit tests
    status: completed
  - id: crud-rooms-tenants
    content: Rooms and tenants list/create/edit/detail replacing placeholders
    status: completed
  - id: crud-leases
    content: Leases CRUD with occupancy rules, end/cancel, expiring notification
    status: completed
  - id: crud-finance
    content: "Finance page: payments + expenses; record payment from quick menu"
    status: completed
  - id: crud-maintenance
    content: Maintenance list/create/detail/status + e2e happy path across modules
    status: completed
isProject: false
---

# Phase 2: CRUD หลักของ DormPlus

DESIGN.md ไม่มีหน้าจอรายการ/ฟอร์ม — ใช้ token และแพทเทิร์นจาก Dashboard (การ์ดขาว, badge สถานะ, ตัวอักษรไทย, ระยะ 20px) ให้เรียบง่ายที่สุด แล้วอัปเดต [DESIGN.md](DESIGN.md) ให้มีสเปกหน้า list/form/detail ย่อ ๆ ตาม RULES §7

นอกขอบเขต: รายงาน, ข้อความ real-time, ตั้งค่า, หลายหอ (Phase 3)

## สถานะปัจจุบัน

ทุก route ในแผนมีอยู่แล้วแต่เป็น placeholder “กำลังพัฒนา” ใน [src/components/layout/PlaceholderPage.tsx](src/components/layout/PlaceholderPage.tsx)

[src/app/(dashboard)/layout.tsx](src/app/(dashboard)/layout.tsx) ดึง `getDashboardSummary` และแสดง right rail (แจ้งเตือน / เมนูด่วน / promo) ทุกหน้า — หน้า CRUD จะแน่นและช้า ต้องแยก layout หน้าหลักออกจากหน้ารายการ

Schema ใน [prisma/schema.prisma](prisma/schema.prisma) รองรับทั้ง 6 โมดูลแล้ว ไม่เพิ่มตารางใหม่ ยกเว้นถ้าต้องเก็บว่าแจ้ง `LEASE_EXPIRING` ไปแล้ว (ดูด้านล่าง)

## ค่าเริ่มต้นของเฟสนี้

- หน้ารายการ + สร้าง + แก้ไข + รายละเอียด ของทั้ง 6 โมดูล
- ลบได้เฉพาะเมื่อปลอดภัย (เช่น ห้องว่างไม่มีสัญญา, แจ้งซ่อมที่ยกเลิกได้) มีหน้ายืนยันภาษาไทย ไม่ hard-delete ประวัติชำระเงิน
- Mutation ผ่าน Server Actions + Zod ไม่เพิ่ม REST ชุดใหญ่ (คง [src/app/api/dashboard/summary/route.ts](src/app/api/dashboard/summary/route.ts) ไว้)
- กรองทุก query ด้วย `dormitoryId` จาก session ห้ามเชื่อค่าจาก client
- เงินรับเป็นบาทในฟอร์ม เก็บสตางค์ใน DB แสดงผ่าน `lib/format.ts`
- สร้าง Notification อัตโนมัติตาม SPEC §6

## แยก shell ของหน้ารายการ

```mermaid
flowchart TB
  layoutGroup["app/(dashboard)/layout.tsx"] --> sidebar["Sidebar + Topbar"]
  home["page.tsx หน้าหลัก"] --> rail["Right rail Dashboard"]
  crud["rooms/tenants/leases/finance/maintenance"] --> mainOnly["main เต็มความกว้าง"]
  layoutGroup --> home
  layoutGroup --> crud
```

- ดึงข้อมูล sidebar แบบเบา (ชื่อหอ, จำนวนห้อง/ผู้เช่า, unread) ไม่เรียก summary ทั้งก้อน
- Right rail อยู่เฉพาะหน้า `/`
- ใช้คอมโพเนนต์ร่วม: ตารางในการ์ด, ฟิลเตอร์, ปุ่มหลัก, ฟอร์ม, empty/error ตาม DESIGN.md §5

## กฎธุรกิจ (ต้องมี unit test)

เขียนเป็น pure/domain functions ใน `src/lib/` เช่น `rooms.ts`, `leases.ts`, `payments.ts`, `notifications.ts`

- สร้างสัญญา `ACTIVE` ได้เฉพาะห้อง `VACANT` และห้องนั้นยังไม่มีสัญญา ACTIVE → ตั้งห้องเป็น `OCCUPIED`
- จบ/ยกเลิกสัญญา ACTIVE ห้องเดียว → ห้องเป็น `VACANT` + แจ้ง `ROOM_AVAILABLE`
- ห้องที่มีผู้เช่าห้ามลบ; แก้ค่าเช่ารายเดือนของห้องได้ แต่สัญญา ACTIVE ใช้ `Lease.rent` เป็นยอดเรียกเก็บ
- บันทึกชำระผูก `leaseId`; ถ้าสถานะเป็น `PAID` ต้องมี `paidAt` และสร้าง `PAYMENT_RECEIVED` ครั้งเดียวตอนเปลี่ยนเป็น PAID
- `PENDING` ที่ `period` ก่อนเดือนปัจจุบัน (Asia/Bangkok) แสดงเป็น `OVERDUE` (อัปเดตตอนอ่านหรือตอนบันทึก)
- สร้างแจ้งซ่อม → `MAINTENANCE_NEW`; เปลี่ยนสถานะได้ตาม `PENDING | IN_PROGRESS | DONE | CANCELLED`
- สัญญา ACTIVE ที่เหลือ ≤ 30 วัน: สร้าง `LEASE_EXPIRING` ครั้งเดียวต่อสัญญา — เก็บ flag ใน Notification (เช่น `href` เป็น `/leases/{id}` แล้วกันซ้ำตอนสร้าง) ไม่ต้องมี cron ในเฟสนี้ ให้เรียกตอนบันทึกสัญญาและตอนโหลดรายการสัญญา

## โมดูลและ route

ลำดับลงมือให้ Dashboard และเมนูด่วนใช้ได้จริงตั้งแต่ต้นทาง:

**1. ห้องพัก** — [src/app/(dashboard)/rooms/](src/app/(dashboard)/rooms/)
- รายการ: ค้นเลขห้อง, กรอง มีผู้เช่า/ว่าง, แสดงชั้น ค่าเช่า ผู้เช่า badge
- สร้าง/แก้: เลขห้อง (unique ต่อหอ), ชั้น, ค่าเช่ารายเดือน (บาท), รูปปกเป็น URL ได้
- รายละเอียด `/rooms/[id]`: ข้อมูลห้อง, สัญญา ACTIVE, ปุ่มสร้างสัญญาถ้าว่าง

**2. ผู้เช่า** — [src/app/(dashboard)/tenants/](src/app/(dashboard)/tenants/)
- รายการ: ค้นชื่อ, กรองเพศ
- สร้าง/แก้: คำนำหน้า, ชื่อ, นามสกุล, เพศ, เบอร์โทร (ไม่ log)
- รายละเอียด: สัญญาที่เกี่ยวข้อง; ห้ามลบถ้ามีสัญญา ACTIVE
- ฟอร์ม `/tenants/new` จากเมนูด่วน

**3. สัญญาเช่า** — [src/app/(dashboard)/leases/](src/app/(dashboard)/leases/)
- รายการ: กรอง ACTIVE/ENDED/CANCELLED, ใกล้หมด ≤ 30 วัน
- สร้าง `/leases/new`: เลือกห้องว่าง + ผู้เช่า, วันเริ่ม/สิ้นสุด, ค่าเช่า, มัดจำ
- รายละเอียด: จบสัญญา / ยกเลิก (confirmation)

**4. การเงิน** — [src/app/(dashboard)/finance/](src/app/(dashboard)/finance/)
- หน้าเดียวสองส่วน (หรือแท็บ): การชำระค่าเช่า และรายจ่าย
- `/finance/payments/new`: เลือกสัญญา ACTIVE, งวด `YYYY-MM`, ยอด, สถานะ
- สร้าง/แก้รายจ่าย: หมวด, ยอด, วันที่, หมายเหตุ
- ห้ามลบรายการ PAID ย้อนหลังในเฟสนี้ (แก้สถานะได้ถ้ายังไม่ PAID)

**5. แจ้งซ่อม** — [src/app/(dashboard)/maintenance/](src/app/(dashboard)/maintenance/)
- รายการ: กรองสถานะ, แสดงห้อง
- `/maintenance/new` และ `/maintenance/[id]`: หัวข้อ, ห้อง, สถานะ

## ชั้นข้อมูล

- `src/lib/authz.ts` — `requireSessionDorm()` รวม membership check ที่ตอนนี้กระจายใน dashboard
- `src/lib/notifications.ts` — สร้างแจ้งเตือน 4 ประเภท ตามตาราง SPEC §6
- `src/lib/{rooms,tenants,leases,payments,expenses,maintenance}.ts` — query/mutate กรอง `dormitoryId`, ไม่ N+1
- ข้อความใหม่ทั้งหมดใน [src/lib/i18n/th.ts](src/lib/i18n/th.ts)

## การทดสอบ

- Unit: กฎห้องว่าง/ทับสัญญา, change เป็น PAID สร้างแจ้งเตือนครั้งเดียว, occupancy หลังจบสัญญา, OVERDUE จาก period
- E2E: ล็อกอินแล้วสร้างห้องว่าง → สร้างผู้เช่า → สร้างสัญญา → บันทึกค่าเช่า PAID → เห็นยอด/แจ้งเตือนบน Dashboard; สร้างแจ้งซ่อมแล้วเห็นในรายการ
- ผ่าน `pnpm lint && pnpm typecheck && pnpm test` ก่อนถือว่าชิ้นงานเสร็จ

## สิ่งที่ต้องอัปเดตเอกสาร

- [SPEC.md](SPEC.md) §3 โครงสร้างโฟลเดอร์ + ถ้ามี field กันซ้ำ LEASE_EXPIRING ให้ใส่ §4
- [DESIGN.md](DESIGN.md) เพิ่มสเปกย่อหน้า list/form (ความกว้างตาราง, ปุ่มบันทึก, แท็บการเงิน)
