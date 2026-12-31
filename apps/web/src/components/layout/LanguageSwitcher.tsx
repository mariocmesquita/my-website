'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState, useTransition } from 'react';

import { usePathname, useRouter } from '@/i18n/navigation';

export function LanguageSwitcher() {
  const t = useTranslations('nav');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [pendingLocale, setPendingLocale] = useState<string | null>(null);

  useEffect(() => {
    if (pendingLocale) {
      document.cookie = `NEXT_LOCALE=${pendingLocale}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=Lax`;
    }
  }, [pendingLocale]);

  const switchLocale = () => {
    const newLocale = locale === 'pt' ? 'en' : 'pt';
    setPendingLocale(newLocale);
    startTransition(() => {
      router.replace(pathname, { locale: newLocale });
    });
  };

  return (
    <button
      type="button"
      onClick={switchLocale}
      disabled={isPending}
      aria-label={t('switchLocale')}
      className="inline-flex items-center min-h-[44px] md:min-h-0 md:py-[10px] text-[15px] text-mut no-underline hover:text-ink disabled:opacity-50 cursor-pointer"
    >
      PT / EN
    </button>
  );
}
