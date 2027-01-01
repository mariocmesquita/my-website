import { getTranslations } from 'next-intl/server';

import { ImageSlot } from '@/components/site/ImageSlot';
import { PageHead } from '@/components/site/PageHead';
import { Link } from '@/i18n/navigation';
import { getPublishedApps } from '@/server/app';

interface AppsPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: AppsPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'apps' });
  return { title: t('metaTitle') };
}

export default async function AppsPage({ params }: AppsPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'apps' });
  const apps = await getPublishedApps(locale);

  return (
    <>
      <PageHead title={t('pageHeading')} subtitle={t('subtitle')} />
      <section className="site-wrap pb-24">
        {apps.map((app) => (
          <div
            key={app.slug}
            className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-10 items-center py-10 border-t border-ink"
          >
            <div className="flex flex-col gap-4 items-start">
              <span className="text-[15px] text-mut">
                {t('listMeta', {
                  platform: app.platform,
                  price: t('freeInline'),
                  version: app.version,
                })}
              </span>
              <h2>{app.name}</h2>
              <p className="text-mut max-w-[30em]">{app.tagline}</p>
              <div className="flex flex-wrap gap-x-[22px] gap-y-3 items-center">
                {app.downloadUrl && (
                  <a className="btn btn-acc" href={app.downloadUrl}>
                    {t('download')}
                  </a>
                )}
                <Link href={`/apps/${app.slug}`}>{t('details')}</Link>
              </div>
            </div>
            <ImageSlot
              src={app.screenshots[0]}
              alt={app.name}
              fit="contain"
              className="w-full aspect-[16/10]"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        ))}
        <div className="border-t border-hair" />
      </section>
    </>
  );
}
