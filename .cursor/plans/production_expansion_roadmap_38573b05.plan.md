---
name: Production Expansion Roadmap
overview: ยกระดับ DormPlus จากระบบครบ 3 เฟสให้พร้อม production พร้อมฟีเจอร์อนาคตทั้งหมด โดยไม่เพิ่ม npm dependency หรือบริการภายนอก ใช้ PostgreSQL, local filesystem, SSE เดิม และ billing แบบปรับแผนด้วยผู้ดูแลระบบ
todos:
  - id: data-integrity
    content: Add tenant dorm isolation, safe backfill, active-lease locking, payment and notification uniqueness
    status: completed
  - id: security-auth
    content: Validate all inputs, harden JWT/login, add DB rate limiting and security headers
    status: completed
  - id: members-admin
    content: Implement invitations, member role lifecycle, last-owner guard, and manual plan admin
    status: completed
  - id: audit-operations
    content: Add append-only audit logs, backup/restore scripts, runbook, and initialize Git
    status: completed
  - id: file-print
    content: Implement authenticated local file storage and print-to-PDF views
    status: completed
  - id: tenant-portal-chat
    content: Build tenant portal authentication, scoped views, maintenance, and realtime chat
    status: completed
  - id: ux-performance
    content: Add card boundaries, optimize report queries, improve responsive/a11y/i18n behavior
    status: completed
  - id: verification-release
    content: Add unit/integration/e2e/visual tests, update docs, and run full release gate
    status: completed
isProject: false
---

# แผนยกระดับ DormPlus ทั้งระบบ

## หลักการและขอบเขต

- ทำเป็นลำดับเพื่อลดความเสี่ยง: data integrity → security → operational features → tenant portal/chat → UX/performance → verification
- ไม่แก้ migration เก่า; ทุก schema change ใช้ migration ใหม่และมีขั้น backfill ที่ปลอดภัย
- ไม่เพิ่ม npm dependency หรือบริการภายนอก
- Realtime ใช้ SSE แบบ process เดียวต่อไปและระบุข้อจำกัด deployment
- ไฟล์เก็บใน local filesystem หลัง authenticated route; PDF ใช้หน้า print-friendly + browser Save as PDF
- Premium เปลี่ยนแบบ manual โดย platform admin ไม่มีการรับเงินจริง

## 1. ปิดช่องโหว่การแยกข้อมูลและความถูกต้องของ DB

- เพิ่ม `Tenant.dormitoryId` และ relation/index ใน [prisma/schema.prisma](prisma/schema.prisma)
- migration แบบหลายขั้น: nullable → backfill จาก lease; tenant ที่สัมพันธ์หลายหอให้ duplicate row และ rewire lease → validate → `NOT NULL`
- แก้ [src/lib/tenants.ts](src/lib/tenants.ts), [src/lib/leases.ts](src/lib/leases.ts) และทุก action/form ให้ tenant ถูกสร้างและค้นด้วยหอปัจจุบันเท่านั้น
- เพิ่ม partial unique index ให้ห้องมี ACTIVE lease ได้หนึ่งรายการ และตรวจ/ล็อกห้องซ้ำภายใน transaction
- เพิ่ม unique `(leaseId, period)` ให้ Payment และ unique notification key สำหรับ event ที่ต้อง idempotent; แสดง error ภาษาไทยเมื่อชน constraint
- ย้ายการเปลี่ยน `OVERDUE` ออกจาก `listPayments()` ไป explicit sync job/action เพื่อให้ read path ไม่เขียน DB

## 2. Security และ authorization

- เพิ่ม Zod schema สำหรับ query params, ID params และ `switchDormitoryAction` ใน [src/lib/schemas.ts](src/lib/schemas.ts)
- ปรับ JWT update ใน [src/auth.ts](src/auth.ts) ให้โหลด membership/role จาก DB ไม่รับ role จาก payload
- เอา demo credentials ออกจาก [src/app/login/page.tsx](src/app/login/page.tsx) ใน production; seed ต้องปฏิเสธ default password เมื่อเป็น production
- ทำ PostgreSQL-backed login throttling/temporary lockout โดยไม่เพิ่ม dependency พร้อม cleanup job
- เพิ่ม CSP, HSTS, frame/referrer/content-type headers ใน [next.config.ts](next.config.ts)
- allowlist URL รูปเดิมและบังคับ upload ใหม่ผ่าน file service
- กำหนด RBAC กลาง: OWNER/MANAGER/STAFF/tenant portal/platform admin; ทุก mutation ตรวจ role ใน service ไม่พึ่งการซ่อนปุ่ม

## 3. สมาชิก หอ และ platform admin

- เพิ่ม invitation model ที่เก็บ token hash, email, role, expiry, acceptedAt; owner สร้างลิงก์และคัดลอกไปส่งเองเพราะไม่มี email service
- เพิ่ม `/invite/[token]` สำหรับบัญชีเดิมหรือสร้างบัญชีใหม่ พร้อม single-use/expiry validation
- เพิ่มเปลี่ยนบทบาท/ถอดสมาชิก โดยห้ามถอดหรือลดสิทธิ์ owner คนสุดท้าย และใช้ transaction
- เพิ่ม platform-admin role/page สำหรับเปลี่ยน FREE/PREMIUM แบบ manual พร้อม audit log; ผู้ใช้หอทั่วไปแก้ plan ไม่ได้
- ปรับ [src/app/(dashboard)/settings](src/app/(dashboard)/settings) ให้รองรับ invite, role management, dorm lifecycle และสถานะ plan

