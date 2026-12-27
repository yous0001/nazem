-- CreateTable
CREATE TABLE "task_notes" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "content" TEXT NOT NULL,
    "is_resolved" BOOLEAN NOT NULL DEFAULT false,
    "resolved_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "task_notes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "task_notes_user_id_task_id_created_at_idx" ON "task_notes"("user_id", "task_id", "created_at");

-- CreateIndex
CREATE INDEX "task_notes_user_id_task_id_is_resolved_idx" ON "task_notes"("user_id", "task_id", "is_resolved");

-- AddForeignKey
ALTER TABLE "task_notes" ADD CONSTRAINT "task_notes_user_id_task_id_fkey" FOREIGN KEY ("user_id", "task_id") REFERENCES "tasks"("user_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;
