-- AlterTable
ALTER TABLE "tasks" ADD COLUMN "show_in_tasks" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE INDEX "tasks_user_id_show_in_tasks_status_idx" ON "tasks"("user_id", "show_in_tasks", "status");
