DROP INDEX "SosChat_guestTokenHash_key";
CREATE INDEX "SosChat_guestTokenHash_idx" ON "SosChat"("guestTokenHash");
