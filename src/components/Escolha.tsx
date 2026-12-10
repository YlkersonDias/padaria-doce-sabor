import { Minus, Plus } from 'lucide-react';

type EscolhaProps<T extends string> = {
  rotulo: string;
  opcoes: { valor: T; texto: string }[];
  valor: T;
  onMudar: (v: T) => void;
};

// Grupo de botões em que só uma opção fica marcada.
export function Escolha<T extends string>({ rotulo, opcoes, valor, onMudar }: EscolhaProps<T>) {
  return (
    <fieldset>
      <legend className="mb-2 text-[15px] font-semibold text-letreiro">{rotulo}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={rotulo}>
        {opcoes.map((o) => {
          const marcado = o.valor === valor;
          return (
            <button
              key={o.valor}
              type="button"
              role="radio"
              aria-checked={marcado}
              onClick={() => onMudar(o.valor)}
              className={
                'min-h-11 flex-1 basis-[calc(50%-0.25rem)] rounded-xl border-2 px-3 text-[15px] font-medium transition-colors sm:basis-0 ' +
                (marcado
                  ? 'border-bordo-600 bg-bordo-600 text-white'
                  : 'border-pedra-200 bg-white text-letreiro hover:border-bordo-300')
              }
            >
              {o.texto}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

type ContadorProps = {
  quantidade: number;
  nome: string;
  onMudar: (delta: number) => void;
  minimo?: number;
  tamanho?: 'p' | 'm';
};

// Botões de menos e mais com a quantidade no meio.
export function Contador({ quantidade, nome, onMudar, minimo = 0, tamanho = 'm' }: ContadorProps) {
  const botao = tamanho === 'p' ? 'h-9 w-9' : 'h-11 w-11';
  return (
    <div className="flex items-center rounded-full border-2 border-pedra-200 bg-white">
      <button
        type="button"
        onClick={() => onMudar(-1)}
        disabled={quantidade <= minimo}
        className={botao + ' flex items-center justify-center rounded-full text-bordo-600 transition-colors hover:bg-pedra-100 disabled:text-pedra-300 disabled:hover:bg-transparent'}
        aria-label={'Tirar um ' + nome}
      >
        <Minus size={16} strokeWidth={2.5} />
      </button>
      <span className="min-w-7 text-center font-semibold tabular-nums" aria-live="polite">
        {quantidade}
      </span>
      <button
        type="button"
        onClick={() => onMudar(1)}
        className={botao + ' flex items-center justify-center rounded-full text-bordo-600 transition-colors hover:bg-pedra-100'}
        aria-label={'Mais um ' + nome}
      >
        <Plus size={16} strokeWidth={2.5} />
      </button>
    </div>
  );
}
