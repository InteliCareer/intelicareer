-- CreateEnum
CREATE TYPE "SkillSource" AS ENUM ('MANUAL', 'RESUME', 'ROADMAP');

-- AlterTable
ALTER TABLE "applications" ADD COLUMN     "description" TEXT,
ADD COLUMN     "jobId" TEXT;

-- AlterTable
ALTER TABLE "user_profiles" ADD COLUMN     "resumeSkills" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "resumeText" TEXT;

-- AlterTable
ALTER TABLE "user_skills" ADD COLUMN     "source" "SkillSource" NOT NULL DEFAULT 'MANUAL';

-- CreateTable
CREATE TABLE "roadmap_choices" (
    "userId" TEXT NOT NULL,
    "roadmap" TEXT NOT NULL,
    "node" TEXT NOT NULL,
    "option" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "roadmap_choices_pkey" PRIMARY KEY ("userId","roadmap","node")
);

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmap_choices" ADD CONSTRAINT "roadmap_choices_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
