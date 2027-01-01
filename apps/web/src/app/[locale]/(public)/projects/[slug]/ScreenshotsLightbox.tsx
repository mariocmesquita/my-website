'use client';

import { type ProjectDetail } from '@my-website/schemas/project';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { FadeImage } from '@/components/site/FadeImage';
import { ScreenshotDialog } from '@/components/ui/ScreenshotDialog';

export function ScreenshotsLightbox({ project }: { project: ProjectDetail }) {
  const t = useTranslations('screenshots');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const { screenshots } = project;

  if (screenshots.length === 0) return null;

  const openAt = (index: number) => {
    setActiveIndex(index);
    setOpen(true);
  };

  return (
    <section className="site-wrap flex flex-col gap-5 pt-16">
      <h2 className="text-[28px] tracking-[-0.015em] font-bold">{t('label')}</h2>

      <div className="above-grain grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">
        {screenshots.map((src, i) => (
          <button
            key={i}
            type="button"
            onClick={() => openAt(i)}
            className="group relative block aspect-[16/10] overflow-hidden bg-tint cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <FadeImage
              src={src}
              alt={t('alt', { index: i + 1, title: project.title })}
              fill
              sizes="(max-width: 640px) 100vw, 360px"
              className="object-cover transition-opacity duration-200 group-hover:opacity-90"
            />
          </button>
        ))}
      </div>

      <ScreenshotDialog
        images={screenshots}
        title={project.title}
        index={activeIndex}
        open={open}
        onOpenChange={setOpen}
        onIndexChange={setActiveIndex}
      />
    </section>
  );
}
