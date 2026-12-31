import { type Career } from '@my-website/schemas/career';
import { getTranslations } from 'next-intl/server';

import { ContactSection } from '@/components/sections/ContactSection';
import { PageHead } from '@/components/site/PageHead';
import { yearOf } from '@/lib/format';
import { getCareerData } from '@/server/career';
import { getProfileData } from '@/server/profile';

interface CareerPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: CareerPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'career' });
  return { title: t('metaTitle') };
}

export default async function CareerPage({ params }: CareerPageProps) {
  const { locale } = await params;
  const [careers, profile, t] = await Promise.all([
    getCareerData(locale),
    getProfileData(locale),
    getTranslations({ locale, namespace: 'career' }),
  ]);

  const periodOf = (career: Career) => {
    const start = yearOf(career.startDate);
    if (!career.endDate) return t('rangeCurrent', { start });
    const end = yearOf(career.endDate);
    return start === end ? String(start) : t('range', { start, end });
  };

  return (
    <>
      <PageHead title={t('pageHeading')} subtitle={t('subtitle')} />
      <section className="site-wrap pb-[88px]">
        {careers.length === 0 ? (
          <p className="text-mut">{t('empty')}</p>
        ) : (
          careers.map((career, index) => (
            <div
              key={career.id}
              id={`career-${career.id}`}
              className={`scroll-mt-6 flex flex-wrap gap-x-12 gap-y-3 py-[34px] border-t ${index === 0 ? 'border-ink' : 'border-hair'}`}
            >
              <div className="w-[200px] flex-none text-[15px] text-mut">{periodOf(career)}</div>
              <div className="flex flex-col gap-[10px] flex-[1_1_400px] min-w-0">
                <h3 className="text-[26px] leading-[1.15] tracking-[-.01em] font-bold">
                  {career.role}
                </h3>
                <span className="font-medium">{career.company}</span>
                {career.content && (
                  <p className="whitespace-pre-wrap text-mut max-w-[38em]">{career.content}</p>
                )}
              </div>
            </div>
          ))
        )}
      </section>
      <ContactSection email={profile?.email} socialLinks={profile?.socialLinks} />
    </>
  );
}
