'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { ImageSlot } from '@/components/site/ImageSlot';
import { ScreenshotDialog } from '@/components/ui/ScreenshotDialog';

interface AppGalleryProps {
  images: string[];
  name: string;
}

export function AppGallery({ images, name }: AppGalleryProps) {
  const t = useTranslations('apps');
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  if (images.length === 0) {
    return <ImageSlot alt={name} className="w-full aspect-[16/10]" />;
  }

  const openAt = (i: number) => {
    setIndex(i);
    setOpen(true);
  };

  const thumbs = images.slice(0, 4);

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => openAt(0)}
        aria-label={t('galleryOpen', { index: 1 })}
        className="relative w-full aspect-[16/10] bg-tint cursor-zoom-in"
      >
        <Image
          src={images[0]!}
          alt={name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-contain"
        />
      </button>
      {thumbs.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {thumbs.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => openAt(i)}
              aria-label={t('galleryOpen', { index: i + 1 })}
              className="relative w-full aspect-[16/10] bg-tint cursor-zoom-in"
            >
              <Image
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
        index={index}
        open={open}
        onOpenChange={setOpen}
        onIndexChange={setIndex}
      />
    </div>
  );
}
