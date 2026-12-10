import { useState } from 'react';
import { Plus, Flame, Milk, Leaf, Droplets, Snowflake } from 'lucide-react';
import { formatarPreco, type Produto } from '@/data/cardapio';

type Props = {
  produto: Produto;
  onAdicionar: (p: Produto, opcoes: { pao?: string; observacoes?: string; preparo?: string }) => void;
};

export default function ProdutoCard({ produto, onAdicionar }: Props) {
  const [expandido, setExpandido] = useState(false);
  const [pao, setPao] = useState(produto.tipo === 'lanche' ? produto.paoDisponiveis[0] : '');
  const [observacoes, setObservacoes] = useState('');
  const [comAcucar, setComAcucar] = useState(true);
  const [liquido, setLiquido] = useState('água');
  const [comGelo, setComGelo] = useState(true);

  const preparar = () => {
    if (produto.tipo === 'lanche') {
      onAdicionar(produto, { pao, observacoes: observacoes.trim() || undefined });
    } else if (produto.tipo === 'suco') {
      const partes = [comAcucar ? 'com açúcar' : 'sem açúcar', liquido, comGelo ? 'com gelo' : 'sem gelo'];
      onAdicionar(produto, { preparo: partes.join(', ') });
    } else {
      onAdicionar(produto, {});
    }
    setExpandido(false);
    setObservacoes('');
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-cafe-100/60 flex flex-col">
      <div className="relative h-40 sm:h-44 overflow-hidden">
        <img
          src={produto.imagem}
          alt={produto.nome}
          loading="lazy"
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
        />
        {produto.promocao && (
          <span className="absolute top-3 left-3 bg-marinho-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md flex items-center gap-1">
            <Flame size={12} /> {produto.promocao}
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-display font-bold text-cafe-600 text-lg leading-tight">{produto.nome}</h3>
        <p className="text-sm text-cafe-400 mt-1 flex-1 leading-relaxed">{produto.descricao}</p>

        {(produto.tipo === 'lanche' || produto.tipo === 'suco') && !expandido && (
          <button
            onClick={() => setExpandido(true)}
            className="text-sm font-bold text-mostarda-600 mt-2 text-left hover:text-mostarda-700 transition-colors"
          >
            {produto.tipo === 'lanche' ? 'Escolher pão e observações' : 'Escolher como preparar'}
          </button>
        )}

        {expandido && produto.tipo === 'lanche' && (
          <div className="mt-3 space-y-2 animate-fade-in">
            <div>
              <label className="text-xs font-bold text-cafe-500 uppercase tracking-wide">Tipo de pão</label>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {produto.paoDisponiveis.map((op) => (
                  <button
                    key={op}
                    onClick={() => setPao(op)}
                    className={'px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ' + (pao === op ? 'bg-cafe-600 text-white border-cafe-600' : 'bg-creme text-cafe-500 border-cafe-200 hover:border-mostarda-400')}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Ex.: sem cebola, sem tomate..."
              className="w-full text-sm border border-cafe-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-mostarda-400 focus:border-transparent placeholder:text-cafe-300"
            />
          </div>
        )}

        {expandido && produto.tipo === 'suco' && (
          <div className="mt-3 space-y-2 animate-fade-in">
            <div className="flex flex-wrap gap-1.5">
              <button onClick={() => setComAcucar(true)} className={'flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ' + (comAcucar ? 'bg-cafe-600 text-white border-cafe-600' : 'bg-creme text-cafe-500 border-cafe-200')}>
                <Milk size={12} /> Com açúcar
              </button>
              <button onClick={() => setComAcucar(false)} className={'flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ' + (!comAcucar ? 'bg-cafe-600 text-white border-cafe-600' : 'bg-creme text-cafe-500 border-cafe-200')}>
                <Leaf size={12} /> Sem açúcar
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['água', 'leite'].map((op) => (
                <button key={op} onClick={() => setLiquido(op)} className={'px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ' + (liquido === op ? 'bg-mostarda-400 text-cafe-800 border-mostarda-400' : 'bg-creme text-cafe-500 border-cafe-200')}>
                  {op === 'água' ? 'Com água' : 'Com leite'}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              <button onClick={() => setComGelo(true)} className={'flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ' + (comGelo ? 'bg-cafe-600 text-white border-cafe-600' : 'bg-creme text-cafe-500 border-cafe-200')}>
                <Droplets size={12} /> Com gelo
              </button>
              <button onClick={() => setComGelo(false)} className={'flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ' + (!comGelo ? 'bg-cafe-600 text-white border-cafe-600' : 'bg-creme text-cafe-500 border-cafe-200')}>
                <Snowflake size={12} /> Sem gelo
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-4 gap-2">
          <span className="font-display font-extrabold text-cafe-600 text-xl">{formatarPreco(produto.preco)}</span>
          <button
            onClick={preparar}
            className="bg-mostarda-400 hover:bg-mostarda-500 active:scale-95 text-cafe-800 font-bold rounded-full w-10 h-10 flex items-center justify-center shadow-md shadow-mostarda-400/40 transition-all duration-150"
            aria-label={'Adicionar ' + produto.nome + ' ao carrinho'}
          >
            <Plus size={20} strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>
  );
}
