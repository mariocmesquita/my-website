import { env } from '@my-website/env';
import {
  type AppAdmin,
  AppAdminSchema,
  type AppDetail,
  AppDetailSchema,
  type AppListItem,
  AppListItemSchema,
  type AppTranslation,
  AppTranslationSchema,
  type CreateAppInput,
  type UpdateAppInput,
  type UpsertAppTranslationInput,
} from '@my-website/schemas/app';
import { z } from 'zod';

import { handleEmptyResponse, handleResponse } from './utils';

export async function getApps(): Promise<AppListItem[]> {
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/apps`);
  return handleResponse(response, z.array(AppListItemSchema));
}

export async function getAppsAdmin(token: string): Promise<AppAdmin[]> {
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/apps/admin`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleResponse(response, z.array(AppAdminSchema));
}

export async function getAppDetail(slug: string): Promise<AppDetail> {
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/apps/${slug}`);
  return handleResponse(response, AppDetailSchema);
}

export async function uploadAppFile(
  token: string,
  file: File,
  type: 'icon' | 'screenshot',
): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/apps/upload?type=${type}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const data = await handleResponse(response, z.object({ url: z.string() }));
  return data.url;
}

export async function createApp(token: string, data: CreateAppInput): Promise<AppAdmin> {
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/apps`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  return handleResponse(response, AppAdminSchema);
}

export async function updateApp(
  token: string,
  id: string,
  data: UpdateAppInput,
): Promise<AppAdmin> {
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/apps/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  return handleResponse(response, AppAdminSchema);
}

export async function deleteApp(token: string, id: string): Promise<void> {
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/apps/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleEmptyResponse(response);
}

export async function getAppTranslation(
  token: string,
  id: string,
  locale: string,
): Promise<AppTranslation | null> {
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/apps/${id}/translations/${locale}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 404) return null;
  return handleResponse(response, AppTranslationSchema.nullable());
}

export async function upsertAppTranslation(
  token: string,
  id: string,
  locale: string,
  data: UpsertAppTranslationInput,
): Promise<AppTranslation> {
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/apps/${id}/translations/${locale}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  return handleResponse(response, AppTranslationSchema);
}

export type {
  AppAdmin,
  AppDetail,
  AppListItem,
  AppTranslation,
  CreateAppInput,
  UpdateAppInput,
  UpsertAppTranslationInput,
};
