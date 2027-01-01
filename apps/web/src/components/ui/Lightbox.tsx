'use client';

import { X, ZoomIn, ZoomOut } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useRef, useState } from 'react';

import { Dialog, DialogOverlay, DialogPortal, DialogTitle } from '@/components/ui/Dialog';
import { useReturnFocus } from '@/hooks/useReturnFocus';

const MIN_SCALE = 0.5;
const MAX_SCALE = 2;
const STEP = 0.25;
const OPTIMIZABLE_ORIGIN = 'https://firebasestorage.googleapis.com/';
const CONTROL =
  'flex h-10 w-10 items-center justify-center text-ink cursor-pointer disabled:opacity-40 disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink';

const optimizedSrc = (src: string) =>
  src.startsWith(OPTIMIZABLE_ORIGIN)
    ? `/_next/image?url=${encodeURIComponent(src)}&w=1920&q=75`
    : src;

interface LightboxProps {
  src: string;
  alt: string;
  caption?: string;
  onClose: () => void;
}

export function Lightbox({ src, alt, caption, onClose }: LightboxProps) {
  const t = useTranslations('screenshots');
  const returnFocus = useReturnFocus();
  const [scale, setScale] = useState(1);
  const [loaded, setLoaded] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOrigin = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);
  const didDrag = useRef(false);

  const canDrag = scale > 1;

  const zoom = (delta: number) => {
    const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round((scale + delta) * 100) / 100));
    setScale(next);
    if (next <= 1) setOffset({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
    if (!canDrag) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOrigin.current = { px: e.clientX, py: e.clientY, ox: offset.x, oy: offset.y };
    didDrag.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLImageElement>) => {
    if (!dragOrigin.current) return;
    const dx = e.clientX - dragOrigin.current.px;
    const dy = e.clientY - dragOrigin.current.py;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) didDrag.current = true;
    setOffset({ x: dragOrigin.current.ox + dx, y: dragOrigin.current.oy + dy });
  };

  const handlePointerUp = () => {
    dragOrigin.current = null;
    setIsDragging(false);
  };

  const handleImageClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogPortal>
        <DialogOverlay className="z-[200] bg-paper" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          {...returnFocus}
          className="fixed inset-0 z-[200] flex flex-col bg-paper font-satoshi text-ink outline-none"
          onClick={() => {
            if (didDrag.current) {
              didDrag.current = false;
              return;
            }
            onClose();
          }}
        >
          <DialogTitle className="sr-only">{alt}</DialogTitle>
          <div
            className="relative flex items-center justify-center px-4 py-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center border border-ink bg-paper">
              <button
                type="button"
                onClick={() => zoom(-STEP)}
                disabled={scale <= MIN_SCALE}
                className={CONTROL}
                aria-label={t('zoomOut')}
              >
                <ZoomOut size={18} aria-hidden="true" />
              </button>
              <span className="w-14 border-x border-ink text-center text-[15px] leading-10 tabular-nums">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => zoom(STEP)}
                disabled={scale >= MAX_SCALE}
                className={CONTROL}
                aria-label={t('zoomIn')}
              >
                <ZoomIn size={18} aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className={`${CONTROL} absolute right-4 border border-ink bg-paper`}
              aria-label={t('close')}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden">
            {!loaded && (
              <span
                role="status"
                className="absolute text-[15px] text-mut motion-safe:animate-pulse"
              >
                {t('loading')}
              </span>
            )}
            <img
              src={optimizedSrc(src)}
              onLoad={() => setLoaded(true)}
              onError={() => setLoaded(true)}
              alt={alt}
              draggable={false}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onClick={handleImageClick}
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
                transition: isDragging ? 'none' : 'transform 0.2s ease',
                cursor: canDrag ? (isDragging ? 'grabbing' : 'grab') : 'default',
                userSelect: 'none',
              }}
              className={`max-h-[80vh] max-w-[90vw] object-contain ${loaded ? 'opacity-100' : 'opacity-0'}`}
            />
          </div>

          {caption && (
            <div className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
              <p className="text-center text-[15px] text-mut">{caption}</p>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
