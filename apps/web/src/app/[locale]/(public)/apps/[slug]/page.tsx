import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { BackLink } from '@/components/site/BackLink';
import { DownloadButton } from '@/components/site/DownloadButton';
import { ImageSlot } from '@/components/site/ImageSlot';
import { RowsEnd } from '@/components/site/RowLink';
import { NotTranslatedBanner } from '@/components/ui/NotTranslatedBanner';
import { Link } from '@/i18n/navigation';
import { formatShortDate } from '@/lib/format';
import { getAppDetail } from '@/server/app';

import { AppGallery } from './AppGallery';

interface AppPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

const SUB_HEADING = 'text-[28px] leading-[1.2] tracking-[-.015em] font-bold';
const ROW = 'flex flex-wrap gap-x-7 gap-y-2 items-baseline py-[18px] border-t border-hair';

export async function generateMetadata({ params }: AppPageProps) {
  const { locale, slug } = await params;
  const app = await getAppDetail(slug, locale);
  return { title: app?.name };
}

export default async function AppPage({ params }: AppPageProps) {
  const { locale, slug } = await params;
  const app = await getAppDetail(slug, locale);
  if (!app) notFound();

  const t = await getTranslations({ locale, namespace: 'apps' });
  const dateLocale = locale === 'pt' ? 'pt' : 'en';
  const about = app.description.split(/\n\s*\n/).filter((p) => p.trim());

  const facts: [string, string][] = [
    [t('version'), app.version],
    ...(app.size ? [[t('size'), app.size] as [string, string]] : []),
    [t('platform'), app.platform],
    ...(app.requirements ? [[t('requirements'), app.requirements] as [string, string]] : []),
    [t('price'), t('free')],
  ];

  return (
    <>
      {app.translated === false && <NotTranslatedBanner />}

      <BackLink href="/apps">{t('backToList')}</BackLink>
      <div className="site-wrap flex flex-wrap gap-x-12 gap-y-10 items-start pt-7 pb-24">
        <div className="flex-[999_1_560px] min-w-0 flex flex-col gap-[52px]">
          <AppGallery images={app.screenshots} name={app.name} />

          {about.length > 0 && (
            <section className="flex flex-col gap-4">
              <h2 className={SUB_HEADING}>{t('about')}</h2>
              {about.map((paragraph, i) => (
                <p key={i} className="max-w-[38em]">
                  {paragraph}
                </p>
              ))}
            </section>
          )}

          {app.features.length > 0 && (
            <section className="flex flex-col gap-5">
              <h2 className={SUB_HEADING}>{t('features')}</h2>
              <div>
                {app.features.map((feature) => (
                  <div key={feature.title} className={ROW}>
                    <strong className="flex-[1_1_200px] text-[19px]">{feature.title}</strong>
                    <span className="flex-[2_1_280px] text-mut">{feature.description}</span>
                  </div>
                ))}
                <RowsEnd />
              </div>
            </section>
          )}

          {app.changelog.length > 0 && (
            <section className="flex flex-col gap-5">
              <h2 className={SUB_HEADING}>{t('changelog')}</h2>
              <div>
                {app.changelog.map((entry) => (
                  <div key={entry.version} className={ROW}>
                    <span className="w-[190px] whitespace-nowrap text-[15px] text-mut">
                      v{entry.version}, {formatShortDate(entry.date, dateLocale)}
                    </span>
                    <span className="flex-[1_1_280px]">
                      {entry.items.map((item, i) => (
                        <span key={i} className="block">
                          {item}
                        </span>
                      ))}
                    </span>
                  </div>
                ))}
                <RowsEnd />
              </div>
            </section>
          )}
        </div>

        <aside className="flex-[1_1_326px] border border-ink bg-surf p-[22px] flex flex-col gap-[18px] lg:sticky lg:top-6 max-lg:order-first">
          <div className="flex gap-[14px] items-center">
            {app.icon && (
              <ImageSlot
                src={app.icon}
                alt=""
                className="w-16 h-16 rounded-[14px] flex-none overflow-hidden"
                sizes="64px"
              />
            )}
            <h1 className="text-[28px] leading-[1.1] tracking-[-.015em] font-bold">{app.name}</h1>
          </div>
          <p className="text-mut">{app.tagline}</p>
          {app.downloads.length > 0 ? (
            <DownloadButton downloads={app.downloads} variant="full" className="justify-center" />
          ) : (
            <p className="text-mut">{t('downloadSoon')}</p>
          )}
          <div className="text-[15px]">
            {facts.map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-3 py-[10px] border-t border-hair"
              >
                <span className="text-mut">{label}</span>
                <span>{value}</span>
              </div>
            ))}
          </div>
          {(app.githubUrl || app.relatedPostSlug) && (
            <div className="flex flex-col gap-2 items-start">
              {app.githubUrl && <a href={app.githubUrl}>{t('sourceCode')}</a>}
              {app.relatedPostSlug && (
                <Link href={`/blog/${app.relatedPostSlug}`}>{t('relatedPost')}</Link>
              )}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
