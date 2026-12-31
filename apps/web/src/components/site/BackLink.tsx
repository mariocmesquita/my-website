import type { ReactNode } from 'react';

import { Link } from '@/i18n/navigation';

interface BackLinkProps {
  href: string;
  children: ReactNode;
}

export function BackLink({ href, children }: BackLinkProps) {
  return (
    <div className="site-wrap pt-6">
      <Link href={href}>{children}</Link>
    </div>
  );
}
