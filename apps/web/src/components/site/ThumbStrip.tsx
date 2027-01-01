'use client';

import { useEffect, useRef } from 'react';

import { FadeImage } from '@/components/site/FadeImage';

interface ThumbStripProps {
  images: string[];
  selected: number;
  onSelect: (index: number) => void;
  getLabel: (index: number) => string;
  /** Classes de largura das miniaturas (o padrão mostra 3 ou 4 por linha). */
  thumbClassName?: string;
  centered?: boolean;
  sizes?: string;
}

const DEFAULT_THUMB = 'w-[calc((100%-24px)/3)] sm:w-[calc((100%-36px)/4)]';

export function ThumbStrip({
  images,
  selected,
  onSelect,
  getLabel,
  thumbClassName = DEFAULT_THUMB,
  centered = false,
  sizes = '(max-width: 1024px) 25vw, 15vw',
}: ThumbStripProps) {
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

  return (
    <div
      ref={stripRef}
      className={`above-grain flex gap-3 overflow-x-auto snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
        centered ? '[&>:first-child]:ml-auto [&>:last-child]:mr-auto' : ''
      }`}
    >
      {images.map((src, i) => (
        <button
          key={src}
          ref={(el) => {
            thumbRefs.current[i] = el;
          }}
          type="button"
          onClick={() => onSelect(i)}
          aria-label={getLabel(i)}
          aria-current={i === selected ? 'true' : undefined}
          className={`relative flex-none snap-start aspect-[16/10] bg-tint cursor-pointer outline-none after:absolute after:inset-0 after:border-2 after:content-[''] ${thumbClassName} ${
            i === selected
              ? 'after:border-ink'
              : 'after:border-transparent opacity-55 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:after:border-ink'
          }`}
        >
          <FadeImage src={src} alt="" fill sizes={sizes} className="object-cover" />
        </button>
      ))}
    </div>
  );
}
