import type { ReactNode } from 'react';

interface PageHeadProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

export function PageHead({ title, subtitle, children }: PageHeadProps) {
  return (
    <header className="site-wrap flex flex-wrap gap-x-10 gap-y-5 justify-between items-end pt-[clamp(32px,5vw,64px)] pb-10">
      <div className="flex flex-col gap-[14px]">
        <h1 className="text-[clamp(44px,6vw,76px)] leading-[.98] tracking-[-.035em] font-bold">
          {title}
        </h1>
        {subtitle && <p className="text-mut max-w-[34em]">{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}
