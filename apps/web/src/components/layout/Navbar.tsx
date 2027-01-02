'use client';

import { useTranslations } from 'next-intl';

import { Link, usePathname } from '@/i18n/navigation';

import { LanguageSwitcher } from './LanguageSwitcher';

const BRAND = 'mário mesquita';

const NAV_ITEMS = [
  { labelKey: 'career', href: '/career' },
  { labelKey: 'projects', href: '/projects' },
  { labelKey: 'apps', href: '/apps' },
  { labelKey: 'blog', href: '/blog' },
] as const;

const CONTACT_HREF = { pathname: '/', hash: 'contact' } as const;

const BRAND_CLASS = 'font-oxanium font-semibold text-[21px] tracking-[.01em] no-underline';
const ACTIVE_CLASS = 'underline decoration-acc decoration-[3px] underline-offset-8 font-medium';
const TAB_CLASS =
  'flex min-h-[56px] min-w-0 flex-1 items-center justify-center border-t-[3px] text-[14px] no-underline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink';

export function Navbar() {
  const t = useTranslations('nav');
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const items = NAV_ITEMS.map((item) => ({ ...item, active: isActive(item.href) }));

  return (
    <>
      <header className="site-wrap w-full py-[10px] md:py-[22px]">
        <div className="flex items-center justify-between md:flex-wrap md:justify-start md:gap-x-[30px] md:gap-y-2">
          <Link href="/" className={BRAND_CLASS}>
            {BRAND}
          </Link>

          <span className="hidden md:block md:flex-1" />

          <nav aria-label={t('primary')} className="hidden md:contents">
            {items.map(({ labelKey, href, active }) => (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`py-[10px] text-[16px] ${active ? ACTIVE_CLASS : 'no-underline'}`}
              >
                {t(labelKey)}
              </Link>
            ))}
            <Link href={CONTACT_HREF} className="py-[10px] text-[16px] no-underline">
              {t('contact')}
            </Link>
          </nav>
          <LanguageSwitcher />
        </div>
      </header>

      <nav
        aria-label={t('primary')}
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-ink bg-surf pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {items.map(({ labelKey, href, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`${TAB_CLASS} ${active ? 'border-acc font-bold' : 'border-transparent font-medium'}`}
          >
            {t(labelKey)}
          </Link>
        ))}
        <Link href={CONTACT_HREF} className={`${TAB_CLASS} border-transparent font-medium`}>
          {t('contact')}
        </Link>
      </nav>
    </>
  );
}
