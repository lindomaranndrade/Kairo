import type { CSSProperties } from 'react';

/** Índice para a animação de entrada escalonada (`motion.reveal`). */
export function stagger(index: number): CSSProperties {
  return { '--i': index } as CSSProperties;
}
