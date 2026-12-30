-- AlterTable
ALTER TABLE "user_profiles" ADD COLUMN     "locale" TEXT NOT NULL DEFAULT 'en';

-- CreateTable
CREATE TABLE "alert_prefs" (
    "userId" TEXT NOT NULL,
    "jobAlerts" TEXT NOT NULL DEFAULT 'off',
    "streakReminder" BOOLEAN NOT NULL DEFAULT false,
    "reminderHour" INTEGER NOT NULL DEFAULT 19,
    "lastJobAlertAt" TIMESTAMP(3),
    "lastStreakReminderDay" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "alert_prefs_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "alert_prefs" ADD CONSTRAINT "alert_prefs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
