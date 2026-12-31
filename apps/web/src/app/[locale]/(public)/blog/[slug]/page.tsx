import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { BackLink } from '@/components/site/BackLink';
import { LikeButton } from '@/components/ui/LikeButton';
import { NotTranslatedBanner } from '@/components/ui/NotTranslatedBanner';
import { formatLongDate } from '@/lib/format';
import { readingMinutes } from '@/lib/reading-time';
import { getPostDetail } from '@/server/post';
import { getPublishedProjects } from '@/server/project';

import { ClickableBannerImage } from './ClickableBannerImage';
import { PostContent } from './PostContent';
import { RelatedProjects } from './RelatedProjects';

interface PostDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export default async function PostDetailPage({ params }: PostDetailPageProps) {
  const { locale, slug } = await params;
  const [post, allProjects, t] = await Promise.all([
    getPostDetail(slug, locale),
    getPublishedProjects(locale),
    getTranslations('posts'),
  ]);

  if (!post) notFound();

  const relatedProjects = allProjects.filter((p) => post.relatedProjectIds.includes(p.id));

  const metaParts = [
    post.publishDate ? formatLongDate(post.publishDate, locale === 'pt' ? 'pt' : 'en') : null,
    post.tags[0] ?? null,
    t('readingTime', { count: readingMinutes(post.content) }),
  ].filter((part): part is string => Boolean(part));

  return (
    <>
      {post.translated === false && <NotTranslatedBanner />}
      <BackLink href="/blog">{t('backToList')}</BackLink>

      <article className="site-wrap pt-7">
        <div className="mx-auto flex max-w-[720px] flex-col gap-[26px]">
          <header className="flex flex-col gap-4">
            <p className="text-[15px] text-mut">{metaParts.join(', ')}</p>
            <h1 className="text-[clamp(36px,4.6vw,56px)] leading-[1.04] tracking-[-0.03em] font-bold text-balance">
              {post.title}
            </h1>
            <p className="text-[22px] leading-[1.45] text-mut">{post.summary}</p>
          </header>

          {post.bannerImage && <ClickableBannerImage src={post.bannerImage} alt={post.title} />}

          <PostContent content={post.content} />

          <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-ink pt-[22px]">
            {post.techStack.length > 0 ? (
              <p className="text-[15px]">
                <span className="text-mut">{t('stackLabel')}:</span> {post.techStack.join(', ')}
              </p>
            ) : (
              <span />
            )}
            <LikeButton
              slug={post.slug}
              initialLikesCount={post.likesCount}
              initialLiked={post.viewer.liked}
            />
          </footer>
        </div>
      </article>

      {relatedProjects.length > 0 && <RelatedProjects projects={relatedProjects} />}
    </>
  );
}
