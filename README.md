# DormPlus

ระบบจัดการหอพักภาษาไทยบน Next.js, PostgreSQL และ Prisma รองรับหลายหอ รายงาน การแจ้งเตือน สมาชิก ไฟล์ภายในระบบ audit log และพอร์ทัลผู้เช่า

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
- dormplus123

## ตรวจสอบคุณภาพ

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
```

ดูขั้นตอน backup, restore และข้อจำกัด single-instance ที่ `docs/OPERATIONS.md`

## มีอะไรบ้าง


| ไฟล์                             | เนื้อหา                                                              |
| -------------------------------- | -------------------------------------------------------------------- |
| `DESIGN.md`                      | ระบบดีไซน์: สี ฟอนต์ ระยะ layout และสเปกทุกคอมโพเนนต์                |
| `SPEC.md`                        | ขอบเขตงาน, data model, สูตร KPI, API, seed data, acceptance criteria |
| `RULES.md`                       | กฎการเขียนโค้ด ภาษา วันที่/เงิน accessibility ความปลอดภัย            |
| `AGENT.md`                       | คู่มือสำหรับ AI agent ทั่วไป: setup, ลำดับงาน, definition of done    |
| `CLAUDE.md`                      | ไฟล์ memory สำหรับ Claude Code (import ไฟล์อื่นอัตโนมัติ)            |
| `assets/reference-dashboard.png` | ภาพหน้าจอต้นแบบ                                                      |




## วิธีใช้

1. แตก zip ไว้ที่ root ของโปรเจกต์ (ระดับเดียวกับ `package.json`)
2. ถ้าใช้ Codex / Cursor / เครื่องมือที่อ่าน `AGENTS.md` ให้รัน `ln -s AGENT.md AGENTS.md` (หรือเปลี่ยนชื่อไฟล์)
3. สั่ง agent ว่า: *"อ่าน AGENT.md แล้วเริ่ม Phase 1"*



## หมายเหตุ

- ค่าสีและฟอนต์ถอดจากภาพหน้าจอแบบประมาณ ถ้ามีไฟล์ดีไซน์ต้นฉบับให้ปรับตาม
- Tech stack ใน SPEC.md เป็นข้อเสนอ เปลี่ยนได้ตามทีม
- ชื่อบุคคลและข้อมูลทั้งหมดเป็นข้อมูลสมมติ
- ดูข้อสังเกตเรื่องจุดที่ภาพดีไซน์ขัดกันเองได้ที่ `SPEC.md` §11