## 4. Audit log และงานปฏิบัติการ

- เพิ่ม `AuditLog` แบบ append-only เก็บ actor, dormitory, action, entity, timestamp และ metadata ที่ไม่ใส่ PII/secret
- บันทึกเหตุการณ์สำคัญ: login lockout, สมาชิก/บทบาท, สัญญา, payment/expense, deletion, dorm switch, plan change
- เพิ่มหน้า audit สำหรับ OWNER พร้อม filter และ pagination
- เพิ่มสคริปต์ `db:backup`/`db:restore` ด้วย `pg_dump`/`pg_restore`, ตรวจ environment ก่อน restore และเอกสาร recovery drill
- initialize Git repository และตรวจ `.gitignore`; ไม่สร้าง remote หรือ commit จนกว่าจะสั่ง

## 5. File upload และเอกสาร PDF

- เพิ่ม `FileAsset` metadata ที่ผูก `dormitoryId`, uploader, MIME, size และ storage key
- สร้าง file repository/service เก็บไฟล์ใต้ `storage/uploads`, ชื่อไฟล์สุ่มด้วย `crypto`, จำกัดชนิด/ขนาด/ตรวจ signature และ serve ผ่าน authenticated route
- เปลี่ยน avatar/room image จาก URL อิสระเป็น file asset โดยคง URL เดิมช่วงเปลี่ยนผ่าน
- เพิ่ม cleanup เมื่อแทนที่/ลบไฟล์และนโยบาย retention
- เพิ่มหน้ารายงาน/สัญญา print-friendly พร้อม `@media print` เพื่อ Save as PDF โดยไม่ใช้ PDF package

## 6. Tenant portal และ chat

- เพิ่ม tenant portal account ที่ผูก tenant ของหออย่างชัดเจน แยก permission จาก staff membership
- เพิ่ม invitation/reset-password flow สำหรับผู้เช่าโดยใช้ hashed single-use token
- เพิ่ม Conversation/ChatMessage ต่อ tenant/หอ พร้อม unread, pagination, authorization และ audit; ไม่ใช้ staff message board เดิมปนกัน
- เพิ่ม `/portal` สำหรับผู้เช่าดูห้อง สัญญา ประวัติชำระ แจ้งซ่อม และแชท; ห้ามเข้าหน้า staff dashboard
- ใช้ SSE hub เดิมสำหรับ local realtime และ fallback refresh; ระบุว่า multi-instance ต้องเปลี่ยน transport ภายหลัง

## 7. UX, accessibility และ performance

- แยก Dashboard เป็น Suspense/error boundaries ต่อกลุ่มการ์ด โดย reuse `CardError` ใน [src/components/ui/SurfaceCard.tsx](src/components/ui/SurfaceCard.tsx)
- optimize [src/lib/reports.ts](src/lib/reports.ts) ให้รวม 12 เดือนด้วย grouped query แทน 24 aggregate queries และรวม helper การเงินกับ dashboard
- ปรับ greeting ให้ใช้ชื่อผู้ใช้, chart domain แบบ dynamic, mobile room cards และ breakpoint right rail ให้ตรง [DESIGN.md](DESIGN.md)
- ทำ account menu รองรับ Escape, outside click, focus return และ keyboard navigation
- เพิ่ม screen-reader summary ให้กราฟ, ตรวจ focus/contrast และย้ายข้อความไทยทั้งหมดเข้า [src/lib/i18n/th.ts](src/lib/i18n/th.ts)
- ลบ dead code เช่น `PlaceholderPage` เมื่อยืนยันว่าไม่มีการใช้

## 8. Tests, documentation และ release gate

- Unit: tenant isolation/backfill helpers, RBAC, token expiry/single-use, payment/notification uniqueness, report grouping, file validation
- Integration DB: concurrent lease creation, duplicate payment, cross-dorm denial, last-owner guard, audit transaction
- E2E: OWNER/MANAGER/STAFF/tenant/platform-admin, invite, upload, print report, chat, negative authorization, mobile dorm switch
- Visual regression ที่ 1536px และ 390px เทียบ reference; ทำ test seed แยกและ deterministic โดยไม่ seed ซ้ำเกินจำเป็น
- อัปเดต [SPEC.md](SPEC.md), [DESIGN.md](DESIGN.md), [RULES.md](RULES.md), `.env.example` และ runbook backup/deployment
- release gate: `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e` ผ่าน และตรวจ migration บนสำเนาฐานข้อมูลก่อนใช้จริง

```mermaid
flowchart LR
  integrity[DataIntegrity] --> security[SecurityRBAC]
  security --> operations[MembersAuditBackup]
  operations --> files[FilesPrintPDF]
  operations --> portal[TenantPortalChat]
  files --> quality[UXPerformance]
  portal --> quality
  quality --> release[TestsDocsRelease]
```
