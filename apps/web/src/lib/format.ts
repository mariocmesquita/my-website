import { format } from 'date-fns';
import { enUS, ptBR } from 'date-fns/locale';

export type FormatLocale = 'pt' | 'en';

const DATE_FNS_LOCALES = { pt: ptBR, en: enUS } as const;
const SHORT_PATTERNS = { pt: "dd 'de' MMM, yyyy", en: 'MMM dd, yyyy' } as const;
const LONG_PATTERNS = { pt: "d 'de' MMMM 'de' yyyy", en: 'MMMM d, yyyy' } as const;

export function yearOf(date: string | Date): number {
  if (typeof date === 'string') {
    const year = Number(date.slice(0, 4));
    if (/^\d{4}/.test(date)) return year;
  }
  return new Date(date).getFullYear();
}

// Datas vêm da API como "2026-01-01" ou "2026-01-01T00:00:00.000Z". Lidas pelo Date, viram o dia
// anterior em fusos negativos e divergem entre servidor (UTC) e navegador, quebrando a hidratação;
// aqui vale sempre o dia do calendário escrito na string.
function toDate(date: string | Date): Date {
  if (typeof date === 'string') {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  return new Date(date);
}

export function formatShortDate(date: string | Date, locale: FormatLocale): string {
  return format(toDate(date), SHORT_PATTERNS[locale], { locale: DATE_FNS_LOCALES[locale] });
}

export function formatLongDate(date: string | Date, locale: FormatLocale): string {
  return format(toDate(date), LONG_PATTERNS[locale], { locale: DATE_FNS_LOCALES[locale] });
}
