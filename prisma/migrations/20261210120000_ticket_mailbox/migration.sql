ALTER TABLE "AnonymousTicket" ADD COLUMN "learnerId" TEXT;

CREATE INDEX "AnonymousTicket_learnerId_createdAt_idx" ON "AnonymousTicket"("learnerId", "createdAt");

ALTER TABLE "AnonymousTicket" ADD CONSTRAINT "AnonymousTicket_learnerId_fkey" FOREIGN KEY ("learnerId") REFERENCES "Learner"("id") ON DELETE SET NULL ON UPDATE CASCADE;
