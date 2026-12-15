-- CreateEnum
CREATE TYPE "ContactMethod" AS ENUM ('email', 'phone', 'whatsapp');

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "contactMethod" "ContactMethod" NOT NULL DEFAULT 'phone',
ADD COLUMN     "termsAccepted" BOOLEAN NOT NULL DEFAULT false;
