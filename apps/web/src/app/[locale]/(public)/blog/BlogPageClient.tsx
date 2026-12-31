'use client';

import { type PostListItem } from '@my-website/schemas/post';
import { ArrowUpDown, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useRef, useState } from 'react';

import { RowLink, RowsEnd } from '@/components/site/RowLink';
import { FilterPopover } from '@/components/ui/FilterPopover';
import { useFilterParams } from '@/hooks/useFilterParams';
import { useRouter } from '@/i18n/navigation';
import { type FormatLocale, formatShortDate } from '@/lib/format';

interface BlogPageClientProps {
  posts: PostListItem[];
  locale: string;
}

export function BlogPageClient({ posts, locale }: BlogPageClientProps) {
  const t = useTranslations('posts');
  const router = useRouter();
  const { searchParams, updateParams } = useFilterParams();

  const q = searchParams.get('q') ?? '';
  const selectedTags = useMemo(() => {
    const raw = searchParams.get('tag');
    return raw ? raw.split(',').filter(Boolean) : [];
  }, [searchParams]);
  const selectedTechs = useMemo(() => {
    const raw = searchParams.get('tech');
    return raw ? raw.split(',').filter(Boolean) : [];
  }, [searchParams]);
  const sort = (searchParams.get('sort') ?? 'newest') as 'newest' | 'oldest';

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const p of posts) for (const tag of p.tags) set.add(tag);
    return Array.from(set).sort();
  }, [posts]);

  const allTechs = useMemo(() => {
    const set = new Set<string>();
    for (const p of posts) for (const tech of p.techStack) set.add(tech);
    return Array.from(set).sort();
  }, [posts]);

  const filtered = useMemo(() => {
    let result = [...posts];
    if (q.trim()) {
      const lower = q.toLowerCase();
      result = result.filter(
        (p) => p.title.toLowerCase().includes(lower) || p.summary.toLowerCase().includes(lower),
      );
    }
    if (selectedTags.length > 0)
      result = result.filter((p) => selectedTags.every((tag) => p.tags.includes(tag)));
    if (selectedTechs.length > 0)
      result = result.filter((p) => selectedTechs.every((tech) => p.techStack.includes(tech)));
    if (sort === 'oldest') result.reverse();
    return result;
  }, [posts, q, selectedTags, selectedTechs, sort]);

  const toggleTag = (tag: string) => {
    const next = selectedTags.includes(tag)
      ? selectedTags.filter((t) => t !== tag)
      : [...selectedTags, tag];
    updateParams({ tag: next.length > 0 ? next.join(',') : null });
  };

  const toggleTech = (tech: string) => {
    const next = selectedTechs.includes(tech)
      ? selectedTechs.filter((t) => t !== tech)
      : [...selectedTechs, tech];
    updateParams({ tech: next.length > 0 ? next.join(',') : null });
  };

  const toggleSort = () => updateParams({ sort: sort === 'newest' ? 'oldest' : 'newest' });

  const clearFilters = () => router.replace('/blog', { scroll: false });

  const hasFilters =
    q !== '' || selectedTags.length > 0 || selectedTechs.length > 0 || sort !== 'newest';

  const [tagSearch, setTagSearch] = useState('');
  const [techSearch, setTechSearch] = useState('');
  const tagSearchRef = useRef<HTMLInputElement>(null);
  const techSearchRef = useRef<HTMLInputElement>(null);

  const filteredTagOptions = useMemo(() => {
    if (!tagSearch.trim()) return allTags;
    const lower = tagSearch.toLowerCase();
    return allTags.filter((tag) => tag.toLowerCase().includes(lower));
  }, [allTags, tagSearch]);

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

        {allTags.length > 0 && (
          <FilterPopover
            label={t('categoryFilter')}
            count={selectedTags.length}
            searchRef={tagSearchRef}
            searchValue={tagSearch}
            onSearchChange={setTagSearch}
            options={filteredTagOptions}
            selected={selectedTags}
            onToggle={toggleTag}
            onClear={() => updateParams({ tag: null })}
            onOpenChange={(open) => {
              if (open) setTimeout(() => tagSearchRef.current?.focus(), 50);
              else setTagSearch('');
            }}
          />
        )}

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
        <section className="site-wrap pb-24">
          {filtered.map((post) => (
            <BlogRow key={post.id} post={post} locale={locale === 'pt' ? 'pt' : 'en'} />
          ))}
          <RowsEnd />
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

function BlogRow({ post, locale }: { post: PostListItem; locale: FormatLocale }) {
  return (
    <RowLink href={`/blog/${post.slug}`} className="py-[26px]">
      <span className="w-[110px] text-[15px] text-mut">
        {post.publishDate ? formatShortDate(post.publishDate, locale) : ''}
      </span>
      <span className="flex flex-[1_1_320px] flex-col gap-1.5">
        <strong className="text-[22px] leading-[1.2] font-bold group-hover:underline decoration-acc decoration-2">
          {post.title}
        </strong>
        <span className="text-mut">{post.summary}</span>
      </span>
      {post.tags[0] && <span className="text-[15px] text-mut">{post.tags[0]}</span>}
    </RowLink>
  );
}
