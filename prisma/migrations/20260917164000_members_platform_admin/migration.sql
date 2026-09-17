ALTER TABLE "User"
ADD COLUMN "isPlatformAdmin" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "DormitoryInvitation" (
    "id" TEXT NOT NULL,
    "dormitoryId" TEXT NOT NULL,
    "invitedById" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "acceptedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DormitoryInvitation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "DormitoryInvitation_tokenHash_key"
ON "DormitoryInvitation"("tokenHash");

CREATE INDEX "DormitoryInvitation_dormitoryId_email_idx"
ON "DormitoryInvitation"("dormitoryId", "email");

CREATE INDEX "DormitoryInvitation_expiresAt_idx"
ON "DormitoryInvitation"("expiresAt");

ALTER TABLE "DormitoryInvitation"
ADD CONSTRAINT "DormitoryInvitation_dormitoryId_fkey"
FOREIGN KEY ("dormitoryId") REFERENCES "Dormitory"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "DormitoryInvitation"
ADD CONSTRAINT "DormitoryInvitation_invitedById_fkey"
FOREIGN KEY ("invitedById") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
