import { useEffect, useId, useRef, type ReactNode } from 'react';

type Props = {
  aberto: boolean;
  onFechar: () => void;
  titulo: string;
  /** "centro": janela no meio da tela (no celular sobe de baixo). "lateral": gaveta à direita. */
  tipo?: 'centro' | 'lateral';
  children: (tituloId: string) => ReactNode;
};

// Janela com fundo escuro: fecha com Esc ou clicando fora e trava a rolagem da página.
export default function Painel({ aberto, onFechar, titulo, tipo = 'centro', children }: Props) {
  const tituloId = useId();
  const caixa = useRef<HTMLDivElement>(null);
  // Guarda a função mais recente sem reiniciar o efeito (o que roubaria o foco dos campos).
  const fechar = useRef(onFechar);
  fechar.current = onFechar;

  useEffect(() => {
    if (!aberto) return;
    const anterior = document.activeElement as HTMLElement | null;
    const rolagem = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    caixa.current?.focus();
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && fechar.current();
    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.body.style.overflow = rolagem;
      document.removeEventListener('keydown', aoTeclar);
      anterior?.focus();
    };
  }, [aberto]);

  if (!aberto) return null;

  const posicao =
    tipo === 'lateral'
      ? 'items-end sm:items-stretch sm:justify-end'
      : 'items-end sm:items-center sm:justify-center';
  const formato =
    tipo === 'lateral'
      ? 'h-[94dvh] sm:h-full w-full sm:max-w-md rounded-t-3xl sm:rounded-none'
      : 'max-h-[92dvh] w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl';

  return (
    <div className={'fixed inset-0 z-50 flex ' + posicao}>
      <div className="absolute inset-0 bg-bordo-900/55 animate-aparecer" onClick={onFechar} aria-hidden="true" />
      <div
        ref={caixa}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        aria-label={titulo}
        tabIndex={-1}
        className={'relative flex flex-col overflow-hidden bg-white shadow-2xl outline-none animate-subir ' + formato}
      >
        {children(tituloId)}
      </div>
    </div>
  );
}
