import { Link } from '@/i18n/navigation';

interface SectionHeadProps {
  title: string;
  linkLabel?: string;
  href?: string;
}

export function SectionHead({ title, linkLabel, href }: SectionHeadProps) {
  return (
    <div className="flex flex-wrap justify-between items-baseline gap-3">
      <h2 className="text-[clamp(30px,3.4vw,42px)] leading-[1.05] tracking-[-.02em] font-bold">
        {title}
      </h2>
      {linkLabel && href && <Link href={href}>{linkLabel}</Link>}
    </div>
  );
}
