---
name: Phase 3 Ops
overview: "SPEC กำหนดไว้ 3 เฟส และ Phase 3 เป็นเฟสสุดท้าย: แทนที่ placeholder ของรายงาน ข้อความ แจ้งเตือน ตั้งค่า และสลับหลายหอ โดยไม่เพิ่ม dependency — ใช้ SSE ในโปรเซสเดียว และหน้าจอง่ายตามสไตล์ Dashboard"
todos:
  - id: schema-switch
    content: Add Message model + seed second dorm; Auth.js session.update to switch dormitoryId; sidebar switcher
    status: completed
  - id: notifications-sse
    content: Notifications list/mark-read + in-process SSE for unread badge
    status: completed
  - id: reports
    content: "Reports page: month KPIs, tables, 12-month chart, CSV export"
    status: completed
  - id: messages
    content: Dorm message board list + compose
    status: completed
  - id: settings
    content: "Settings: profile, password, dorm name, members, sign out"
    status: completed
  - id: e2e-docs
    content: Unit/e2e for report/notify/switch; update SPEC.md and DESIGN.md
    status: completed
isProject: false
---

# Phase 3: รายงาน ข้อความ แจ้งเตือน ตั้งค่า หลายหอ

ตาม [SPEC.md](SPEC.md) §1 โปรเจกต์มี **3 เฟส** (ไม่มี Phase 4 ในสเปก):

- Phase 1 — Dashboard (เสร็จ)
- Phase 2 — CRUD หลัก (เสร็จ)
- **Phase 3 (สุดท้าย)** — รายงาน, ข้อความ, แจ้งเตือน, ตั้งค่า, หลายหอต่อบัญชี

นอกขอบเขต: หน้าช่วยเหลือ (`/help` คง placeholder), แชทกับผู้เช่า, PDF, สร้างหอใหม่จาก UI, ระบบสมาชิกชวนคนเข้าหอ

DESIGN.md ไม่มีหน้าจอเหล่านี้ — ใช้ token / การ์ด / ตารางจาก Phase 2 แล้วอัปเดต [DESIGN.md](DESIGN.md) §9 ตาม RULES §7

**ค่าเริ่มต้นที่ spec ไม่ได้ระบุ (จะแจ้งในสรุปตอนทำ):**

- ไม่เพิ่ม npm package (RULES §8) — real-time ใช้ **SSE** ของ Next.js + EventEmitter ในโปรเซสเดียว (พอสำหรับ local; ไม่มี Redis)
- ข้อความ = บอร์ดโน้ตของสมาชิกหอ ไม่ใช่แชทรายห้อง
- สลับหอจากการ์ด sidebar ไม่มีวิซาร์ดสร้างหอ

## สถานะปัจจุบัน

ทั้ง 5 หน้ายังเป็น `PlaceholderPage`: [reports](src/app/(dashboard)/reports/page.tsx), [messages](src/app/(dashboard)/messages/page.tsx), [notifications](src/app/(dashboard)/notifications/page.tsx), [settings](src/app/(dashboard)/settings/page.tsx)

Schema มี `DormitoryMember` และ session `dormitoryId` แล้ว แต่ [src/auth.ts](src/auth.ts) หยิบแค่ `user.dormitories[0]` — สลับหอไม่ได้

`Notification.readAt` มีแล้ว แต่ยังไม่มีหน้า list / mark-read

ไม่มีโมเดล `Message`

Dashboard KPI ใน [src/lib/kpi.ts](src/lib/kpi.ts) / [src/lib/dashboard.ts](src/lib/dashboard.ts) ใช้ต่อที่หน้ารายงานได้

```mermaid
flowchart LR
  crud[Phase2 CRUD] --> notifyFn[notifications.ts]
  notifyFn --> db[(PostgreSQL)]
  notifyFn --> hub[inProcess SSE hub]
  hub --> badge[Topbar badge]
  db --> reports["/reports"]
  db --> inbox["/messages"]
  db --> notifPage["/notifications"]
  switcher[Sidebar dorm switch] --> jwt[Auth.js JWT dormitoryId]
  jwt --> queries[ทุก query กรองหอปัจจุบัน]
```

