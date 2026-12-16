/*
  Warnings:

  - You are about to drop the column `amountPartOne` on the `Policy` table. All the data in the column will be lost.
  - You are about to drop the column `amountPartTwo` on the `Policy` table. All the data in the column will be lost.
  - You are about to drop the column `product` on the `Policy` table. All the data in the column will be lost.
  - You are about to drop the column `startDate` on the `Policy` table. All the data in the column will be lost.
  - You are about to drop the column `vehicleDetails` on the `Policy` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Policy" DROP COLUMN "amountPartOne",
DROP COLUMN "amountPartTwo",
DROP COLUMN "product",
DROP COLUMN "startDate",
DROP COLUMN "vehicleDetails";
