import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import { PageHead } from '@/components/site/PageHead';
import { getPublishedProjects } from '@/server/project';

import { ProjectsPageClient } from './ProjectsPageClient';

interface ProjectsPageProps {
  params: Promise<{ locale: string }>;
}

export default async function ProjectsPage({ params }: ProjectsPageProps) {
  const { locale } = await params;
  const [projects, t] = await Promise.all([
    getPublishedProjects(locale),
    getTranslations('projects'),
  ]);

  const countText = projects.length > 0 ? t('count', { count: projects.length }) : t('empty');

  return (
    <>
      <PageHead title={t('pageHeading')} subtitle={countText} />
      <Suspense>
        <ProjectsPageClient projects={projects} />
      </Suspense>
    </>
  );
}