## 1. Schema + สลับหอ

เพิ่มตารางข้อความ (migration ใหม่ ไม่แก้ไฟล์ migration เก่า):

```
model Message {
  id           String
  dormitoryId  String
  authorId     String
  body         String
  createdAt    DateTime @default(now())
}
```

กรองทุก query ด้วยหอจาก session ตามเดิม

สลับหอ:

- Server Action ตรวจ `DormitoryMember` แล้ว `session.update({ dormitoryId })` ใน Auth.js JWT callback (`trigger === "update"`)
- การ์ดหอใน [Sidebar.tsx](src/components/layout/Sidebar.tsx) เป็นตัวเลือกหอที่ user เป็นสมาชิก
- Seed หอที่สองเล็ก ๆ (เช่น 2–3 ห้อง) ให้ e2e สลับได้ — ตัวเลข Dashboard ของหอหลักยังตรง seed เดิมเมื่ออยู่หอสุขสันต์

## 2. แจ้งเตือน

แทนที่ `/notifications`:

- รายการของหอปัจจุบัน เรียง `createdAt` desc, badge อ่าน/ยังไม่อ่าน
- Mark one / mark all read (อัปเดต `readAt`)
- คลิกแถวไป `href` ที่มีอยู่แล้วจาก Phase 2

Real-time:

- `GET /api/notifications/stream` เป็น SSE
- หลัง `notify*` ใน [src/lib/notifications.ts](src/lib/notifications.ts) (และตอนมีข้อความใหม่) ยิง event ให้ client ของหอนั้น
- Topbar subscribe แล้วรีเฟรชจำนวน unread — ไม่เพิ่ม Pusher/Socket.io

## 3. รายงาน — `/reports`

เลือกเดือน (Asia/Bangkok) แล้วแสดงการ์ดจากสูตรเดิมใน `kpi.ts`: รายรับ รายจ่าย กำไร occupancy แจ้งซ่อมค้าง

ตาราง: ชำระเกินกำหนด, สัญญาใกล้หมด ≤ 30 วัน, แจ้งซ่อมเปิด

กราฟ 12 เดือนด้วย Recharts ที่มีอยู่แล้ว

ส่งออก CSV จาก Server Action / route (text/csv) ไม่ใส่ lib PDF

เมนูด่วน `/reports` ใช้ได้จริง

## 4. ข้อความ — `/messages`

บอร์ดต่อหอ: รายการ + ฟอร์มส่งข้อความสั้น, แสดงชื่อผู้เขียนและเวลา พ.ศ.

Topbar ไอคอนข้อความชี้มาหน้านี้ตามเดิม

## 5. ตั้งค่า — `/settings`

- โปรไฟล์: ชื่อที่แสดง, URL รูป, เปลี่ยนรหัสผ่าน (bcrypt ที่มีอยู่)
- หอปัจจุบัน: แก้ชื่อหอ; แผน FREE/PREMIUM แสดงอย่างเดียว
- รายชื่อสมาชิกหอ (อ่านอย่างเดียว)
- ออกจากระบบ (`signOut`)

## การทดสอบและเอกสาร

- Unit: รวมยอดรายงานตามเดือน, mark-read ลด unread, สลับหอต้องเป็นสมาชิก
- E2E: ล็อกอินหอหลัก → เปิดรายงานเห็นยอดเดือนนี้; ส่งข้อความแล้วเห็นในรายการ; อ่านแจ้งเตือนแล้ว badge ลด; สลับไปหอสองแล้วชื่อหอ/จำนวนห้องเปลี่ยน แล้วกลับหอหลัก
- อัปเดต [SPEC.md](SPEC.md) §3–4 (Message, สลับหอ) และ [DESIGN.md](DESIGN.md) §9
- ผ่าน `pnpm lint && pnpm typecheck && pnpm test`
