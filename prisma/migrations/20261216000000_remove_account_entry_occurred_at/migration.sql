DROP INDEX IF EXISTS "AccountEntry_branchId_occurredAt_idx";
DROP INDEX IF EXISTS "AccountEntry_customerId_occurredAt_idx";
ALTER TABLE "AccountEntry" DROP COLUMN IF EXISTS "occurredAt";
CREATE INDEX "AccountEntry_branchId_createdAt_idx" ON "AccountEntry"("branchId", "createdAt");
CREATE INDEX "AccountEntry_customerId_createdAt_idx" ON "AccountEntry"("customerId", "createdAt");