ALTER TABLE "SosChat" ADD COLUMN "guestName" TEXT;
ALTER TABLE "SosChat" ADD COLUMN "isPublic" BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX "SosChat_isPublic_updatedAt_idx" ON "SosChat"("isPublic", "updatedAt");
