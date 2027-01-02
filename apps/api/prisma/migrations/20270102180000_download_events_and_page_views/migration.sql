-- CreateTable
CREATE TABLE "app_download_events" (
    "id" UUID NOT NULL,
    "app_id" UUID NOT NULL,
    "version" VARCHAR(30) NOT NULL,
    "os" VARCHAR(10) NOT NULL,
    "label" VARCHAR(40) NOT NULL DEFAULT '',
    "file_url" TEXT NOT NULL,
    "source" VARCHAR(20) NOT NULL,
    "visitor_hash" VARCHAR(64) NOT NULL,
    "is_bot" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "app_download_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "page_views" (
    "id" UUID NOT NULL,
    "path" VARCHAR(200) NOT NULL,
    "locale" VARCHAR(5) NOT NULL,
    "referrer_host" VARCHAR(100),
    "visitor_hash" VARCHAR(64) NOT NULL,
    "is_bot" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "page_views_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "app_download_events_app_id_created_at_idx" ON "app_download_events"("app_id", "created_at");

-- CreateIndex
CREATE INDEX "app_download_events_app_id_version_os_idx" ON "app_download_events"("app_id", "version", "os");

-- CreateIndex
CREATE INDEX "page_views_created_at_idx" ON "page_views"("created_at");

-- CreateIndex
CREATE INDEX "page_views_path_created_at_idx" ON "page_views"("path", "created_at");

-- AddForeignKey
ALTER TABLE "app_download_events" ADD CONSTRAINT "app_download_events_app_id_fkey" FOREIGN KEY ("app_id") REFERENCES "apps"("id") ON DELETE CASCADE ON UPDATE CASCADE;
