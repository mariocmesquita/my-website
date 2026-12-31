import { type ProjectListItem } from '@my-website/schemas/project';
import { getTranslations } from 'next-intl/server';

import { RowLink, RowsEnd } from '@/components/site/RowLink';

interface RelatedProjectsProps {
  projects: ProjectListItem[];
}

export async function RelatedProjects({ projects }: RelatedProjectsProps) {
  const t = await getTranslations();

  return (
    <section className="site-wrap flex flex-col gap-5 pt-14 pb-[88px]">
      <h2 className="text-[28px] tracking-[-0.015em] font-bold">{t('relatedProjects')}</h2>
      <div>
        {projects.map((project) => (
          <RowLink key={project.id} href={`/projects/${project.slug}`}>
            <strong className="flex-[1_1_240px] text-[20px] font-bold group-hover:underline decoration-acc decoration-2">
              {project.title}
            </strong>
            <span className="flex-[2_1_300px] text-mut">{project.summary}</span>
          </RowLink>
        ))}
        <RowsEnd />
      </div>
    </section>
  );
}
