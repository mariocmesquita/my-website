import { type Career } from '@my-website/schemas/career';
import { getTranslations } from 'next-intl/server';

import { RowLink, RowsEnd } from '@/components/site/RowLink';
import { SectionHead } from '@/components/site/SectionHead';
import { yearOf } from '@/lib/format';

interface CareerSectionProps {
  entries: Career[];
}

export async function CareerSection({ entries }: CareerSectionProps) {
  const t = await getTranslations('career');

  if (entries.length === 0) return null;

  return (
    <div className="flex flex-col gap-6">
      <SectionHead title={t('pageHeading')} linkLabel={t('viewAll')} href="/career" />
      <div>
        {entries.slice(0, 3).map((entry) => {
          const start = yearOf(entry.startDate);
          const range = entry.endDate
            ? t('range', { start, end: yearOf(entry.endDate) })
            : t('rangeCurrent', { start });
          return (
            <RowLink key={entry.id} href={{ pathname: '/career', hash: `career-${entry.id}` }}>
              <span className="text-mut text-[15px] w-[132px]">{range}</span>
              <span className="flex-[1_1_200px]">
                <strong className="font-medium text-[19px] group-hover:underline decoration-acc decoration-2">
                  {entry.role}
                </strong>
                <br />
                <span className="text-mut">{entry.company}</span>
              </span>
            </RowLink>
          );
        })}
        <RowsEnd />
      </div>
    </div>
  );
}
