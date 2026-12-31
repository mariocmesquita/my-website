import { useTranslations } from 'next-intl';

import { MushroomArt } from '@/components/art/MushroomArt';

export function Footer() {
  const t = useTranslations('footer');

  return (
    <footer className="relative border-t border-hair">
      <div className="site-wrap flex flex-wrap justify-between gap-[10px] pt-[22px] pb-[26px] text-[15px] text-mut">
        <span>© {new Date().getFullYear()} Mário Mesquita</span>
        <span>{t('made')}</span>
        <MushroomArt className="absolute right-[46%] bottom-full w-[60px] h-[40px] max-md:hidden" />
      </div>
    </footer>
  );
}
