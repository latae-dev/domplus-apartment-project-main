-- Isolate tenants by dormitory without losing legacy records.
ALTER TABLE "Tenant" ADD COLUMN "dormitoryId" TEXT;

-- Duplicate tenants that already have leases in more than one dormitory, then
-- point each non-primary dormitory lease at its isolated copy.
INSERT INTO "Tenant" (
    "id", "dormitoryId", "title", "firstName", "lastName", "gender", "phone", "avatarUrl"
)
SELECT
    t."id" || '__' || md5(dorms."dormitoryId"),
    dorms."dormitoryId",
    t."title",
    t."firstName",
    t."lastName",
    t."gender",
    t."phone",
    t."avatarUrl"
FROM "Tenant" t
JOIN (
    SELECT DISTINCT l."tenantId", r."dormitoryId"
    FROM "Lease" l
    JOIN "Room" r ON r."id" = l."roomId"
) dorms ON dorms."tenantId" = t."id"
JOIN (
    SELECT l."tenantId", MIN(r."dormitoryId") AS "primaryDormitoryId"
    FROM "Lease" l
    JOIN "Room" r ON r."id" = l."roomId"
    GROUP BY l."tenantId"
) primary_dorm ON primary_dorm."tenantId" = t."id"
WHERE dorms."dormitoryId" <> primary_dorm."primaryDormitoryId";

UPDATE "Lease" l
SET "tenantId" = l."tenantId" || '__' || md5(r."dormitoryId")
FROM "Room" r,
(
    SELECT l2."tenantId", MIN(r2."dormitoryId") AS "primaryDormitoryId"
    FROM "Lease" l2
    JOIN "Room" r2 ON r2."id" = l2."roomId"
    GROUP BY l2."tenantId"
) primary_dorm
WHERE l."roomId" = r."id"
  AND primary_dorm."tenantId" = l."tenantId"
  AND r."dormitoryId" <> primary_dorm."primaryDormitoryId";

UPDATE "Tenant" t
SET "dormitoryId" = primary_dorm."primaryDormitoryId"
FROM (
    SELECT l."tenantId", MIN(r."dormitoryId") AS "primaryDormitoryId"
    FROM "Lease" l
    JOIN "Room" r ON r."id" = l."roomId"
    GROUP BY l."tenantId"
) primary_dorm
WHERE primary_dorm."tenantId" = t."id"
  AND t."dormitoryId" IS NULL;

-- Preserve ambiguous orphan tenants in an inaccessible quarantine dormitory.
INSERT INTO "Dormitory" ("id", "name", "plan")
SELECT 'legacy_unassigned', 'ข้อมูลผู้เช่ารอยืนยัน', 'FREE'
WHERE EXISTS (SELECT 1 FROM "Tenant" WHERE "dormitoryId" IS NULL)
  AND NOT EXISTS (SELECT 1 FROM "Dormitory" WHERE "id" = 'legacy_unassigned');

UPDATE "Tenant"
SET "dormitoryId" = 'legacy_unassigned'
WHERE "dormitoryId" IS NULL;

ALTER TABLE "Tenant" ALTER COLUMN "dormitoryId" SET NOT NULL;
CREATE INDEX "Tenant_dormitoryId_idx" ON "Tenant"("dormitoryId");
ALTER TABLE "Tenant"
ADD CONSTRAINT "Tenant_dormitoryId_fkey"
FOREIGN KEY ("dormitoryId") REFERENCES "Dormitory"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

-- Reject inconsistent legacy rows instead of silently deleting or merging data.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "Lease"
    WHERE "status" = 'ACTIVE'
    GROUP BY "roomId"
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Cannot create active lease uniqueness index: duplicate active leases exist';
  END IF;

  IF EXISTS (
    SELECT 1 FROM "Payment"
    GROUP BY "leaseId", "period"
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Cannot create payment uniqueness index: duplicate lease periods exist';
  END IF;
END $$;

CREATE UNIQUE INDEX "Lease_one_active_per_room_key"
ON "Lease"("roomId")
WHERE "status" = 'ACTIVE';

CREATE INDEX "Lease_roomId_status_idx" ON "Lease"("roomId", "status");
CREATE UNIQUE INDEX "Payment_leaseId_period_key" ON "Payment"("leaseId", "period");

-- Lease-expiry notifications are idempotent; other notification types may
-- legitimately point to the same page more than once.
CREATE UNIQUE INDEX "Notification_lease_expiry_href_key"
ON "Notification"("dormitoryId", "type", "href")
WHERE "type" = 'LEASE_EXPIRING' AND "href" IS NOT NULL;
