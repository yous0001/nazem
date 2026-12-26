-- AlterTable
ALTER TABLE "user_preferences"
  ADD COLUMN "accent_theme" VARCHAR(24) NOT NULL DEFAULT 'violet',
  ADD COLUMN "daily_schedule" JSONB;
