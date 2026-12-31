'use client';

import { useTranslations } from 'next-intl';

export function NotTranslatedBanner() {
  const t = useTranslations();
  return (
    <div className="site-wrap pt-6">
      <div className="border border-ink bg-surf text-ink text-[15px] px-4 py-2.5">
        {t('notTranslated')}
      </div>
    </div>
  );
}
