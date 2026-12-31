import { type PostListItem } from '@my-website/schemas/post';
import { getTranslations } from 'next-intl/server';

import { RowLink, RowsEnd } from '@/components/site/RowLink';
import { SectionHead } from '@/components/site/SectionHead';
import { formatShortDate } from '@/lib/format';

interface PostsSectionProps {
  posts: PostListItem[];
  locale: string;
}

export async function PostsSection({ posts, locale }: PostsSectionProps) {
  const t = await getTranslations('posts');

  if (posts.length === 0) return null;

  const formatLocale = locale === 'pt' ? 'pt' : 'en';

  return (
    <div className="flex flex-col gap-6">
      <SectionHead title={t('pageHeading')} linkLabel={t('viewAll')} href="/blog" />
      <div>
        {posts.slice(0, 4).map((post) => (
          <RowLink key={post.id} href={`/blog/${post.slug}`}>
            <span className="text-mut text-[15px] w-[112px] whitespace-nowrap">
              {post.publishDate ? formatShortDate(post.publishDate, formatLocale) : ''}
            </span>
            <strong className="flex-[1_1_200px] font-medium text-[19px] group-hover:underline decoration-acc decoration-2">
              {post.title}
            </strong>
          </RowLink>
        ))}
        <RowsEnd />
      </div>
    </div>
  );
}
