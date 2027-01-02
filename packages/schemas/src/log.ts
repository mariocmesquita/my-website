import { z } from "zod";

export const LogEntrySchema = z.object({
  id: z.uuid(),
  level: z.string(),
  eventType: z.string(),
  message: z.string(),
  ip: z.string().nullable(),
  method: z.string().nullable(),
  path: z.string().nullable(),
  userAgent: z.string().nullable(),
  createdAt: z.string(),
});

export const LogListResponseSchema = z.object({
  items: z.array(LogEntrySchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
});

export type LogEntry = z.infer<typeof LogEntrySchema>;
export type LogListResponse = z.infer<typeof LogListResponseSchema>;

export const DownloadStatsSchema = z.object({
  totals: z.object({ downloads: z.number(), unique: z.number() }),
  rows: z.array(
    z.object({
      appSlug: z.string(),
      appName: z.string(),
      version: z.string(),
      os: z.string(),
      label: z.string(),
      source: z.string(),
      count: z.number(),
      unique: z.number(),
    }),
  ),
  daily: z.array(
    z.object({
      day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      count: z.number(),
    }),
  ),
});

export const ViewStatsSchema = z.object({
  totals: z.object({ views: z.number(), unique: z.number() }),
  pages: z.array(
    z.object({ path: z.string(), views: z.number(), unique: z.number() }),
  ),
  referrers: z.array(z.object({ host: z.string(), views: z.number() })),
  daily: z.array(
    z.object({
      day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      count: z.number(),
    }),
  ),
});

export const PageViewInputSchema = z.object({
  path: z
    .string()
    .max(200, "Caminho deve ter no máximo 200 caracteres.")
    .startsWith("/", "Caminho deve começar com /."),
  locale: z.enum(["en", "pt"], { error: "Idioma inválido." }),
  referrer: z
    .string()
    .max(500, "Referrer deve ter no máximo 500 caracteres.")
    .optional(),
});

export type DownloadStats = z.infer<typeof DownloadStatsSchema>;
export type ViewStats = z.infer<typeof ViewStatsSchema>;
export type PageViewInput = z.infer<typeof PageViewInputSchema>;
