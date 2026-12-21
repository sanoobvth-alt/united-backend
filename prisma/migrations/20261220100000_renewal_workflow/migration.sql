CREATE TYPE "RenewalWorkflowStatus" AS ENUM ('NOT_CONTACTED', 'CONTACTED', 'WAITING_FOR_CUSTOMER', 'DOCUMENTS_NEEDED', 'IN_PROGRESS', 'RENEWED', 'LOST');

ALTER TABLE "Renewal"
  ADD COLUMN "workflowStatus" "RenewalWorkflowStatus" NOT NULL DEFAULT 'NOT_CONTACTED',
  ADD COLUMN "renewedPolicyId" UUID;

ALTER TABLE "Renewal"
  ADD CONSTRAINT "Renewal_renewedPolicyId_fkey"
  FOREIGN KEY ("renewedPolicyId") REFERENCES "Policy"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "Renewal_branchId_workflowStatus_dueDate_idx"
  ON "Renewal"("branchId", "workflowStatus", "dueDate");

INSERT INTO "Renewal" ("id", "branchId", "policyId", "dueDate", "status", "workflowStatus", "createdAt", "updatedAt")
SELECT gen_random_uuid(), p."branchId", p."id", p."expiryDate", 'UPCOMING', 'NOT_CONTACTED', NOW(), NOW()
FROM "Policy" p
WHERE NOT EXISTS (SELECT 1 FROM "Renewal" r WHERE r."policyId" = p."id");
