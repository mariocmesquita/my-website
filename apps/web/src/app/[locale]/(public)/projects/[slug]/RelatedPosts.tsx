import { type PostListItem } from '@my-website/schemas/post';
import { getTranslations } from 'next-intl/server';

import { RowLink, RowsEnd } from '@/components/site/RowLink';
import { formatShortDate } from '@/lib/format';

interface RelatedPostsProps {
  posts: PostListItem[];
  locale: string;
}

export async function RelatedPosts({ posts, locale }: RelatedPostsProps) {
  const t = await getTranslations();
  const formatLocale = locale === 'pt' ? 'pt' : 'en';

  return (
    <section className="site-wrap flex flex-col gap-5 pt-14 pb-22">
      <h2 className="text-[28px] tracking-[-0.015em] font-bold">{t('relatedPosts')}</h2>
      <div>
        {posts.map((post) => (
          <RowLink key={post.id} href={`/blog/${post.slug}`}>
            <strong className="flex-[1_1_240px] text-[20px] group-hover:underline decoration-acc decoration-2">
              {post.title}
            </strong>
            <span className="flex-[2_1_300px] text-mut">{post.summary}</span>
            {post.publishDate && (
              <span className="text-mut text-[15px]">
                {formatShortDate(post.publishDate, formatLocale)}
              </span>
            )}
          </RowLink>
        ))}
        <RowsEnd />
      </div>
    </section>
  );
}
