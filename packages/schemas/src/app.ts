import { z } from "zod";

export const ChangelogEntrySchema = z.object({
  version: z.string(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve estar no formato AAAA-MM-DD."),
  items: z
    .array(z.string())
    .transform((items) => items.map((item) => item.trim()).filter(Boolean))
    .pipe(z.array(z.string()).min(1, "Adicione pelo menos um item.")),
});

export const AppFeatureSchema = z.object({
  title: z.string(),
  description: z.string(),
});

const CreateAppFeatureSchema = z.object({
  title: z.string().trim().min(1, "Título da feature é obrigatório."),
  description: z.string().trim(),
});

export const AppDownloadSchema = z.object({
  os: z.enum(["macos", "windows", "linux"]),
  url: z.url({ protocol: /^https?$/, error: "Link de download inválido." }),
  label: z
    .string()
    .trim()
    .max(40, "Rótulo deve ter no máximo 40 caracteres.")
    .default(""),
});

export const AppListItemSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  name: z.string(),
  tagline: z.string(),
  platform: z.string(),
  version: z.string(),
  icon: z.string().nullable(),
  downloads: z.array(AppDownloadSchema).default([]),
  screenshots: z.array(z.string()),
  featured: z.boolean(),
  translated: z.boolean().optional(),
});

export const AppDetailSchema = AppListItemSchema.extend({
  description: z.string(),
  size: z.string().nullable(),
  requirements: z.string().nullable(),
  githubUrl: z.string().nullable(),
  relatedPostSlug: z.string().nullable(),
  features: z.array(AppFeatureSchema),
  changelog: z.array(ChangelogEntrySchema),
});

export const AppAdminSchema = AppDetailSchema.extend({
  published: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const CreateAppSchema = z.object({
  name: z
    .string()
    .min(1, "Nome é obrigatório.")
    .max(100, "Nome deve ter no máximo 100 caracteres."),
  slug: z
    .string()
    .max(100, "Slug deve ter no máximo 100 caracteres.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug deve conter apenas letras minúsculas, números e hífens.",
    )
    .refine(
      (value) => value !== "admin" && value !== "upload",
      "Slug reservado.",
    )
    .optional()
    .or(z.literal("")),
  tagline: z
    .string()
    .min(1, "Tagline é obrigatória.")
    .max(200, "Tagline deve ter no máximo 200 caracteres."),
  description: z.string().min(1, "Descrição é obrigatória."),
  platform: z
    .string()
    .min(1, "Plataforma é obrigatória.")
    .max(50, "Plataforma deve ter no máximo 50 caracteres."),
  version: z
    .string()
    .min(1, "Versão é obrigatória.")
    .max(30, "Versão deve ter no máximo 30 caracteres."),
  size: z
    .string()
    .max(30, "Tamanho deve ter no máximo 30 caracteres.")
    .nullable()
    .optional(),
  requirements: z
    .string()
    .max(200, "Requisitos devem ter no máximo 200 caracteres.")
    .nullable()
    .optional(),
  downloads: z
    .array(AppDownloadSchema)
    .default([])
    .refine(
      (items) => new Set(items.map((d) => d.url)).size === items.length,
      "Links de download devem ser únicos.",
    )
    .refine(
      (items) =>
        new Set(items.map((d) => `${d.os}|${d.label.trim()}`)).size ===
        items.length,
      "Cada download precisa de um par sistema e rótulo diferente.",
    ),
  githubUrl: z
    .url({ protocol: /^https?$/, error: "Link do GitHub inválido." })
    .nullable()
    .optional()
    .or(z.literal("")),
  relatedPostSlug: z
    .string()
    .max(200, "Slug do post deve ter no máximo 200 caracteres.")
    .nullable()
    .optional(),
  icon: z.string().nullable().optional(),
  screenshots: z
    .array(z.string())
    .max(10, "Máximo de 10 screenshots.")
    .default([]),
  features: z.array(CreateAppFeatureSchema).default([]),
  changelog: z
    .array(ChangelogEntrySchema)
    .default([])
    .refine(
      (entries) =>
        new Set(entries.map((e) => e.version)).size === entries.length,
      "Versões do changelog devem ser únicas.",
    ),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
});

export const UpdateAppSchema = CreateAppSchema;

export const UpsertAppTranslationSchema = z.object({
  tagline: z
    .string()
    .min(1, "Tagline é obrigatória.")
    .max(200, "Tagline deve ter no máximo 200 caracteres."),
  description: z.string().min(1, "Descrição é obrigatória."),
  platform: z
    .string()
    .min(1, "Plataforma é obrigatória.")
    .max(50, "Plataforma deve ter no máximo 50 caracteres."),
  requirements: z
    .string()
    .max(200, "Requisitos devem ter no máximo 200 caracteres.")
    .nullable()
    .optional(),
  features: z.array(AppFeatureSchema).default([]),
  changelog: z
    .array(
      z.object({
        version: z.string(),
        items: z.array(z.string()),
      }),
    )
    .default([]),
});

export const AppTranslationSchema = z.object({
  locale: z.string(),
  tagline: z.string(),
  description: z.string(),
  platform: z.string(),
  requirements: z.string().nullable(),
  features: z.array(AppFeatureSchema),
  changelog: z.array(
    z.object({ version: z.string(), items: z.array(z.string()) }),
  ),
});

export type ChangelogEntry = z.infer<typeof ChangelogEntrySchema>;
export type AppDownload = z.infer<typeof AppDownloadSchema>;
export type AppOs = AppDownload["os"];
export type AppFeature = z.infer<typeof AppFeatureSchema>;
export type AppListItem = z.infer<typeof AppListItemSchema>;
export type AppDetail = z.infer<typeof AppDetailSchema>;
export type AppAdmin = z.infer<typeof AppAdminSchema>;
export type CreateAppInput = z.infer<typeof CreateAppSchema>;
export type UpdateAppInput = z.infer<typeof UpdateAppSchema>;
export type UpsertAppTranslationInput = z.infer<
  typeof UpsertAppTranslationSchema
>;
export type AppTranslation = z.infer<typeof AppTranslationSchema>;
