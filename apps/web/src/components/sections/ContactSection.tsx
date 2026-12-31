import { type Profile } from '@my-website/schemas/profile';
import { getTranslations } from 'next-intl/server';

import { RocketArt } from '@/components/art/RocketArt';

interface ContactSectionProps {
  email?: string | null;
  socialLinks?: Profile['socialLinks'] | null;
}

const SOCIALS = [
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'github', label: 'GitHub' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'youtube', label: 'YouTube' },
] as const;

export async function ContactSection({ email, socialLinks }: ContactSectionProps) {
  const t = await getTranslations('contact');
  const links = SOCIALS.flatMap(({ key, label }) => {
    const url = socialLinks?.[key];
    return url ? [{ label, url }] : [];
  });

  return (
    <section id="contact" className="relative border-t border-ink scroll-mt-6">
      <div className="site-wrap flex flex-col gap-[22px] items-start pt-20 pb-[88px]">
        <h2 className="text-[clamp(38px,5.4vw,68px)] tracking-[-.03em] font-bold">
          {t('heading')}
        </h2>
        {email && (
          <a href={`mailto:${email}`} className="text-[clamp(20px,2.4vw,28px)] font-medium">
            {email}
          </a>
        )}
        {links.length > 0 && (
          <div className="flex flex-wrap gap-x-[26px] gap-y-[10px]">
            {links.map(({ label, url }) => (
              <a key={label} href={url} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            ))}
          </div>
        )}
        <RocketArt className="absolute right-[8%] bottom-0 w-[220px] h-[330px] max-md:hidden" />
      </div>
    </section>
  );
}
