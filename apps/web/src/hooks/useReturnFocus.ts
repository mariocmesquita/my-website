import { useRef } from 'react';

// O Dialog do Radix só devolve o foco a um Dialog.Trigger; os visualizadores abrem por estado,
// então guardam quem tinha o foco ao abrir e o devolvem ao fechar.
export function useReturnFocus() {
  const previous = useRef<HTMLElement | null>(null);

  return {
    onOpenAutoFocus: () => {
      previous.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      previous.current?.focus();
    },
  };
}
