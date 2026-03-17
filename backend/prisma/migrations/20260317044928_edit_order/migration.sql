/*
  Warnings:

  - You are about to drop the column `failureReason` on the `orders` table. All the data in the column will be lost.
  - You are about to drop the column `paidAt` on the `orders` table. All the data in the column will be lost.
  - You are about to drop the column `paymentMethod` on the `orders` table. All the data in the column will be lost.
  - You are about to drop the column `razorpayOrderId` on the `orders` table. All the data in the column will be lost.
  - You are about to drop the column `razorpayPaymentId` on the `orders` table. All the data in the column will be lost.
  - You are about to drop the column `razorpaySignature` on the `orders` table. All the data in the column will be lost.
  - You are about to drop the column `refundId` on the `orders` table. All the data in the column will be lost.
  - You are about to drop the column `refunded` on the `orders` table. All the data in the column will be lost.
  - You are about to drop the column `refundedAt` on the `orders` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "orders_razorpayOrderId_key";

-- DropIndex
DROP INDEX "orders_razorpayPaymentId_key";

-- AlterTable
ALTER TABLE "orders" DROP COLUMN "failureReason",
DROP COLUMN "paidAt",
DROP COLUMN "paymentMethod",
DROP COLUMN "razorpayOrderId",
DROP COLUMN "razorpayPaymentId",
DROP COLUMN "razorpaySignature",
DROP COLUMN "refundId",
DROP COLUMN "refunded",
DROP COLUMN "refundedAt";
