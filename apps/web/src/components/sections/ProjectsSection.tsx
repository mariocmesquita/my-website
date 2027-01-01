import { type ProjectListItem } from '@my-website/schemas/project';
import { getTranslations } from 'next-intl/server';

import { ImageSlot } from '@/components/site/ImageSlot';
import { RowLink, RowsEnd } from '@/components/site/RowLink';
import { SectionHead } from '@/components/site/SectionHead';
import { Link } from '@/i18n/navigation';

interface ProjectsSectionProps {
  projects: ProjectListItem[];
}

export async function ProjectsSection({ projects }: ProjectsSectionProps) {
  const t = await getTranslations('projects');
  const [featured, ...others] = projects;

  if (!featured) return null;

  const rest = others.slice(0, 3);

  return (
    <section className="site-wrap flex flex-col gap-8 py-[72px]">
      <SectionHead title={t('pageHeading')} linkLabel={t('viewAll')} href="/projects" />
      <Link
        href={`/projects/${featured.slug}`}
        className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-8 items-end no-underline"
      >
        <ImageSlot
          src={featured.bannerImage}
          alt={featured.title}
          className="w-full aspect-[16/10]"
          sizes="(min-width: 768px) 600px, 100vw"
        />
        <div className="flex flex-col gap-3">
          <span className="text-mut text-[15px]">{t('featured')}</span>
          <h3 className="text-[clamp(28px,3vw,38px)] leading-[1.08] tracking-[-0.02em] font-bold">
            {featured.title}
          </h3>
          <p className="text-mut">{featured.summary}</p>
          {featured.techStack.length > 0 && (
            <p className="text-[15px]">{featured.techStack.join(', ')}</p>
          )}
        </div>
      </Link>
      {rest.length > 0 && (
        <div>
          {rest.map((project) =>
            project.bannerImage ? (
              <RowLink
                key={project.id}
                href={`/projects/${project.slug}`}
                className="!grid grid-cols-1 sm:grid-cols-[220px_1fr] !items-center !gap-y-4 sm:!gap-x-8"
              >
                <ImageSlot
                  src={project.bannerImage}
                  alt={project.title}
                  sizes="(min-width: 640px) 220px, 100vw"
                  className="w-full aspect-[16/10]"
                />
                <div className="flex flex-col gap-1.5 min-w-0">
                  <strong className="text-[20px] group-hover:underline decoration-acc decoration-2">
                    {project.title}
                  </strong>
                  <span className="text-mut">{project.summary}</span>
                  {project.techStack.length > 0 && (
                    <span className="hidden sm:block text-[15px]">
                      {project.techStack.join(', ')}
                    </span>
                  )}
                </div>
              </RowLink>
            ) : (
              <RowLink key={project.id} href={`/projects/${project.slug}`}>
                <strong className="flex-[1_1_220px] text-[20px] group-hover:underline decoration-acc decoration-2">
                  {project.title}
                </strong>
                <span className="text-mut flex-[2_1_300px]">{project.summary}</span>
              </RowLink>
            ),
          )}
          <RowsEnd />
        </div>
      )}
    </section>
  );
}
