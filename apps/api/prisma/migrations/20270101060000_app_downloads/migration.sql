-- AlterTable
ALTER TABLE "apps" ADD COLUMN     "downloads" JSONB NOT NULL DEFAULT '[]';

-- Preserva o link único existente; o sistema é inferido da plataforma (padrão: macos) e editável no admin
UPDATE "apps"
SET "downloads" = jsonb_build_array(
  jsonb_build_object(
    'os',
    CASE
      WHEN "platform" ILIKE '%windows%' THEN 'windows'
      WHEN "platform" ILIKE '%linux%' THEN 'linux'
      ELSE 'macos'
    END,
    'url', "download_url",
    'label', ''
  )
)
WHERE "download_url" IS NOT NULL AND btrim("download_url") <> '';

-- AlterTable
ALTER TABLE "apps" DROP COLUMN "download_url";
