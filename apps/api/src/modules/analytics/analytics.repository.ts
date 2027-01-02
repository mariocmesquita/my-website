import { Injectable } from '@nestjs/common';
import { Prisma } from '@generated/prisma';
import { uuidv7 } from 'uuidv7';

import { PrismaService } from '@common/prisma/prisma.service';

export interface CreateDownloadEventInput {
  appId: string;
  version: string;
  os: string;
  label: string;
  fileUrl: string;
  source: string;
  visitorHash: string;
  isBot: boolean;
}

export interface CreatePageViewInput {
  path: string;
  locale: string;
  referrerHost: string | null;
  visitorHash: string;
  isBot: boolean;
}

export interface DownloadRow {
  appSlug: string;
  appName: string;
  version: string;
  os: string;
  label: string;
  source: string;
  count: number;
  unique: number;
}

export interface PageRow {
  path: string;
  views: number;
  unique: number;
}

export interface ReferrerRow {
  host: string;
  views: number;
}

export interface DailyRow {
  day: string;
  count: number;
}

export interface Totals {
  total: number;
  unique: number;
}

// Instante (UTC) em que o dia `firstDay` começa no fuso de São Paulo; created_at é gravado em UTC.
const since = (firstDay: string) =>
  Prisma.sql`((${firstDay}::date)::timestamp AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'UTC'`;

const DAY = Prisma.raw(
  `to_char((created_at AT TIME ZONE 'UTC') AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD')`,
);

@Injectable()
export class AnalyticsRepository {
  constructor(private readonly prisma: PrismaService) {}

  createDownloadEvent(data: CreateDownloadEventInput) {
    return this.prisma.appDownloadEvent.create({ data: { id: uuidv7(), ...data } });
  }

  createPageView(data: CreatePageViewInput) {
    return this.prisma.pageView.create({ data: { id: uuidv7(), ...data } });
  }

  async downloadTotals(firstDay: string): Promise<Totals> {
    const rows = await this.prisma.$queryRaw<
      { total: bigint; unique: bigint }[]
    >`SELECT count(*) AS total, count(DISTINCT visitor_hash) AS unique
       FROM app_download_events
       WHERE is_bot = false AND created_at >= ${since(firstDay)}`;
    return { total: Number(rows[0]?.total ?? 0), unique: Number(rows[0]?.unique ?? 0) };
  }

  async downloadRows(firstDay: string): Promise<DownloadRow[]> {
    const rows = await this.prisma.$queryRaw<
      {
        app_slug: string;
        app_name: string;
        version: string;
        os: string;
        label: string;
        source: string;
        count: bigint;
        unique: bigint;
      }[]
    >`SELECT a.slug AS app_slug, a.name AS app_name, e.version, e.os, e.label, e.source,
              count(*) AS count, count(DISTINCT e.visitor_hash) AS unique
       FROM app_download_events e
       JOIN apps a ON a.id = e.app_id
       WHERE e.is_bot = false AND e.created_at >= ${since(firstDay)}
       GROUP BY a.slug, a.name, e.version, e.os, e.label, e.source
       ORDER BY count DESC, a.slug, e.version, e.os, e.label`;
    return rows.map((row) => ({
      appSlug: row.app_slug,
      appName: row.app_name,
      version: row.version,
      os: row.os,
      label: row.label,
      source: row.source,
      count: Number(row.count),
      unique: Number(row.unique),
    }));
  }

  async downloadDaily(firstDay: string): Promise<DailyRow[]> {
    const rows = await this.prisma.$queryRaw<
      { day: string; count: bigint }[]
    >`SELECT ${DAY} AS day, count(*) AS count
       FROM app_download_events
       WHERE is_bot = false AND created_at >= ${since(firstDay)}
       GROUP BY 1 ORDER BY 1`;
    return rows.map((row) => ({ day: row.day, count: Number(row.count) }));
  }

  async viewTotals(firstDay: string): Promise<Totals> {
    const rows = await this.prisma.$queryRaw<
      { total: bigint; unique: bigint }[]
    >`SELECT count(*) AS total, count(DISTINCT visitor_hash) AS unique
       FROM page_views
       WHERE is_bot = false AND created_at >= ${since(firstDay)}`;
    return { total: Number(rows[0]?.total ?? 0), unique: Number(rows[0]?.unique ?? 0) };
  }

  async viewPages(firstDay: string): Promise<PageRow[]> {
    const rows = await this.prisma.$queryRaw<
      { path: string; views: bigint; unique: bigint }[]
    >`SELECT regexp_replace(path, '^/(en|pt)(/|$)', '/') AS path,
              count(*) AS views, count(DISTINCT visitor_hash) AS unique
       FROM page_views
       WHERE is_bot = false AND created_at >= ${since(firstDay)}
       GROUP BY 1 ORDER BY views DESC, path LIMIT 50`;
    return rows.map((row) => ({
      path: row.path,
      views: Number(row.views),
      unique: Number(row.unique),
    }));
  }

  async viewReferrers(firstDay: string): Promise<ReferrerRow[]> {
    const rows = await this.prisma.$queryRaw<
      { host: string; views: bigint }[]
    >`SELECT referrer_host AS host, count(*) AS views
       FROM page_views
       WHERE is_bot = false AND referrer_host IS NOT NULL
         AND created_at >= ${since(firstDay)}
       GROUP BY 1 ORDER BY views DESC, host LIMIT 20`;
    return rows.map((row) => ({ host: row.host, views: Number(row.views) }));
  }

  async viewDaily(firstDay: string): Promise<DailyRow[]> {
    const rows = await this.prisma.$queryRaw<
      { day: string; count: bigint }[]
    >`SELECT ${DAY} AS day, count(*) AS count
       FROM page_views
       WHERE is_bot = false AND created_at >= ${since(firstDay)}
       GROUP BY 1 ORDER BY 1`;
    return rows.map((row) => ({ day: row.day, count: Number(row.count) }));
  }
}
