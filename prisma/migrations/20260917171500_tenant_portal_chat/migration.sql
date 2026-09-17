CREATE TYPE "PortalTokenType" AS ENUM ('INVITE', 'RESET');
CREATE TYPE "ChatSenderType" AS ENUM ('STAFF', 'TENANT');

CREATE TABLE "TenantAccount" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TenantAccount_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TenantAccessToken" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "type" "PortalTokenType" NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TenantAccessToken_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Conversation" (
    "id" TEXT NOT NULL,
    "dormitoryId" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "staffReadAt" TIMESTAMP(3),
    "tenantReadAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "senderType" "ChatSenderType" NOT NULL,
    "senderUserId" TEXT,
    "senderTenantAccountId" TEXT,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChatMessage_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ChatMessage_sender_check" CHECK (
      ("senderType" = 'STAFF' AND "senderUserId" IS NOT NULL AND "senderTenantAccountId" IS NULL)
      OR
      ("senderType" = 'TENANT' AND "senderUserId" IS NULL AND "senderTenantAccountId" IS NOT NULL)
    )
);

CREATE UNIQUE INDEX "TenantAccount_tenantId_key" ON "TenantAccount"("tenantId");
CREATE UNIQUE INDEX "TenantAccount_email_key" ON "TenantAccount"("email");
CREATE UNIQUE INDEX "TenantAccessToken_tokenHash_key" ON "TenantAccessToken"("tokenHash");
CREATE INDEX "TenantAccessToken_tenantId_type_expiresAt_idx"
ON "TenantAccessToken"("tenantId", "type", "expiresAt");
CREATE UNIQUE INDEX "Conversation_tenantId_key" ON "Conversation"("tenantId");
CREATE INDEX "Conversation_dormitoryId_createdAt_idx"
ON "Conversation"("dormitoryId", "createdAt");
CREATE INDEX "ChatMessage_conversationId_createdAt_idx"
ON "ChatMessage"("conversationId", "createdAt");

ALTER TABLE "TenantAccount" ADD CONSTRAINT "TenantAccount_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TenantAccessToken" ADD CONSTRAINT "TenantAccessToken_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_dormitoryId_fkey"
FOREIGN KEY ("dormitoryId") REFERENCES "Dormitory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_tenantId_fkey"
FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ChatMessage" ADD CONSTRAINT "ChatMessage_conversationId_fkey"
FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ChatMessage" ADD CONSTRAINT "ChatMessage_senderUserId_fkey"
FOREIGN KEY ("senderUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ChatMessage" ADD CONSTRAINT "ChatMessage_senderTenantAccountId_fkey"
FOREIGN KEY ("senderTenantAccountId") REFERENCES "TenantAccount"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
