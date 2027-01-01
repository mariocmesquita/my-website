'use client';

import Image from 'next/image';
import { type ComponentProps, useCallback, useState } from 'react';

type FadeImageProps = ComponentProps<typeof Image> & {
  /** Desative quando o contêiner tem fundo escuro e outro indicador de carregamento. */
  pulse?: boolean;
};

/**
 * `next/image` com estado de carregamento: um placeholder `bg-tint` pulsando
 * (absoluto, cobre o contêiner pai, que deve ser `relative`) e fade-in ao carregar.
 */
export function FadeImage({ className, onLoad, onError, pulse = true, ...props }: FadeImageProps) {
  // Com priority não há opacity-0 no SSR: senão a imagem do LCP fica invisível até a hidratação
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(
    props.priority ? 'loaded' : 'loading',
  );

  // Imagem já em cache pode ter carregado antes da hidratação (onLoad perdido)
  const ref = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setStatus('loaded');
  }, []);

  return (
    <>
      {pulse && status === 'loading' && (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-tint animate-pulse motion-reduce:animate-none"
        />
      )}
      <Image
        {...props}
        ref={ref}
        className={`${className ?? ''} transition-opacity duration-300 motion-reduce:transition-none ${
          status === 'loaded' ? 'opacity-100' : 'opacity-0'
        }`}
        onLoad={(e) => {
          setStatus('loaded');
          onLoad?.(e);
        }}
        onError={(e) => {
          setStatus('error');
          onError?.(e);
        }}
      />
    </>
  );
}
