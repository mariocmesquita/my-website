-- CreateTable
CREATE TABLE "apps" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "tagline" VARCHAR(200) NOT NULL,
    "description" TEXT NOT NULL,
    "platform" VARCHAR(50) NOT NULL,
    "version" VARCHAR(30) NOT NULL,
    "size" VARCHAR(30),
    "requirements" VARCHAR(200),
    "download_url" TEXT,
    "github_url" TEXT,
    "related_post_slug" VARCHAR(200),
    "icon" TEXT,
    "screenshots" JSONB NOT NULL DEFAULT '[]',
    "features" JSONB NOT NULL DEFAULT '[]',
    "changelog" JSONB NOT NULL DEFAULT '[]',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "apps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app_translations" (
    "id" UUID NOT NULL,
    "app_id" UUID NOT NULL,
    "locale" VARCHAR(5) NOT NULL,
    "tagline" VARCHAR(200) NOT NULL,
    "description" TEXT NOT NULL,
    "platform" VARCHAR(50) NOT NULL,
    "requirements" VARCHAR(200),
    "features" JSONB NOT NULL DEFAULT '[]',
    "changelog" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "app_translations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "apps_slug_key" ON "apps"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "app_translations_app_id_locale_key" ON "app_translations"("app_id", "locale");

-- AddForeignKey
ALTER TABLE "app_translations" ADD CONSTRAINT "app_translations_app_id_fkey" FOREIGN KEY ("app_id") REFERENCES "apps"("id") ON DELETE CASCADE ON UPDATE CASCADE;
