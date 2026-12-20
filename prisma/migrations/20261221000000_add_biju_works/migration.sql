CREATE TYPE "BijuWorkType" AS ENUM ('HP_CANCELLATION', 'RC_TRANSFER', 'DRIVING_LICENSE_RENEWAL', 'FITNESS');
CREATE TYPE "BijuWorkStatus" AS ENUM ('Pending', 'In progress', 'Completed', 'Cancelled');

CREATE TABLE "BijuWork" (
    "id" UUID NOT NULL,
    "vehicleNumber" TEXT NOT NULL,
    "clientPhoneNumber" TEXT NOT NULL,
    "workType" "BijuWorkType" NOT NULL,
    "fundsReceived" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "status" "BijuWorkStatus" NOT NULL DEFAULT 'Pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BijuWork_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "BijuWork_status_createdAt_idx" ON "BijuWork"("status", "createdAt");
CREATE INDEX "BijuWork_vehicleNumber_idx" ON "BijuWork"("vehicleNumber");
CREATE INDEX "BijuWork_clientPhoneNumber_idx" ON "BijuWork"("clientPhoneNumber");
