import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { formatarPreco } from '@/data/cardapio';
import Painel from '@/components/Painel';
import { Contador } from '@/components/Escolha';

export type ItemCarrinho = {
  key: string;
  produtoId: string;
  nome: string;
  preco: number;
  quantidade: number;
  detalhes?: string;
};

type Props = {
  aberto: boolean;
  itens: ItemCarrinho[];
  onFechar: () => void;
  onAlterarQtd: (key: string, delta: number) => void;
  onRemover: (key: string) => void;
  onFinalizar: () => void;
};

// Gaveta com os itens do pedido. Os dados de entrega e pagamento ficam na página de checkout.
export default function Carrinho({ aberto, itens, onFechar, onAlterarQtd, onRemover, onFinalizar }: Props) {
  const total = itens.reduce((s, i) => s + i.preco * i.quantidade, 0);
  const qtdItens = itens.reduce((s, i) => s + i.quantidade, 0);

  return (
    <Painel aberto={aberto} onFechar={onFechar} titulo="Seu pedido" tipo="lateral">
      {(tituloId) => (
        <>
          <div className="flex shrink-0 items-center justify-between border-b border-pedra-100 px-5 py-4">
            <h2 id={tituloId} className="font-serif text-2xl text-letreiro">Seu pedido</h2>
            <button
              type="button"
              onClick={onFechar}
              className="flex h-10 w-10 items-center justify-center rounded-full text-letreiro hover:bg-pedra-100"
              aria-label="Fechar pedido"
            >
              <X size={22} />
            </button>
          </div>

          {itens.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
              <ShoppingBag size={44} className="text-pedra-300" />
              <p className="mt-4 font-serif text-xl text-letreiro">Seu pedido está vazio</p>
              <p className="mt-1 text-pedra-500">Escolha algo no cardápio e ele aparece aqui.</p>
              <button
                type="button"
                onClick={onFechar}
                className="mt-6 h-11 rounded-full bg-mostarda-400 px-6 font-semibold text-letreiro hover:bg-mostarda-300"
              >
                Ver o cardápio
              </button>
            </div>
          ) : (
            <>
              <ul className="flex-1 overflow-y-auto px-5">
                {itens.map((i) => (
                  <li key={i.key} className="border-b border-pedra-100 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-letreiro">{i.nome}</p>
                        {i.detalhes && <p className="mt-0.5 text-sm text-pedra-500">{i.detalhes}</p>}
                      </div>
                      <span className="shrink-0 font-serif text-bordo-600 tabular-nums">
                        {formatarPreco(i.preco * i.quantidade)}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <Contador quantidade={i.quantidade} nome={i.nome} tamanho="p" onMudar={(d) => onAlterarQtd(i.key, d)} />
                      <button
                        type="button"
                        onClick={() => onRemover(i.key)}
                        className="flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-pedra-500 hover:bg-pedra-100 hover:text-bordo-600"
                      >
                        <Trash2 size={15} /> Remover
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="shrink-0 space-y-3 border-t border-pedra-100 bg-white px-5 py-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-pedra-500">
                    Total de {qtdItens} {qtdItens === 1 ? 'item' : 'itens'}
                  </span>
                  <span className="font-serif text-2xl text-letreiro tabular-nums">{formatarPreco(total)}</span>
                </div>
                <button
                  type="button"
                  onClick={onFinalizar}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-bordo-600 py-3.5 font-semibold text-white transition-colors hover:bg-bordo-500 active:scale-[0.98]"
                >
                  Finalizar pedido <ArrowRight size={19} />
                </button>
              </div>
            </>
          )}
        </>
      )}
    </Painel>
  );
}
