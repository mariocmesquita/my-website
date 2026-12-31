import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import { PageHead } from '@/components/site/PageHead';
import { getPublishedPosts } from '@/server/post';

import { BlogPageClient } from './BlogPageClient';

interface BlogPageProps {
  params: Promise<{ locale: string }>;
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { locale } = await params;
  const [posts, t] = await Promise.all([getPublishedPosts(locale), getTranslations('posts')]);

  const countText = posts.length > 0 ? t('count', { count: posts.length }) : t('empty');

  return (
    <>
      <PageHead title={t('pageHeading')} subtitle={countText} />
      <Suspense>
        <BlogPageClient posts={posts} locale={locale} />
      </Suspense>
    </>
  );
}
