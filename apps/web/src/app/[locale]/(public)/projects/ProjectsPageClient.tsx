'use client';

import { type ProjectListItem } from '@my-website/schemas/project';
import { ArrowUpDown, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useRef, useState } from 'react';

import { ImageSlot } from '@/components/site/ImageSlot';
import { FilterPopover } from '@/components/ui/FilterPopover';
import { useFilterParams } from '@/hooks/useFilterParams';
import { Link, useRouter } from '@/i18n/navigation';

interface ProjectsPageClientProps {
  projects: ProjectListItem[];
}

export function ProjectsPageClient({ projects }: ProjectsPageClientProps) {
  const t = useTranslations('projects');
  const router = useRouter();
  const { searchParams, updateParams } = useFilterParams();

  const q = searchParams.get('q') ?? '';
  const selectedTechs = useMemo(() => {
    const raw = searchParams.get('tech');
    return raw ? raw.split(',').filter(Boolean) : [];
  }, [searchParams]);
  const sort = (searchParams.get('sort') ?? 'newest') as 'newest' | 'oldest';

  const allTechs = useMemo(() => {
    const set = new Set<string>();
    for (const p of projects) for (const tech of p.techStack) set.add(tech);
    return Array.from(set).sort();
  }, [projects]);

  const filtered = useMemo(() => {
    let result = [...projects];
    if (q.trim()) {
      const lower = q.toLowerCase();
      result = result.filter(
        (p) => p.title.toLowerCase().includes(lower) || p.summary.toLowerCase().includes(lower),
      );
    }
    if (selectedTechs.length > 0)
      result = result.filter((p) => selectedTechs.every((tech) => p.techStack.includes(tech)));
    if (sort === 'oldest') result.reverse();
    return result;
  }, [projects, q, selectedTechs, sort]);

  const toggleTech = (tech: string) => {
    const next = selectedTechs.includes(tech)
      ? selectedTechs.filter((t) => t !== tech)
      : [...selectedTechs, tech];
    updateParams({ tech: next.length > 0 ? next.join(',') : null });
  };

  const toggleSort = () => updateParams({ sort: sort === 'newest' ? 'oldest' : 'newest' });

  const clearFilters = () => router.replace('/projects', { scroll: false });

  const hasFilters = q !== '' || selectedTechs.length > 0 || sort !== 'newest';

  const [techSearch, setTechSearch] = useState('');
  const techSearchRef = useRef<HTMLInputElement>(null);

  const filteredTechOptions = useMemo(() => {
    if (!techSearch.trim()) return allTechs;
    const lower = techSearch.toLowerCase();
    return allTechs.filter((tech) => tech.toLowerCase().includes(lower));
  }, [allTechs, techSearch]);

  return (
    <>
      <div className="site-wrap flex flex-wrap gap-3 pb-7">
        <input
          type="text"
          aria-label={t('searchPlaceholder')}
          placeholder={t('searchPlaceholder')}
          value={q}
          onChange={(e) => updateParams({ q: e.target.value || null })}
          className="field flex-[1_1_260px] text-ink placeholder:text-mut focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        />

        {allTechs.length > 0 && (
          <FilterPopover
            label={t('techFilter')}
            count={selectedTechs.length}
            searchRef={techSearchRef}
            searchValue={techSearch}
            onSearchChange={setTechSearch}
            options={filteredTechOptions}
            selected={selectedTechs}
            onToggle={toggleTech}
            onClear={() => updateParams({ tech: null })}
            onOpenChange={(open) => {
              if (open) setTimeout(() => techSearchRef.current?.focus(), 50);
              else setTechSearch('');
            }}
          />
        )}

        <button
          type="button"
          onClick={toggleSort}
          className="field gap-2 text-ink cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <ArrowUpDown className="w-4 h-4" aria-hidden="true" />
          {sort === 'newest' ? t('sortNewest') : t('sortOldest')}
        </button>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 min-h-[46px] px-2 text-mut underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            {t('clear')}
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <section className="site-wrap pt-3 pb-24 grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-x-10 gap-y-14">
          {filtered.map((project) => (
            <ProjectGridCard key={project.id} project={project} />
          ))}
        </section>
      ) : (
        <div className="site-wrap pt-3 pb-24 flex flex-col items-start gap-3">
          <p className="text-mut">{t('noResults')}</p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-ink underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {t('clearFilters')}
            </button>
          )}
        </div>
      )}
    </>
  );
}

function ProjectGridCard({ project }: { project: ProjectListItem }) {
  return (
    <Link href={`/projects/${project.slug}`} className="flex flex-col gap-[14px] no-underline">
      <ImageSlot
        src={project.bannerImage}
        alt={project.title}
        sizes="(max-width: 640px) 100vw, (max-width: 1120px) 50vw, 360px"
        className="w-full aspect-[16/10]"
      />
      <h3 className="pt-1 text-[26px] leading-[1.15] tracking-[-0.01em] font-bold">
        {project.title}
      </h3>
      <p className="text-mut">{project.summary}</p>
      {project.techStack.length > 0 && (
        <p className="text-[15px]">{project.techStack.join(', ')}</p>
      )}
    </Link>
  );
}
