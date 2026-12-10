import { Plus } from 'lucide-react';
import { formatarPreco, type Produto } from '@/data/cardapio';
import { Contador } from '@/components/Escolha';

type Props = {
  produto: Produto;
  /** Quantas unidades deste produto já estão no pedido. */
  noPedido: number;
  onAdicionar: () => void;
  onAlterar: (delta: number) => void;
  onEscolher: () => void;
};

export default function ProdutoLinha({ produto, noPedido, onAdicionar, onAlterar, onEscolher }: Props) {
  const temOpcoes = produto.tipo !== 'simples';

  return (
    <li className="flex gap-4 border-b border-creme-200 py-5 last:border-b-0">
      <button
        type="button"
        onClick={temOpcoes ? onEscolher : onAdicionar}
        className="relative h-28 w-24 shrink-0 overflow-hidden rounded-b-2xl rounded-t-[3rem] bg-creme-200 sm:h-32 sm:w-28"
        aria-label={(temOpcoes ? 'Escolher ' : 'Adicionar ') + produto.nome}
        tabIndex={-1}
      >
        <img src={produto.imagem} alt="" loading="lazy" className="h-full w-full object-cover" />
      </button>

      <div className="flex min-w-0 flex-1 flex-col">
        {produto.promocao && (
          <span className="mb-1 self-start rounded-full bg-mostarda-100 px-2.5 py-0.5 text-[13px] font-semibold text-bordo-700">
            {produto.promocao}
          </span>
        )}
        <h3 className="font-serif text-[1.15rem] leading-snug text-letreiro">{produto.nome}</h3>
        <p className="mt-1 line-clamp-2 text-[15px] leading-snug text-pedra-500">{produto.descricao}</p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-3">
          <span className="font-serif text-lg text-bordo-600">{formatarPreco(produto.preco)}</span>

          {temOpcoes ? (
            <div className="flex items-center gap-3">
              {noPedido > 0 && <span className="text-sm font-medium text-bordo-600">{noPedido} no pedido</span>}
              <button
                type="button"
                onClick={onEscolher}
                className="flex h-11 items-center gap-1.5 rounded-full bg-mostarda-400 px-4 font-semibold text-letreiro transition-colors hover:bg-mostarda-300 active:scale-95"
              >
                <Plus size={18} strokeWidth={2.5} /> Escolher
              </button>
            </div>
          ) : noPedido > 0 ? (
            <Contador quantidade={noPedido} nome={produto.nome} onMudar={onAlterar} />
          ) : (
            <button
              type="button"
              onClick={onAdicionar}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-mostarda-400 text-letreiro transition-colors hover:bg-mostarda-300 active:scale-95"
              aria-label={'Adicionar ' + produto.nome}
            >
              <Plus size={22} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
