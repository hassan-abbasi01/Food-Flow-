-- Every restaurant so far is in Islamabad.
ALTER TABLE "Restaurant" ADD COLUMN "city" TEXT NOT NULL DEFAULT 'Islamabad';

-- City used to be free text. Fix the spelling, because cities are now compared.
UPDATE "Address" SET "city" = initcap(trim("city")) WHERE lower(trim("city")) IN ('islamabad', 'rawalpindi');
UPDATE "RiderProfile" SET "city" = initcap(trim("city")) WHERE lower(trim("city")) IN ('islamabad', 'rawalpindi');

-- CreateEnum
CREATE TYPE "EmailStatus" AS ENUM ('QUEUED', 'SENT', 'FAILED');

-- CreateTable
CREATE TABLE "Email" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "to" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "status" "EmailStatus" NOT NULL DEFAULT 'QUEUED',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT NOT NULL DEFAULT '',
    "nextTryAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Email_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Email_status_nextTryAt_idx" ON "Email"("status", "nextTryAt");

-- CreateIndex
CREATE UNIQUE INDEX "Email_orderId_kind_key" ON "Email"("orderId", "kind");

-- AddForeignKey
ALTER TABLE "Email" ADD CONSTRAINT "Email_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
