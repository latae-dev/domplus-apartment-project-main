CREATE TABLE "FileAsset" (
    "id" TEXT NOT NULL,
    "dormitoryId" TEXT NOT NULL,
    "uploaderId" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "storageKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FileAsset_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FileAsset_storageKey_key" ON "FileAsset"("storageKey");
CREATE INDEX "FileAsset_dormitoryId_createdAt_idx"
ON "FileAsset"("dormitoryId", "createdAt");

ALTER TABLE "FileAsset"
ADD CONSTRAINT "FileAsset_dormitoryId_fkey"
FOREIGN KEY ("dormitoryId") REFERENCES "Dormitory"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "FileAsset"
ADD CONSTRAINT "FileAsset_uploaderId_fkey"
FOREIGN KEY ("uploaderId") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
