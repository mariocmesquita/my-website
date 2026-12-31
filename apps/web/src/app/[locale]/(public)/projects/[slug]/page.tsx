import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { BackLink } from '@/components/site/BackLink';
import { ImageSlot } from '@/components/site/ImageSlot';
import { NotTranslatedBanner } from '@/components/ui/NotTranslatedBanner';
import { formatShortDate } from '@/lib/format';
import { getPublishedPosts } from '@/server/post';
import { getProjectDetail } from '@/server/project';

import { RelatedPosts } from './RelatedPosts';
import { ScreenshotsLightbox } from './ScreenshotsLightbox';

interface ProjectDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { locale, slug } = await params;
  const [project, posts, t] = await Promise.all([
    getProjectDetail(slug, locale),
    getPublishedPosts(locale),
    getTranslations('projects'),
  ]);

  if (!project) notFound();

  const relatedPosts = posts.filter((p) => project.relatedPostIds.includes(p.id));

  return (
    <>
      {project.translated === false && <NotTranslatedBanner />}

      <BackLink href="/projects">{t('backToList')}</BackLink>

      <header className="site-wrap flex flex-col items-start gap-[18px] pt-7 pb-10">
        {project.publishDate && (
          <span className="text-mut text-[15px]">
            {formatShortDate(project.publishDate, locale === 'pt' ? 'pt' : 'en')}
          </span>
        )}
        <h1 className="text-[clamp(40px,5.4vw,68px)] leading-none tracking-[-0.03em] font-bold text-balance">
          {project.title}
        </h1>
        <p className="text-[21px] max-w-[30em]">{project.summary}</p>
        {project.githubLink && (
          <a
            href={project.githubLink}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-acc"
          >
            {t('viewOnGithub')}
          </a>
        )}
      </header>

      <div className="site-wrap">
        <ImageSlot
          src={project.bannerImage}
          alt={project.title}
          sizes="(max-width: 1120px) 100vw, 1120px"
          className="w-full aspect-[16/8]"
          priority
        />
      </div>

      <div className="site-wrap flex flex-wrap gap-x-14 gap-y-10 items-start pt-14">
        {project.description && (
          <section className="flex-[999_1_520px] min-w-0 flex flex-col gap-[18px]">
            <h2 className="text-[28px] tracking-[-0.015em] font-bold">{t('aboutProject')}</h2>
            {project.description
              .split(/\n\s*\n/)
              .filter((paragraph) => paragraph.trim())
              .map((paragraph, i) => (
                <p key={i} className="text-[19px] leading-[1.65] whitespace-pre-line">
                  {paragraph.trim()}
                </p>
              ))}
          </section>
        )}

        {project.techStack.length > 0 && (
          <aside className="flex-[1_1_240px] flex flex-col gap-3">
            <h2 className="text-[28px] tracking-[-0.015em] font-bold">{t('stackLabel')}</h2>
            <div>
              {project.techStack.map((tech) => (
                <div key={tech} className="py-[10px] border-t border-hair">
                  {tech}
                </div>
              ))}
              <div className="border-t border-hair" />
            </div>
          </aside>
        )}
      </div>

      <ScreenshotsLightbox project={project} />

      {relatedPosts.length > 0 && <RelatedPosts posts={relatedPosts} locale={locale} />}
    </>
  );
}
