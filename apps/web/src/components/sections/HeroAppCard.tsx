import { type AppListItem } from '@my-website/schemas/app';
import { getTranslations } from 'next-intl/server';

import { ImageSlot } from '@/components/site/ImageSlot';
import { Link } from '@/i18n/navigation';

interface HeroAppCardProps {
  app: AppListItem;
}

export async function HeroAppCard({ app }: HeroAppCardProps) {
  const t = await getTranslations('apps');

  return (
    <div className="self-start border border-ink bg-surf p-[22px] flex flex-col gap-4">
      <div className="text-mut text-[15px]">{t('buildingNow')}</div>
      <ImageSlot
        src={app.screenshots[0]}
        alt={app.name}
        fit="contain"
        className="w-full aspect-[16/10]"
        sizes="(min-width: 768px) 560px, 100vw"
      />
      <div>
        <h3 className="text-[26px] leading-[1.15] tracking-[-0.01em] font-bold">{app.name}</h3>
        <p className="text-mut mt-1.5">{app.tagline}</p>
      </div>
      <div className="flex flex-wrap gap-x-[22px] gap-y-3 items-center">
        {app.downloadUrl && (
          <a href={app.downloadUrl} className="btn btn-acc">
            {t('download')}
          </a>
        )}
        <Link href={`/apps/${app.slug}`}>{t('details')}</Link>
      </div>
    </div>
  );
}
