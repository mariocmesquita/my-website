'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useCallback, useEffect, useState } from 'react';

import { FadeImage } from '@/components/site/FadeImage';
import { GalleryNavButton } from '@/components/site/GalleryNavButton';
import { ThumbStrip } from '@/components/site/ThumbStrip';
import { Dialog, DialogOverlay, DialogPortal, DialogTitle } from '@/components/ui/Dialog';
import { useReturnFocus } from '@/hooks/useReturnFocus';

interface ScreenshotDialogProps {
  images: string[];
  title: string;
  index: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onIndexChange: (index: number) => void;
}

export function ScreenshotDialog({
  images,
  title,
  index,
  open,
  onOpenChange,
  onIndexChange,
}: ScreenshotDialogProps) {
  const t = useTranslations('screenshots');
  const returnFocus = useReturnFocus();
  const [loadedSrcs, setLoadedSrcs] = useState<ReadonlySet<string>>(new Set());

  const markLoaded = useCallback((src: string) => {
    setLoadedSrcs((prev) => (prev.has(src) ? prev : new Set(prev).add(src)));
  }, []);

  const prev = useCallback(() => {
    onIndexChange((index - 1 + images.length) % images.length);
  }, [index, images.length, onIndexChange]);

  const next = useCallback(() => {
    onIndexChange((index + 1) % images.length);
  }, [index, images.length, onIndexChange]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, prev, next]);

  if (images.length === 0) return null;

  const visibleIndexes = Array.from(
    new Set([index, (index - 1 + images.length) % images.length, (index + 1) % images.length]),
  );
  const currentLoaded = loadedSrcs.has(images[index]!);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-paper" />

        <DialogPrimitive.Content
          aria-describedby={undefined}
          {...returnFocus}
          className="fixed inset-0 z-50 flex flex-col items-center gap-4 overflow-y-auto bg-paper p-4 font-satoshi text-ink outline-none animate-in fade-in-0 duration-200 sm:p-8"
          onClick={() => onOpenChange(false)}
        >
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <div
            className="flex w-full max-w-5xl items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-[15px] tabular-nums text-ink">
              {index + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center border border-ink bg-paper text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <X className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">{t('close')}</span>
            </button>
          </div>

          <div
            className="relative aspect-[16/10] w-[min(100%,calc((100vh-220px)*1.6))] bg-tint"
            onClick={(e) => e.stopPropagation()}
          >
            {visibleIndexes.map((i) => {
              const src = images[i]!;
              const isCurrent = i === index;
              return (
                <div
                  key={src}
                  aria-hidden={isCurrent ? undefined : true}
                  className={`absolute inset-0 overflow-hidden ${isCurrent ? '' : 'opacity-0 pointer-events-none'}`}
                >
                  <FadeImage
                    src={src}
                    alt={t('alt', { index: i + 1, title })}
                    fill
                    sizes="(max-width: 1280px) 100vw, 1280px"
                    className="object-contain"
                    onLoad={() => markLoaded(src)}
                  />
                </div>
              );
            })}
            {!currentLoaded && (
              <span role="status" className="sr-only">
                {t('loading')}
              </span>
            )}
            {images.length > 1 && (
              <>
                <GalleryNavButton direction="previous" label={t('previous')} onClick={prev} />
                <GalleryNavButton direction="next" label={t('next')} onClick={next} />
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
              <ThumbStrip
                images={images}
                selected={index}
                onSelect={onIndexChange}
                getLabel={(i) => t('dot', { index: i + 1 })}
                thumbClassName="w-24"
                centered
                sizes="96px"
              />
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
