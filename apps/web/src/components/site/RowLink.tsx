import type { ComponentProps } from 'react';

import { Link } from '@/i18n/navigation';

type RowLinkProps = ComponentProps<typeof Link>;

export function RowLink({ className, children, ...props }: RowLinkProps) {
  return (
    <Link
      {...props}
      className={`group flex flex-wrap gap-x-7 gap-y-2 items-baseline py-[18px] border-t border-hair no-underline ${className ?? ''}`}
    >
      {children}
    </Link>
  );
}

export function RowsEnd() {
  return <div className="border-t border-hair" />;
}
