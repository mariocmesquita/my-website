import { env } from '@my-website/env';
import {
  type AppDetail,
  AppDetailSchema,
  type AppListItem,
  AppListItemSchema,
} from '@my-website/schemas/app';
import { z } from 'zod';

export async function getPublishedApps(locale = 'en'): Promise<AppListItem[]> {
  try {
    const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/apps?locale=${locale}`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      console.error('Erro ao buscar apps:', response.status);
      return [];
    }
    const data = await response.json();
    return z.array(AppListItemSchema).parse(data.data);
  } catch (error) {
    console.error('Erro ao buscar apps:', error);
    return [];
  }
}

export async function getAppDetail(slug: string, locale = 'en'): Promise<AppDetail | null> {
  try {
    const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/apps/${slug}?locale=${locale}`, {
      next: { revalidate: 60 },
    });
    if (response.status === 404) return null;
    if (!response.ok) {
      console.error('Erro ao buscar app:', response.status);
      return null;
    }
    const data = await response.json();
    return AppDetailSchema.parse(data.data);
  } catch (error) {
    console.error('Erro ao buscar app:', error);
    return null;
  }
}

export async function getFeaturedApp(locale = 'en'): Promise<AppListItem | null> {
  const apps = await getPublishedApps(locale);
  return apps.find((app) => app.featured) ?? null;
}
