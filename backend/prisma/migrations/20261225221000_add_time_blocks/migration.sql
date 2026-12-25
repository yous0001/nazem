-- CreateEnum
CREATE TYPE "TimeBlockKind" AS ENUM ('TIMED', 'ALL_DAY');

-- CreateTable
CREATE TABLE "time_blocks" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "task_id" UUID NOT NULL,
    "kind" "TimeBlockKind" NOT NULL,
    "start_at" TIMESTAMPTZ(3),
    "end_at" TIMESTAMPTZ(3),
    "local_date" DATE,
    "timezone" VARCHAR(64) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "time_blocks_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "time_blocks_version_positive_check" CHECK ("version" > 0),
    CONSTRAINT "time_blocks_kind_consistency_check" CHECK (
        (
            "kind" = 'TIMED'
            AND "start_at" IS NOT NULL
            AND "end_at" IS NOT NULL
            AND "end_at" > "start_at"
            AND "local_date" IS NULL
        )
        OR
        (
            "kind" = 'ALL_DAY'
            AND "local_date" IS NOT NULL
            AND "start_at" IS NULL
            AND "end_at" IS NULL
        )
    )
);

-- CreateIndex
CREATE INDEX "time_blocks_user_id_start_at_idx" ON "time_blocks"("user_id", "start_at");
CREATE INDEX "time_blocks_user_id_end_at_idx" ON "time_blocks"("user_id", "end_at");
CREATE INDEX "time_blocks_user_id_local_date_idx" ON "time_blocks"("user_id", "local_date");
CREATE INDEX "time_blocks_user_id_task_id_idx" ON "time_blocks"("user_id", "task_id");

-- AddForeignKey
ALTER TABLE "time_blocks" ADD CONSTRAINT "time_blocks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "time_blocks" ADD CONSTRAINT "time_blocks_user_id_task_id_fkey" FOREIGN KEY ("user_id", "task_id") REFERENCES "tasks"("user_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;
