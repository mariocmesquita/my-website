import { Injectable } from '@nestjs/common';
import { type App, type AppTranslation, type Prisma } from '@generated/prisma';
import { uuidv7 } from 'uuidv7';

import { PrismaService } from '@common/prisma/prisma.service';
import {
  type AppAdminRow,
  type AppDetailRow,
  type AppFeature,
  type AppListRow,
  type AppTranslationRow,
  type ChangelogEntry,
  type CreateAppInput,
  type UpdateAppInput,
  type UpsertAppTranslationInput,
} from './app.schema';

type TranslationOverlay = {
  tagline: string;
  description: string;
  platform: string;
  requirements: string | null;
  features: Prisma.JsonValue;
  changelog: Prisma.JsonValue;
};

const emptyToNull = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

const cleanItems = (items: string[]): string[] => items.map((i) => i.trim()).filter(Boolean);

const asArray = <T>(value: Prisma.JsonValue): T[] => (Array.isArray(value) ? (value as T[]) : []);

const mergeFeatures = (base: Prisma.JsonValue, translated: Prisma.JsonValue): AppFeature[] => {
  const translatedFeatures = asArray<AppFeature>(translated);
  return asArray<AppFeature>(base).map((feature, index) => {
    const candidate = translatedFeatures[index];
    return candidate?.title?.trim() ? candidate : feature;
  });
};

const mergeChangelog = (base: Prisma.JsonValue, translated: Prisma.JsonValue): ChangelogEntry[] => {
  const byVersion = new Map(
    asArray<{ version: string; items: string[] }>(translated).map((e) => [e.version, e.items]),
  );
  return asArray<ChangelogEntry>(base).map((entry) => {
    const items = byVersion.get(entry.version);
    return items && items.length > 0 ? { ...entry, items } : entry;
  });
};

const normalizeData = (data: CreateAppInput) => ({
  name: data.name,
  tagline: data.tagline,
  description: data.description,
  platform: data.platform,
  version: data.version,
  size: emptyToNull(data.size),
  requirements: emptyToNull(data.requirements),
  downloadUrl: emptyToNull(data.downloadUrl),
  githubUrl: emptyToNull(data.githubUrl),
  relatedPostSlug: emptyToNull(data.relatedPostSlug),
  icon: emptyToNull(data.icon),
  screenshots: data.screenshots ?? [],
  features: data.features ?? [],
  changelog: (data.changelog ?? []).map((entry) => ({ ...entry, items: cleanItems(entry.items) })),
  featured: data.featured ?? false,
  published: data.published ?? false,
});

@Injectable()
export class AppsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findPublishedList(locale = 'en'): Promise<AppListRow[]> {
    const apps = await this.prisma.app.findMany({
      where: { published: true },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        platform: true,
        version: true,
        icon: true,
        downloadUrl: true,
        screenshots: true,
        featured: true,
        translations: { where: { locale }, select: { tagline: true, platform: true } },
      },
    });
    return apps.map(({ translations, ...base }) => {
      const t = translations[0];
      if (locale === 'en' || !t) return { ...base, translated: locale === 'en' };
      return { ...base, tagline: t.tagline, platform: t.platform, translated: true };
    });
  }

  async findPublishedDetail(slug: string, locale = 'en'): Promise<AppDetailRow | null> {
    const app = await this.prisma.app.findFirst({
      where: { slug, published: true },
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        description: true,
        platform: true,
        version: true,
        size: true,
        requirements: true,
        downloadUrl: true,
        githubUrl: true,
        relatedPostSlug: true,
        icon: true,
        screenshots: true,
        features: true,
        changelog: true,
        featured: true,
        translations: {
          where: { locale },
          select: {
            tagline: true,
            description: true,
            platform: true,
            requirements: true,
            features: true,
            changelog: true,
          },
        },
      },
    });
    if (!app) return null;
    const { translations, ...base } = app;
    const t: TranslationOverlay | undefined = translations[0];
    if (locale === 'en' || !t) return { ...base, translated: locale === 'en' };
    return {
      ...base,
      tagline: t.tagline,
      description: t.description,
      platform: t.platform,
      requirements: t.requirements ?? base.requirements,
      features: mergeFeatures(base.features, t.features),
      changelog: mergeChangelog(base.changelog, t.changelog),
      translated: true,
    };
  }

  async findAll(): Promise<AppAdminRow[]> {
    const apps = await this.prisma.app.findMany({
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
      include: { translations: { where: { locale: 'pt' } } },
    });
    return apps.map(({ translations, ...rest }) => ({
      ...rest,
      translated: translations.length > 0,
    }));
  }

  async findById(id: string): Promise<AppAdminRow | null> {
    const app = await this.prisma.app.findUnique({
      where: { id },
      include: { translations: { where: { locale: 'pt' } } },
    });
    if (!app) return null;
    const { translations, ...rest } = app;
    return { ...rest, translated: translations.length > 0 };
  }

  findBySlug(slug: string): Promise<App | null> {
    return this.prisma.app.findUnique({ where: { slug } });
  }

  create(data: CreateAppInput, slug: string): Promise<App> {
    const id = uuidv7();
    return this.prisma.$transaction(async (tx) => {
      if (data.featured) {
        await tx.app.updateMany({
          where: { featured: true, id: { not: id } },
          data: { featured: false },
        });
      }
      return tx.app.create({ data: { id, slug, ...normalizeData(data) } });
    });
  }

  update(id: string, data: UpdateAppInput, slug?: string): Promise<App> {
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.app.update({
        where: { id },
        data: { ...(slug ? { slug } : {}), ...normalizeData(data) },
      });
      if (data.featured) {
        await tx.app.updateMany({
          where: { featured: true, id: { not: id } },
          data: { featured: false },
        });
      }
      return updated;
    });
  }

  delete(id: string): Promise<App> {
    return this.prisma.app.delete({ where: { id } });
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.prisma.app.count({ where: { id } });
    return count > 0;
  }

  async findTranslation(id: string, locale: string): Promise<AppTranslationRow> {
    const translation = await this.prisma.appTranslation.findUnique({
      where: { appId_locale: { appId: id, locale } },
    });
    if (!translation) return null;
    return {
      locale: translation.locale,
      tagline: translation.tagline,
      description: translation.description,
      platform: translation.platform,
      requirements: translation.requirements,
      features: translation.features,
      changelog: translation.changelog,
    };
  }

  upsertTranslation(
    id: string,
    locale: string,
    data: UpsertAppTranslationInput,
  ): Promise<AppTranslation> {
    const values = {
      tagline: data.tagline,
      description: data.description,
      platform: data.platform,
      requirements: emptyToNull(data.requirements),
      features: data.features ?? [],
      changelog: (data.changelog ?? []).map((entry) => ({
        version: entry.version,
        items: cleanItems(entry.items),
      })),
    };
    return this.prisma.appTranslation.upsert({
      where: { appId_locale: { appId: id, locale } },
      create: { id: uuidv7(), appId: id, locale, ...values },
      update: values,
    });
  }
}
