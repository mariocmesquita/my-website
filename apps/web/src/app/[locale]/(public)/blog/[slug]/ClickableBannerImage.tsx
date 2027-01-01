'use client';

import { useState } from 'react';

import { FadeImage } from '@/components/site/FadeImage';
import { Lightbox } from '@/components/ui/Lightbox';

interface ClickableBannerImageProps {
  src: string;
  alt: string;
}

export function ClickableBannerImage({ src, alt }: ClickableBannerImageProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="above-grain block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <FadeImage
          src={src}
          alt={alt}
          width={1280}
          height={720}
          sizes="(max-width: 760px) 100vw, 720px"
          className="aspect-video w-full object-cover"
          priority
        />
      </button>
      {open && <Lightbox src={src} alt={alt} onClose={() => setOpen(false)} />}
    </>
  );
}
