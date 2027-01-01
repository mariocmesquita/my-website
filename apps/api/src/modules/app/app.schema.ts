import { type App, type Prisma } from '@generated/prisma';

export {
  AppListItemSchema,
  AppDetailSchema,
  AppAdminSchema,
  CreateAppSchema,
  UpdateAppSchema,
  UpsertAppTranslationSchema,
  type AppDownload,
  type AppFeature,
  type AppListItem,
  type AppDetail,
  type AppAdmin,
  type ChangelogEntry,
  type CreateAppInput,
  type UpdateAppInput,
  type UpsertAppTranslationInput,
} from '@my-website/schemas/app';

export type AppListRow = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  platform: string;
  version: string;
  icon: string | null;
  downloads: Prisma.JsonValue;
  screenshots: Prisma.JsonValue;
  featured: boolean;
  translated: boolean;
};

export type AppDetailRow = AppListRow & {
  description: string;
  size: string | null;
  requirements: string | null;
  githubUrl: string | null;
  relatedPostSlug: string | null;
  features: Prisma.JsonValue;
  changelog: Prisma.JsonValue;
};

export type AppAdminRow = App & { translated: boolean };

export type AppTranslationRow = {
  locale: string;
  tagline: string;
  description: string;
  platform: string;
  requirements: string | null;
  features: Prisma.JsonValue;
  changelog: Prisma.JsonValue;
} | null;
