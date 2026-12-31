/*
  Warnings:

  - A unique constraint covering the columns `[virtualAccountId]` on the table `Group` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[virtualAccountNumber]` on the table `Group` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Group" ADD COLUMN     "escrowBalance" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "escrowCreatedAt" TIMESTAMP(3),
ADD COLUMN     "escrowStatus" TEXT NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "virtualAccountId" TEXT,
ADD COLUMN     "virtualAccountNumber" TEXT,
ADD COLUMN     "virtualIfsc" TEXT,
ADD COLUMN     "virtualUpiId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Group_virtualAccountId_key" ON "Group"("virtualAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "Group_virtualAccountNumber_key" ON "Group"("virtualAccountNumber");
