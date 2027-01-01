import { ChevronLeft, ChevronRight } from 'lucide-react';

interface GalleryNavButtonProps {
  direction: 'previous' | 'next';
  label: string;
  onClick: () => void;
}

/** Botão quadrado de anterior/próxima, posicionado sobre a imagem (contêiner `relative`). */
export function GalleryNavButton({ direction, label, onClick }: GalleryNavButtonProps) {
  const Icon = direction === 'previous' ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`absolute top-1/2 z-[1] -translate-y-1/2 flex h-10 w-10 items-center justify-center bg-paper/90 border border-ink text-ink cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
        direction === 'previous' ? 'left-2' : 'right-2'
      }`}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
