import { z } from 'zod';

export {
  DownloadStatsSchema,
  PageViewInputSchema,
  ViewStatsSchema,
  type DownloadStats,
  type PageViewInput,
  type ViewStats,
} from '@my-website/schemas/log';

export const StatsQuerySchema = z.object({
  days: z.coerce
    .number()
    .refine((value) => [7, 30, 90].includes(value), 'Período inválido. Use 7, 30 ou 90 dias.')
    .default(30),
});

export type StatsQuery = z.infer<typeof StatsQuerySchema>;
