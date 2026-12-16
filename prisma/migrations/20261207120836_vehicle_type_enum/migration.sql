-- CreateEnum
CREATE TYPE "VehicleType" AS ENUM ('TWO_WHEELER', 'FOUR_WHEELER', 'COMMERCIAL');

-- AlterTable
ALTER TABLE "Policy"
ALTER COLUMN "vehicleType" TYPE "VehicleType"
USING (
  CASE
    WHEN "vehicleType" IN ('TWO_WHEELER', 'FOUR_WHEELER', 'COMMERCIAL')
      THEN "vehicleType"::"VehicleType"
    ELSE NULL
  END
);
