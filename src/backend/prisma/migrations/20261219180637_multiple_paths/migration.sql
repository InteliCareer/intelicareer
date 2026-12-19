-- AlterTable
ALTER TABLE "user_progress" ADD COLUMN     "paths" TEXT[] DEFAULT ARRAY[]::TEXT[];
