-- DropIndex
DROP INDEX "AccountEntry_branchId_createdAt_idx";

-- DropIndex
DROP INDEX "AccountEntry_customerId_createdAt_idx";

-- AlterTable
ALTER TABLE "AccountEntry" ADD COLUMN     "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "AccountEntry_branchId_occurredAt_idx" ON "AccountEntry"("branchId", "occurredAt");

-- CreateIndex
CREATE INDEX "AccountEntry_customerId_occurredAt_idx" ON "AccountEntry"("customerId", "occurredAt");
