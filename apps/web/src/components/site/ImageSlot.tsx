import { FadeImage } from '@/components/site/FadeImage';

interface ImageSlotProps {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  fit?: 'cover' | 'contain';
  priority?: boolean;
}

export function ImageSlot({ src, alt, className, sizes, fit = 'cover', priority }: ImageSlotProps) {
  if (!src) return <div aria-hidden="true" className={`bg-tint ${className ?? ''}`} />;

  return (
    <div className={`above-grain bg-tint ${className ?? ''}`}>
      <FadeImage
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={fit === 'contain' ? 'object-contain' : 'object-cover'}
      />
    </div>
  );
}
