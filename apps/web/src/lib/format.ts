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

// "2026-01-01" sem hora é lido pelo Date como meia-noite UTC e vira o dia anterior
// em fusos negativos; aqui ele é tratado como data local.
function toDate(date: string | Date): Date {
  if (typeof date === 'string') {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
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
