import { type Career } from '@my-website/schemas/career';
import { type Profile } from '@my-website/schemas/profile';
import { getTranslations } from 'next-intl/server';

import { HeroAppCard } from '@/components/sections/HeroAppCard';
import { ImageSlot } from '@/components/site/ImageSlot';
import { getFeaturedApp } from '@/server/app';

interface HeroSectionProps {
  profile: Profile | null;
  careers: Career[];
  locale: string;
}

const FALLBACK_NAME = 'Mário Mesquita';

export async function HeroSection({ profile, careers, locale }: HeroSectionProps) {
  const t = await getTranslations('hero');
  const app = await getFeaturedApp(locale);

  const fullName = profile?.name?.trim() || FALLBACK_NAME;
  const [firstName = fullName, ...rest] = fullName.split(/\s+/);
  const lastNames = rest.join(' ');

  const position = profile?.position?.trim();
  const company = careers.find((c) => !c.endDate)?.company;
  const role = position ? (company ? t('roleAt', { position, company }) : position) : null;

  const email = profile?.email;
  const github = profile?.socialLinks?.github;
  const linkedin = profile?.socialLinks?.linkedin;

  return (
    <div
      className={`site-wrap grid gap-14 items-center pt-[clamp(36px,6vw,76px)] pb-[clamp(48px,7vw,96px)] ${
        app ? 'grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))]' : 'grid-cols-1'
      }`}
    >
      <div className="flex flex-col gap-[22px] items-start">
        {profile?.photo && (
          <ImageSlot
            src={profile.photo}
            alt={fullName}
            sizes="84px"
            priority
            className="w-[84px] h-[84px] rounded-full overflow-hidden flex-none"
          />
        )}
        <h1 className="text-[clamp(46px,6.4vw,84px)] leading-[0.96] tracking-[-0.035em] font-bold">
          {firstName}
          {lastNames && (
            <>
              <br />
              {lastNames}
            </>
          )}
        </h1>
        {role && <p className="text-[21px] font-medium">{role}</p>}
        {profile?.description && <p className="text-mut max-w-[30em]">{profile.description}</p>}
        <div className="flex flex-wrap gap-x-[22px] gap-y-3 items-center">
          {email && (
            <a href={`mailto:${email}`} className="btn btn-acc">
              {t('contact')}
            </a>
          )}
          {github && (
            <a href={github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          )}
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          )}
        </div>
      </div>
      {app && <HeroAppCard app={app} />}
    </div>
  );
}
