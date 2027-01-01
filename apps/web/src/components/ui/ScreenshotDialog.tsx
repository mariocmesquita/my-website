'use client';

import { ChevronLeft, ChevronRight, Loader2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';

import { FadeImage } from '@/components/site/FadeImage';
import { Button } from '@/components/ui/button';
import { Dialog, DialogOverlay, DialogPortal } from '@/components/ui/Dialog';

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
      else if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, prev, next, onOpenChange]);

  if (images.length === 0) return null;

  const visibleIndexes = Array.from(
    new Set([index, (index - 1 + images.length) % images.length, (index + 1) % images.length]),
  );
  const currentLoaded = loadedSrcs.has(images[index]!);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-black/85 backdrop-blur-md" />

        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-8 animate-in fade-in-0 duration-200"
          onClick={() => onOpenChange(false)}
        >
          <div
            className="w-full max-w-5xl flex items-center justify-between mb-3 px-1"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="font-sans text-[12px] tabular-nums text-white/40">
              {index + 1} / {images.length}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="w-8 h-8 rounded-full text-white/50 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
              <span className="sr-only">{t('close')}</span>
            </Button>
          </div>

          <div
            className="flex w-full max-w-5xl items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            {images.length > 1 && (
              <Button
                variant="outline"
                size="icon"
                onClick={prev}
                className="w-10 h-10 shrink-0 rounded-full bg-black/40 border-white/15 text-white hover:bg-black/65 hover:text-white hover:border-white/30 backdrop-blur-sm shadow-lg"
              >
                <ChevronLeft className="w-5 h-5" />
                <span className="sr-only">{t('previous')}</span>
              </Button>
            )}

            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl bg-black/30">
              {visibleIndexes.map((i) => {
                const src = images[i]!;
                const isCurrent = i === index;
                return (
                  <div
                    key={src}
                    aria-hidden={isCurrent ? undefined : true}
                    className={`absolute inset-0 ${isCurrent ? '' : 'opacity-0 pointer-events-none'}`}
                  >
                    <FadeImage
                      src={src}
                      alt={`Screenshot ${i + 1} — ${title}`}
                      fill
                      pulse={false}
                      sizes="(max-width: 1280px) 100vw, 1280px"
                      className="object-contain"
                      onLoad={() => markLoaded(src)}
                    />
                  </div>
                );
              })}
              {!currentLoaded && (
                <div
                  role="status"
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                  <Loader2 className="w-8 h-8 animate-spin text-white/60" aria-hidden="true" />
                  <span className="sr-only">{t('loading')}</span>
                </div>
              )}
            </div>

            {images.length > 1 && (
              <Button
                variant="outline"
                size="icon"
                onClick={next}
                className="w-10 h-10 shrink-0 rounded-full bg-black/40 border-white/15 text-white hover:bg-black/65 hover:text-white hover:border-white/30 backdrop-blur-sm shadow-lg"
              >
                <ChevronRight className="w-5 h-5" />
                <span className="sr-only">{t('next')}</span>
              </Button>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-2 mt-5" onClick={(e) => e.stopPropagation()}>
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => onIndexChange(i)}
                  aria-label={t('dot', { index: i + 1 })}
                  className={`rounded-full transition-all duration-300 ${
                    i === index ? 'w-5 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/30 hover:bg-white/55'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </DialogPortal>
    </Dialog>
  );
}
