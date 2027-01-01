'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { FadeImage } from '@/components/site/FadeImage';
import { ImageSlot } from '@/components/site/ImageSlot';
import { ScreenshotDialog } from '@/components/ui/ScreenshotDialog';

interface AppGalleryProps {
  images: string[];
  name: string;
}

const NAV_BUTTON =
  'absolute top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center bg-paper/90 border border-ink text-ink cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink';

export function AppGallery({ images, name }: AppGalleryProps) {
  const t = useTranslations('apps');
  const tShots = useTranslations('screenshots');
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Rola só a faixa na horizontal (scrollIntoView poderia mover a página na vertical)
  useEffect(() => {
    const strip = stripRef.current;
    const thumb = thumbRefs.current[selected];
    if (!strip || !thumb) return;
    const left = thumb.offsetLeft;
    const right = left + thumb.offsetWidth;
    if (left < strip.scrollLeft) strip.scrollTo({ left: left - 2, behavior: 'smooth' });
    else if (right > strip.scrollLeft + strip.clientWidth)
      strip.scrollTo({ left: right - strip.clientWidth + 2, behavior: 'smooth' });
  }, [selected]);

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
      <div className="relative w-full aspect-[16/10] bg-tint overflow-hidden">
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
            <button
              type="button"
              onClick={prev}
              aria-label={t('galleryPrevious')}
              className={`${NAV_BUTTON} left-2`}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={t('galleryNext')}
              className={`${NAV_BUTTON} right-2`}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="absolute bottom-2 right-2 bg-paper/90 px-2 py-0.5 text-[13px] tabular-nums text-ink pointer-events-none">
              {selected + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div
          ref={stripRef}
          className="relative flex gap-3 overflow-x-auto snap-x p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((src, i) => (
            <button
              key={src}
              ref={(el) => {
                thumbRefs.current[i] = el;
              }}
              type="button"
              onClick={() => setSelected(i)}
              aria-label={tShots('dot', { index: i + 1 })}
              aria-current={i === selected ? 'true' : undefined}
              className={`relative flex-none snap-start aspect-[16/10] bg-tint cursor-pointer w-[calc((100%-24px)/3)] sm:w-[calc((100%-36px)/4)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink ${
                i === selected
                  ? 'outline outline-2 outline-ink'
                  : 'opacity-55 hover:opacity-100 transition-opacity'
              }`}
            >
              <FadeImage
                src={src}
                alt={`${name} ${i + 1}`}
                fill
                sizes="(max-width: 1024px) 25vw, 15vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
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
