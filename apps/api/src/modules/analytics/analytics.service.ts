import { Injectable, Logger } from '@nestjs/common';
import { env } from '@my-website/env';

import { LogService } from '@common/log/log.service';
import { type DownloadStats, type PageViewInput, type ViewStats } from './analytics.schema';
import { isBotUserAgent, referrerHost, visitorHash } from './analytics.util';
import { AnalyticsRepository, type DailyRow } from './analytics.repository';

const TIME_ZONE = 'America/Sao_Paulo';
const DAY_MS = 24 * 60 * 60 * 1000;

const formatDay = (date: Date): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

/** Dias (AAAA-MM-DD, fuso de São Paulo) dos últimos `days` dias, em ordem crescente, incluindo hoje. */
const lastDays = (days: number, now = new Date()): string[] =>
  Array.from({ length: days }, (_, i) =>
    formatDay(new Date(now.getTime() - (days - 1 - i) * DAY_MS)),
  );

const fillDaily = (days: string[], rows: DailyRow[]): DailyRow[] => {
  const counts = new Map(rows.map((row) => [row.day, row.count]));
  return days.map((day) => ({ day, count: counts.get(day) ?? 0 }));
};

export interface RecordDownloadInput {
  appId: string;
  version: string;
  os: string;
  label: string;
  fileUrl: string;
  source: string;
  ip?: string;
  userAgent?: string;
}

export interface RecordPageViewInput {
  view: PageViewInput;
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(
    private readonly analyticsRepository: AnalyticsRepository,
    private readonly logService: LogService,
  ) {}

  /** Nunca lança: falha de gravação não pode afetar o download. */
  async recordDownload(input: RecordDownloadInput): Promise<void> {
    try {
      await this.analyticsRepository.createDownloadEvent({
        appId: input.appId,
        version: input.version,
        os: input.os,
        label: input.label,
        fileUrl: input.fileUrl,
        source: input.source,
        visitorHash: visitorHash(input.ip, input.userAgent, new Date(), env.SESSION_SECRET),
        isBot: isBotUserAgent(input.userAgent),
      });
    } catch (error) {
      await this.reportFailure('Falha ao registrar download.', error);
    }
  }

  /** Nunca lança: falha de gravação não pode gerar erro 500. */
  async recordPageView({ view, ip, userAgent }: RecordPageViewInput): Promise<void> {
    try {
      await this.analyticsRepository.createPageView({
        path: view.path,
        locale: view.locale,
        referrerHost: referrerHost(view.referrer),
        visitorHash: visitorHash(ip, userAgent, new Date(), env.SESSION_SECRET),
        isBot: isBotUserAgent(userAgent),
      });
    } catch (error) {
      await this.reportFailure('Falha ao registrar visualização de página.', error);
    }
  }

  async getDownloadStats(days: number): Promise<DownloadStats> {
    const range = lastDays(days);
    const firstDay = range[0] ?? formatDay(new Date());
    const [totals, rows, daily] = await Promise.all([
      this.analyticsRepository.downloadTotals(firstDay),
      this.analyticsRepository.downloadRows(firstDay),
      this.analyticsRepository.downloadDaily(firstDay),
    ]);
    return {
      totals: { downloads: totals.total, unique: totals.unique },
      rows,
      daily: fillDaily(range, daily),
    };
  }

  async getViewStats(days: number): Promise<ViewStats> {
    const range = lastDays(days);
    const firstDay = range[0] ?? formatDay(new Date());
    const [totals, pages, referrers, daily] = await Promise.all([
      this.analyticsRepository.viewTotals(firstDay),
      this.analyticsRepository.viewPages(firstDay),
      this.analyticsRepository.viewReferrers(firstDay),
      this.analyticsRepository.viewDaily(firstDay),
    ]);
    return {
      totals: { views: totals.total, unique: totals.unique },
      pages,
      referrers,
      daily: fillDaily(range, daily),
    };
  }

  private async reportFailure(message: string, error: unknown): Promise<void> {
    const detail = error instanceof Error ? error.message : String(error);
    this.logger.error(`${message} ${detail}`);
    try {
      await this.logService.create({
        level: 'error',
        eventType: 'ANALYTICS_ERROR',
        message: `${message} ${detail}`.slice(0, 1000),
      });
    } catch {
      // Sem o que fazer: o Logger acima já registrou a falha.
    }
  }
}
