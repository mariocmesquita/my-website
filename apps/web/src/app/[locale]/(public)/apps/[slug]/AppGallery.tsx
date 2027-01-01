'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { FadeImage } from '@/components/site/FadeImage';
import { GalleryNavButton } from '@/components/site/GalleryNavButton';
import { ImageSlot } from '@/components/site/ImageSlot';
import { ThumbStrip } from '@/components/site/ThumbStrip';
import { ScreenshotDialog } from '@/components/ui/ScreenshotDialog';

interface AppGalleryProps {
  images: string[];
  name: string;
}

export function AppGallery({ images, name }: AppGalleryProps) {
  const t = useTranslations('apps');
  const tShots = useTranslations('screenshots');
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  if (images.length === 0) {
    return <ImageSlot alt={name} className="w-full aspect-[16/10]" />;
  }

  const count = images.length;
  const prev = () => setSelected((selected - 1 + count) % count);
  const next = () => setSelected((selected + 1) % count);

  const visibleIndexes = Array.from(
    new Set([selected, (selected - 1 + count) % count, (selected + 1) % count]),
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="above-grain w-full aspect-[16/10] bg-tint overflow-hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t('galleryOpen', { index: selected + 1 })}
          className="absolute inset-0 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
        >
          {visibleIndexes.map((i) => {
            const isCurrent = i === selected;
            return (
              <span
                key={images[i]}
                aria-hidden={isCurrent ? undefined : true}
                className={`absolute inset-0 block ${isCurrent ? '' : 'opacity-0 pointer-events-none'}`}
              >
                <FadeImage
                  src={images[i]!}
                  alt={isCurrent ? name : `${name} ${i + 1}`}
                  fill
                  priority={i === 0}
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-contain"
                />
              </span>
            );
          })}
        </button>
        {count > 1 && (
          <>
            <GalleryNavButton direction="previous" label={t('galleryPrevious')} onClick={prev} />
            <GalleryNavButton direction="next" label={t('galleryNext')} onClick={next} />
            <span className="absolute bottom-2 right-2 bg-paper/90 px-2 py-0.5 text-[13px] tabular-nums text-ink pointer-events-none">
              {selected + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <ThumbStrip
          images={images}
          selected={selected}
          onSelect={setSelected}
          getLabel={(i) => tShots('dot', { index: i + 1 })}
        />
      )}

      <ScreenshotDialog
        images={images}
        title={name}
        index={selected}
        open={open}
        onOpenChange={setOpen}
        onIndexChange={setSelected}
      />
    </div>
  );
}
