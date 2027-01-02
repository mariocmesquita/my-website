import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { type App, type AppTranslation } from '@generated/prisma';
import { getStorage } from 'firebase-admin/storage';
import * as path from 'path';
import { uuidv7 } from 'uuidv7';

import { env } from '@my-website/env';
import {
  type AppAdminRow,
  type AppDetailRow,
  type AppListRow,
  type AppTranslationRow,
  type CreateAppInput,
  type UpdateAppInput,
  type UpsertAppTranslationInput,
} from './app.schema';
import { AppsRepository } from './app.repository';
import { AnalyticsService } from '../analytics/analytics.service';
import { normalizeSource } from '../analytics/analytics.util';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

const isNotFoundError = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && (error as { code?: string }).code === 'P2025';

@Injectable()
export class AppsService {
  private readonly logger = new Logger(AppsService.name);

  constructor(
    private readonly appsRepository: AppsRepository,
    private readonly analyticsService: AnalyticsService,
  ) {}

  getPublishedList(locale = 'en'): Promise<AppListRow[]> {
    return this.appsRepository.findPublishedList(locale);
  }

  async getPublishedDetail(slug: string, locale = 'en'): Promise<AppDetailRow> {
    const app = await this.appsRepository.findPublishedDetail(slug, locale);
    if (!app) throw new NotFoundException('App não encontrado.');
    return app;
  }

  /**
   * Resolve o destino do download somente a partir de `app.downloads` (banco); nunca da query.
   * Casa os + label; se o label não casar, usa o primeiro download do mesmo os.
   */
  async resolveDownload(
    slug: string,
    os: string | undefined,
    label: string | undefined,
  ): Promise<{ app: App; os: string; label: string; url: string }> {
    const app = await this.appsRepository.findBySlug(slug);
    if (!app || !app.published) throw new NotFoundException('App não encontrado.');

    const downloads = Array.isArray(app.downloads)
      ? (app.downloads as Partial<Record<'os' | 'url' | 'label', unknown>>[])
      : [];
    const sameOs = downloads.filter((d) => d && typeof d.os === 'string' && d.os === os);
    const wanted = (label ?? '').trim();
    const file =
      sameOs.find((d) => (typeof d.label === 'string' ? d.label.trim() : '') === wanted) ??
      sameOs[0];

    if (!file || typeof file.url !== 'string' || !file.url.startsWith('https://')) {
      throw new NotFoundException('Download não encontrado.');
    }
    return {
      app,
      os: file.os as string,
      label: typeof file.label === 'string' ? file.label.trim() : '',
      url: file.url,
    };
  }

  recordDownload(input: {
    app: App;
    os: string;
    label: string;
    url: string;
    src?: string;
    ip?: string;
    userAgent?: string;
  }): Promise<void> {
    return this.analyticsService.recordDownload({
      appId: input.app.id,
      version: input.app.version,
      os: input.os,
      label: input.label,
      fileUrl: input.url,
      source: normalizeSource(input.src),
      ip: input.ip,
      userAgent: input.userAgent,
    });
  }

  getAll(): Promise<AppAdminRow[]> {
    return this.appsRepository.findAll();
  }

  async getById(id: string): Promise<AppAdminRow> {
    const app = await this.appsRepository.findById(id);
    if (!app) throw new NotFoundException('App não encontrado.');
    return app;
  }

  async uploadFile(
    buffer: Buffer,
    mimetype: string,
    originalName: string,
    folder: 'icons' | 'screenshots',
  ): Promise<string> {
    this.logger.log(`Fazendo upload de arquivo para apps/${folder}.`);
    const ext = path.extname(originalName) || '.jpg';
    const fileName = `apps/${folder}/${uuidv7()}${ext}`;
    const bucket = getStorage().bucket(env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);
    const file = bucket.file(fileName);
    await file.save(buffer, {
      metadata: { contentType: mimetype, cacheControl: 'public, max-age=31536000, immutable' },
    });
    const encodedPath = encodeURIComponent(fileName);
    return `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodedPath}?alt=media`;
  }

  async createApp(data: CreateAppInput): Promise<App> {
    this.logger.log(`Criando app: ${data.name}`);
    const informedSlug = data.slug?.trim();
    if (informedSlug) {
      if (await this.appsRepository.findBySlug(informedSlug)) {
        throw new ConflictException('Slug já está em uso.');
      }
      return this.appsRepository.create(data, informedSlug);
    }
    const slug = await this.ensureUniqueSlug(slugify(data.name));
    return this.appsRepository.create(data, slug);
  }

  async updateApp(id: string, data: UpdateAppInput): Promise<App> {
    this.logger.log(`Atualizando app: ${id}`);
    const informedSlug = data.slug?.trim();
    if (informedSlug) {
      const existing = await this.appsRepository.findBySlug(informedSlug);
      if (existing && existing.id !== id) throw new ConflictException('Slug já está em uso.');
    }
    try {
      return await this.appsRepository.update(id, data, informedSlug || undefined);
    } catch (error) {
      if (isNotFoundError(error)) throw new NotFoundException('App não encontrado.');
      throw error;
    }
  }

  async deleteApp(id: string): Promise<void> {
    this.logger.log(`Removendo app: ${id}`);
    try {
      await this.appsRepository.delete(id);
    } catch (error) {
      if (isNotFoundError(error)) throw new NotFoundException('App não encontrado.');
      throw error;
    }
  }

  getTranslation(id: string, locale: string): Promise<AppTranslationRow> {
    return this.appsRepository.findTranslation(id, locale);
  }

  async upsertTranslation(
    id: string,
    locale: string,
    data: UpsertAppTranslationInput,
  ): Promise<AppTranslation> {
    this.logger.log(`Salvando tradução de app ${id}: ${locale}`);
    if (!(await this.appsRepository.exists(id))) {
      throw new NotFoundException('App não encontrado.');
    }
    return this.appsRepository.upsertTranslation(id, locale, data);
  }

  private async ensureUniqueSlug(base: string): Promise<string> {
    let slug = base;
    let counter = 2;
    while (await this.appsRepository.findBySlug(slug)) {
      slug = `${base}-${counter}`;
      counter++;
    }
    return slug;
  }
}
