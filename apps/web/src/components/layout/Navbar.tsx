'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { Link, usePathname } from '@/i18n/navigation';

import { LanguageSwitcher } from './LanguageSwitcher';

const BRAND = 'mário mesquita';

const NAV_ITEMS = [
  { labelKey: 'career', href: '/career' },
  { labelKey: 'projects', href: '/projects' },
  { labelKey: 'apps', href: '/apps' },
  { labelKey: 'blog', href: '/blog' },
] as const;

const BRAND_CLASS = 'font-oxanium font-semibold text-[21px] tracking-[.01em] no-underline';
const ACTIVE_CLASS = 'underline decoration-acc decoration-[3px] underline-offset-8 font-medium';

export function Navbar() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const navRef = useRef<HTMLElement>(null);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const items = NAV_ITEMS.map((item) => ({ ...item, active: isActive(item.href) }));

  return (
    <nav ref={navRef} className="site-wrap w-full py-[14px] md:py-[22px]">
      <div className="flex items-center justify-between md:flex-wrap md:justify-start md:gap-x-[30px] md:gap-y-2">
        <Link href="/" className={BRAND_CLASS}>
          {BRAND}
        </Link>

        <span className="hidden md:block md:flex-1" />

        {items.map(({ labelKey, href, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`hidden md:inline-block py-[10px] text-[16px] ${active ? ACTIVE_CLASS : 'no-underline'}`}
          >
            {t(labelKey)}
          </Link>
        ))}
        <Link
          href={{ pathname: '/', hash: 'contact' }}
          className="hidden md:inline-block py-[10px] text-[16px] no-underline"
        >
          {t('contact')}
        </Link>
        <div className="hidden md:block">
          <LanguageSwitcher />
        </div>

        <button
          type="button"
          className="btn md:hidden min-h-[44px] px-[14px] cursor-pointer"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? t('closeMenu') : t('menu')}
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="md:hidden flex flex-col pt-2 pb-2">
          {items.map(({ labelKey, href, active }) => (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center min-h-[44px] text-[16px] ${active ? ACTIVE_CLASS : 'no-underline'}`}
            >
              {t(labelKey)}
            </Link>
          ))}
          <Link
            href={{ pathname: '/', hash: 'contact' }}
            className="flex items-center min-h-[44px] text-[16px] no-underline"
          >
            {t('contact')}
          </Link>
          <LanguageSwitcher />
        </div>
      )}
    </nav>
  );
}
