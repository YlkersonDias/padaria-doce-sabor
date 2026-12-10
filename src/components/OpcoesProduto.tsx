import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { formatarPreco, type Produto } from '@/data/cardapio';
import Painel from '@/components/Painel';
import { Contador, Escolha } from '@/components/Escolha';

type Props = {
  produto: Produto | null;
  onFechar: () => void;
  onAdicionar: (produto: Produto, detalhes: string | undefined, quantidade: number) => void;
};

// Janela para escolher o pão do lanche, o preparo do suco ou o sabor da bebida antes de pôr no pedido.
export default function OpcoesProduto({ produto, onFechar, onAdicionar }: Props) {
  const [pao, setPao] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [acucar, setAcucar] = useState<'com' | 'sem'>('com');
  const [liquido, setLiquido] = useState<'água' | 'leite'>('água');
  const [gelo, setGelo] = useState<'com' | 'sem'>('com');
  const [opcao, setOpcao] = useState('');
  const [quantidade, setQuantidade] = useState(1);

  // Volta ao padrão sempre que abre outro produto.
  useEffect(() => {
    if (!produto) return;
    setPao(produto.tipo === 'lanche' ? produto.paoDisponiveis[0] : '');
    setOpcao(produto.tipo === 'sabor' ? produto.opcoes[0] : '');
    setObservacoes('');
    setAcucar('com');
    setLiquido('água');
    setGelo('com');
    setQuantidade(1);
  }, [produto]);

  if (!produto) return null;

  const confirmar = () => {
    let detalhes: string | undefined;
    if (produto.tipo === 'lanche') {
      detalhes = ['Pão ' + pao.toLowerCase(), observacoes.trim()].filter(Boolean).join(', ');
    } else if (produto.tipo === 'suco') {
      detalhes = [
        acucar === 'com' ? 'Com açúcar' : 'Sem açúcar',
        'com ' + liquido,
        gelo === 'com' ? 'com gelo' : 'sem gelo',
      ].join(', ');
    } else if (produto.tipo === 'sabor') {
      detalhes = opcao;
    }
    onAdicionar(produto, detalhes, quantidade);
    onFechar();
  };

  return (
    <Painel aberto onFechar={onFechar} titulo={produto.nome}>
      {(tituloId) => (
        <>
          <div className="relative h-44 shrink-0 bg-pedra-100 sm:h-52">
            <img src={produto.imagem} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={onFechar}
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-letreiro shadow"
              aria-label="Fechar"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto px-5 pb-6 pt-5">
            <div>
              <h2 id={tituloId} className="font-serif text-2xl text-letreiro">{produto.nome}</h2>
              <p className="mt-1 text-[15px] leading-snug text-pedra-500">{produto.descricao}</p>
            </div>

            {produto.tipo === 'lanche' && (
              <>
                <Escolha
                  rotulo="Qual pão?"
                  opcoes={produto.paoDisponiveis.map((p) => ({ valor: p, texto: p }))}
                  valor={pao}
                  onMudar={setPao}
                />
                <label className="block">
                  <span className="mb-2 block text-[15px] font-semibold text-letreiro">
                    Quer tirar ou trocar algo? <span className="font-normal text-pedra-400">(opcional)</span>
                  </span>
                  <input
                    type="text"
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    placeholder="Ex.: sem tomate"
                    className="h-12 w-full rounded-xl border-2 border-pedra-200 px-3 text-[15px] placeholder:text-pedra-300 focus:border-bordo-400"
                  />
                </label>
              </>
            )}

            {produto.tipo === 'sabor' && (
              <Escolha
                rotulo={produto.rotulo}
                opcoes={produto.opcoes.map((o) => ({ valor: o, texto: o }))}
                valor={opcao}
                onMudar={setOpcao}
              />
            )}

            {produto.tipo === 'suco' && (
              <>
                <Escolha
                  rotulo="Açúcar"
                  opcoes={[{ valor: 'com', texto: 'Com açúcar' }, { valor: 'sem', texto: 'Sem açúcar' }]}
                  valor={acucar}
                  onMudar={setAcucar}
                />
                <Escolha
                  rotulo="Bater com"
                  opcoes={[{ valor: 'água', texto: 'Água' }, { valor: 'leite', texto: 'Leite' }]}
                  valor={liquido}
                  onMudar={setLiquido}
                />
                <Escolha
                  rotulo="Gelo"
                  opcoes={[{ valor: 'com', texto: 'Com gelo' }, { valor: 'sem', texto: 'Sem gelo' }]}
                  valor={gelo}
                  onMudar={setGelo}
                />
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3 border-t border-pedra-100 px-5 py-4">
            <Contador quantidade={quantidade} nome={produto.nome} minimo={1} onMudar={(d) => setQuantidade((q) => Math.max(1, q + d))} />
            <button
              type="button"
              onClick={confirmar}
              className="flex h-12 flex-1 items-center justify-between gap-2 rounded-full bg-bordo-600 px-5 font-semibold text-white transition-colors hover:bg-bordo-500 active:scale-[0.98]"
            >
              <span>Adicionar</span>
              <span className="tabular-nums">{formatarPreco(produto.preco * quantidade)}</span>
            </button>
          </div>
        </>
      )}
    </Painel>
  );
}
