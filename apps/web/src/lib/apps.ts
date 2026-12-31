// DADOS PROVISÓRIOS: trocar pelos dados reais do app antes de publicar.

export type AppLocale = 'en' | 'pt';
export type Localized = Record<AppLocale, string>;

export interface AppEntry {
  slug: string;
  name: string;
  icon?: string;
  tagline: Localized;
  summary: Localized;
  about: Localized[];
  features: { title: Localized; description: Localized }[];
  changelog: { version: string; date: string; notes: Localized }[];
  platform: Localized;
  version: string;
  size: string;
  requirements: Localized;
  price: Localized | null;
  downloadUrl: string | null;
  githubUrl?: string;
  relatedPostSlug?: string;
  screenshots: string[];
  featured: boolean;
}

export interface ResolvedApp {
  slug: string;
  name: string;
  icon?: string;
  tagline: string;
  summary: string;
  about: string[];
  features: { title: string; description: string }[];
  changelog: { version: string; date: string; notes: string }[];
  platform: string;
  version: string;
  size: string;
  requirements: string;
  price: string | null;
  downloadUrl: string | null;
  githubUrl?: string;
  relatedPostSlug?: string;
  screenshots: string[];
  featured: boolean;
}

const APPS: AppEntry[] = [
  {
    slug: 'screenshots-app',
    name: 'App de screenshots',
    tagline: {
      pt: 'Um app para capturar a tela.',
      en: 'An app to capture your screen.',
    },
    summary: {
      pt: 'App de captura de tela para macOS.',
      en: 'A screen capture app for macOS.',
    },
    about: [
      {
        pt: 'Um app de captura de tela para macOS.',
        en: 'A screen capture app for macOS.',
      },
    ],
    features: [
      {
        title: {
          pt: 'Capturar área, janela ou tela inteira',
          en: 'Capture area, window or screen',
        },
        description: {
          pt: 'Escolha o que capturar: uma área, uma janela ou a tela inteira.',
          en: 'Choose what to capture: an area, a window or the full screen.',
        },
      },
      {
        title: { pt: 'Copiar para a área de transferência', en: 'Copy to clipboard' },
        description: {
          pt: 'Copie a captura direto para a área de transferência.',
          en: 'Copy the capture straight to the clipboard.',
        },
      },
      {
        title: { pt: 'Salvar em arquivo', en: 'Save to file' },
        description: {
          pt: 'Salve a captura como arquivo de imagem.',
          en: 'Save the capture as an image file.',
        },
      },
    ],
    changelog: [
      {
        version: '0.1.0',
        date: '2026-01-01',
        notes: { pt: 'Primeira versão.', en: 'First version.' },
      },
    ],
    platform: { pt: 'macOS', en: 'macOS' },
    version: '0.1.0',
    size: '—',
    requirements: { pt: '—', en: '—' },
    price: null,
    downloadUrl: null,
    screenshots: [],
    featured: true,
  },
];

const pick = (value: Localized, locale: string): string =>
  value[locale === 'pt' ? 'pt' : 'en'] ?? value.en;

const resolve = (app: AppEntry, locale: string): ResolvedApp => ({
  slug: app.slug,
  name: app.name,
  icon: app.icon,
  tagline: pick(app.tagline, locale),
  summary: pick(app.summary, locale),
  about: app.about.map((paragraph) => pick(paragraph, locale)),
  features: app.features.map((f) => ({
    title: pick(f.title, locale),
    description: pick(f.description, locale),
  })),
  changelog: app.changelog.map((c) => ({
    version: c.version,
    date: c.date,
    notes: pick(c.notes, locale),
  })),
  platform: pick(app.platform, locale),
  version: app.version,
  size: app.size,
  requirements: pick(app.requirements, locale),
  price: app.price ? pick(app.price, locale) : null,
  downloadUrl: app.downloadUrl,
  githubUrl: app.githubUrl,
  relatedPostSlug: app.relatedPostSlug,
  screenshots: app.screenshots,
  featured: app.featured,
});

export const getApps = (locale: string): ResolvedApp[] => APPS.map((app) => resolve(app, locale));

export const getApp = (slug: string, locale: string): ResolvedApp | undefined => {
  const app = APPS.find((a) => a.slug === slug);
  return app ? resolve(app, locale) : undefined;
};

export const getFeaturedApp = (locale: string): ResolvedApp | undefined => {
  const app = APPS.find((a) => a.featured);
  return app ? resolve(app, locale) : undefined;
};
