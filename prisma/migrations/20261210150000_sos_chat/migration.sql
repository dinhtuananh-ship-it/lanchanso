CREATE TABLE "SosChat" (
  "id" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "guestTokenHash" TEXT NOT NULL,
  "learnerId" TEXT,
  "adminReadAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SosChat_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SosMessage" (
  "id" TEXT NOT NULL,
  "chatId" TEXT NOT NULL,
  "sender" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SosMessage_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SosChat_guestTokenHash_key" ON "SosChat"("guestTokenHash");
CREATE INDEX "SosChat_updatedAt_idx" ON "SosChat"("updatedAt");
CREATE INDEX "SosMessage_chatId_createdAt_idx" ON "SosMessage"("chatId", "createdAt");
ALTER TABLE "SosChat" ADD CONSTRAINT "SosChat_learnerId_fkey" FOREIGN KEY ("learnerId") REFERENCES "Learner"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SosMessage" ADD CONSTRAINT "SosMessage_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "SosChat"("id") ON DELETE CASCADE ON UPDATE CASCADE;
