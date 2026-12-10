import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Bike, Clock, Flame, MapPin, MessageCircle, Plus, ShoppingBag } from 'lucide-react';
import { categorias, produtos, formatarPreco, type CategoriaId, type Produto } from '@/data/cardapio';
import { estaAberto, fechamentoHoje, formatarDuracao, horaCurta, proximaAbertura, situacaoFornada } from '@/data/horarios';
import ProdutoLinha from '@/components/ProdutoLinha';
import OpcoesProduto from '@/components/OpcoesProduto';
import Carrinho, { type ItemCarrinho } from '@/components/Carrinho';
import Checkout from '@/components/Checkout';
import Logo from '@/components/Logo';

const WHATSAPP_LINK = 'https://wa.me/5516993655029';
const foto = (id: number, largura = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${largura}`;

/** Os mais pedidos, mostrados na faixa de destaques. */
const DESTAQUES = ['pao-frances', 'coxinha', 'sonho', 'lanche-peru', 'suco-laranja', 'bolo-cenoura', 'pao-queijo'];

/** Hora atual, atualizada a cada virada de minuto. */
function useAgora() {
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    let intervalo: number | undefined;
    const atualizar = () => setAgora(new Date());
    // Espera a próxima virada de minuto e depois atualiza a cada 60 s.
    const espera = window.setTimeout(() => {
      atualizar();
      intervalo = window.setInterval(atualizar, 60_000);
    }, 60_000 - (Date.now() % 60_000));
    // Ao voltar para a aba, o relógio pode estar atrasado.
    const aoVoltar = () => document.visibilityState === 'visible' && atualizar();
    document.addEventListener('visibilitychange', aoVoltar);
    return () => {
      window.clearTimeout(espera);
      window.clearInterval(intervalo);
      document.removeEventListener('visibilitychange', aoVoltar);
    };
  }, []);
  return agora;
}

function Coracao({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 18" className={className} aria-hidden="true">
      <path fill="currentColor" d="M10 18C4 13 0 10 0 5.5 0 2.4 2.4 0 5.3 0 7.4 0 9 1.2 10 2.8 11 1.2 12.6 0 14.7 0 17.6 0 20 2.4 20 5.5 20 10 16 13 10 18Z" />
    </svg>
  );
}

/** Logo na parede bordô e o letreiro "PADARIA Doce♥Sabor", como na fachada. */
function Marca({ claro = false }: { claro?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-bordo-600 text-white">
        <Logo className="h-9 w-9" />
      </span>
      <span className={'flex flex-col leading-none ' + (claro ? 'text-white' : 'text-letreiro')}>
        <span className="text-[0.62rem] font-medium tracking-[0.42em]">PADARIA</span>
        <span className="mt-1 font-serif text-[1.45rem]">
          Doce<Coracao className={'mx-[0.05em] inline-block h-[0.3em] w-[0.33em] align-[0.12em] ' + (claro ? 'text-mostarda-400' : 'text-bordo-500')} />Sabor
        </span>
      </span>
    </span>
  );
}

/** Onda que separa as faixas escuras do creme. */
function Onda({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className={'block h-8 w-full sm:h-12 ' + className} aria-hidden="true">
      <path fill="currentColor" d="M0 60V28C160 4 320 0 480 18s320 40 480 26 320-46 480-30V60Z" />
    </svg>
  );
}

export default function App() {
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);
  const [escolhendo, setEscolhendo] = useState<Produto | null>(null);
  const [categoria, setCategoria] = useState<CategoriaId>(categorias[0].id);
  const [pagina, setPagina] = useState<'cardapio' | 'checkout'>(() =>
    window.location.hash === '#checkout' ? 'checkout' : 'cardapio'
  );

  // A página de checkout usa o endereço #checkout, então o botão voltar do navegador funciona.
  useEffect(() => {
    const aoNavegar = () => setPagina(window.location.hash === '#checkout' ? 'checkout' : 'cardapio');
    window.addEventListener('popstate', aoNavegar);
    return () => window.removeEventListener('popstate', aoNavegar);
  }, []);

  const irPara = (destino: 'cardapio' | 'checkout') => {
    setCarrinhoAberto(false);
    window.history.pushState(null, '', destino === 'checkout' ? '#checkout' : window.location.pathname);
    setPagina(destino);
    window.scrollTo({ top: 0 });
  };

  const agora = useAgora();
  const aberto = estaAberto(agora);
  const abertura = proximaAbertura(agora);
  const fornada = situacaoFornada(agora);

  const totalItens = carrinho.reduce((s, i) => s + i.quantidade, 0);
  const totalValor = carrinho.reduce((s, i) => s + i.preco * i.quantidade, 0);
  const noPedido = (id: string) => carrinho.filter((i) => i.produtoId === id).reduce((s, i) => s + i.quantidade, 0);

  const adicionar = (p: Produto, detalhes?: string, quantidade = 1) => {
    const key = p.id + (detalhes ? '|' + detalhes : '');
    setCarrinho((atual) => {
      if (atual.some((i) => i.key === key)) {
        return atual.map((i) => (i.key === key ? { ...i, quantidade: i.quantidade + quantidade } : i));
      }
      return [...atual, { key, produtoId: p.id, nome: p.nome, preco: p.preco, quantidade, detalhes }];
    });
  };

  // Produto simples entra direto; lanche, suco e bebida abrem a janela de opções.
  const pedir = (p: Produto) => (p.tipo === 'simples' ? adicionar(p) : setEscolhendo(p));

  const alterarQtd = (key: string, delta: number) =>
    setCarrinho((atual) =>
      atual.map((i) => (i.key === key ? { ...i, quantidade: i.quantidade + delta } : i)).filter((i) => i.quantidade > 0)
    );

  const remover = (key: string) => setCarrinho((atual) => atual.filter((i) => i.key !== key));

  // Mantém a aba escolhida visível quando o menu de categorias rola de lado.
  const abas = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const aba = abas.current?.querySelector<HTMLElement>(`[data-cat="${categoria}"]`);
    if (aba && abas.current) abas.current.scrollTo({ left: aba.offsetLeft - 20, behavior: 'smooth' });
  }, [categoria]);

  const faixa = useRef<HTMLUListElement>(null);
  const rolarFaixa = (direcao: number) =>
    faixa.current?.scrollBy({ left: direcao * faixa.current.clientWidth * 0.8, behavior: 'smooth' });

  if (pagina === 'checkout') {
    return (
      <Checkout
        itens={carrinho}
        onVoltar={() => irPara('cardapio')}
        onConcluir={() => {
          setCarrinho([]);
          irPara('cardapio');
        }}
      />
    );
  }

  const destaques = DESTAQUES.map((id) => produtos.find((p) => p.id === id)).filter((p): p is Produto => !!p);
  const catAtual = categorias.find((c) => c.id === categoria)!;
  const daCategoria = produtos.filter((p) => p.categoria === categoria);
  const [principal, ...demais] = daCategoria;

  const textoFornada =
    fornada.tipo === 'saindo'
      ? `A fornada das ${horaCurta(fornada.hora)} está saindo agora.`
      : fornada.quando === 'amanhã'
        ? `Próxima fornada amanhã às ${horaCurta(fornada.hora)}.`
        : `Próxima fornada às ${horaCurta(fornada.hora)}, daqui a ${formatarDuracao(fornada.faltam)}.`;

  return (
    <div className="min-h-screen overflow-x-clip">
      {/* Barra do topo */}
      <header className="sticky top-0 z-30 border-b border-creme-200/70 bg-creme-100/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3">
          <a href="#inicio" aria-label="Padaria Doce Sabor, voltar ao início">
            <Marca />
          </a>
          <nav className="ml-auto hidden items-center gap-7 text-[15px] font-medium md:flex" aria-label="Seções">
            <a href="#destaques" className="hover:text-bordo-600">Mais pedidos</a>
            <a href="#cardapio" className="hover:text-bordo-600">Cardápio</a>
            <a href="#historia" className="hover:text-bordo-600">A padaria</a>
            <a href="#horarios" className="hover:text-bordo-600">Horários</a>
          </nav>
          <button
            type="button"
            onClick={() => setCarrinhoAberto(true)}
            className="relative ml-auto flex h-11 w-11 items-center justify-center rounded-full text-letreiro hover:bg-creme-200 md:ml-0"
            aria-label={totalItens > 0 ? `Ver pedido, ${totalItens} ${totalItens === 1 ? 'item' : 'itens'}` : 'Ver pedido'}
          >
            <ShoppingBag size={22} />
            {totalItens > 0 && (
              <span
                key={totalItens}
                className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-bordo-600 px-1 text-xs font-bold text-white animate-pulso"
              >
                {totalItens}
              </span>
            )}
          </button>
          <a
            href="#cardapio"
            className="hidden h-11 items-center rounded-full bg-bordo-700 px-5 font-semibold text-white hover:bg-bordo-600 sm:flex"
          >
            Fazer pedido
          </a>
        </div>
      </header>

      <main id="inicio">
        {/* Abertura: o pão saindo do forno */}
        <section className="relative">
          <div className="absolute inset-y-0 right-0 hidden w-[46%] rounded-bl-[10rem] bg-creme-200 md:block" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-8 md:grid-cols-[1.1fr_1fr] md:pb-20 md:pt-14">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-creme-50 px-3.5 py-1.5 text-[15px] shadow-[0_1px_0_rgba(74,42,31,0.08)]">
                <span className={'h-2.5 w-2.5 rounded-full ' + (aberto ? 'bg-[#2E9E5B]' : 'bg-bordo-300')} aria-hidden="true" />
                {aberto ? (
                  <span><strong className="font-semibold">Aberto agora</strong> até {horaCurta(fechamentoHoje(agora))}</span>
                ) : (
                  <span><strong className="font-semibold">Fechado agora</strong>, abre {abertura.quando} às {horaCurta(abertura.hora)}</span>
                )}
              </p>
              <h1 className="mt-5 font-serif text-[3.1rem] leading-[0.98] tracking-tight text-letreiro sm:text-[4.2rem] lg:text-[5rem]">
                Pão quente o dia inteiro
              </h1>
              <p className="mt-5 max-w-md text-[17px] leading-relaxed text-pedra-500">
                Pães, lanches, salgados e doces feitos aqui na padaria. Monte seu pedido, receba em casa ou busque no balcão.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#cardapio" className="flex h-12 items-center rounded-full bg-bordo-700 px-6 font-semibold text-white hover:bg-bordo-600">
                  Ver o cardápio
                </a>
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-12 items-center gap-2 rounded-full border-2 border-letreiro/20 px-5 font-semibold hover:border-letreiro/50"
                >
                  <MessageCircle size={19} /> Falar no WhatsApp
                </a>
              </div>
            </div>

            {/* A boca do forno: foto em arco */}
            <div className="relative mx-auto w-full max-w-[18rem] sm:max-w-[26rem]">
              <div className="absolute -right-3 -top-3 h-full w-full rounded-b-[2rem] rounded-t-full bg-mostarda-400" aria-hidden="true" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-b-[2rem] rounded-t-full bg-creme-200">
                <img src={foto(7543099, 1000)} alt="Pães franceses dourados empilhados" className="h-full w-full object-cover" />
              </div>
              <p className="absolute -bottom-5 -left-2 flex max-w-[17rem] items-start gap-2.5 rounded-2xl bg-bordo-700 px-4 py-3 text-[15px] leading-snug text-white shadow-[0_12px_30px_-10px_rgba(69,24,20,0.6)] sm:-left-8">
                <Flame size={19} className="mt-0.5 shrink-0 text-mostarda-400" aria-hidden="true" />
                {textoFornada}
              </p>
            </div>
          </div>
        </section>

        {/* Mais pedidos */}
        <section id="destaques" className="scroll-mt-20 py-10 sm:py-14" aria-labelledby="titulo-destaques">
          <div className="mx-auto flex max-w-6xl items-end justify-between gap-4 px-5">
            <div>
              <h2 id="titulo-destaques" className="font-serif text-[2.1rem] leading-tight sm:text-[2.6rem]">Mais pedidos</h2>
              <p className="mt-1 text-pedra-500">O que mais sai do balcão. Toque no + para pôr no pedido.</p>
            </div>
            <div className="hidden gap-2 sm:flex">
              <button type="button" onClick={() => rolarFaixa(-1)} className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-letreiro/20 hover:border-letreiro/50" aria-label="Ver anteriores">
                <ArrowLeft size={19} />
              </button>
              <button type="button" onClick={() => rolarFaixa(1)} className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-letreiro/20 hover:border-letreiro/50" aria-label="Ver próximos">
                <ArrowRight size={19} />
              </button>
            </div>
          </div>
          <ul ref={faixa} className="sem-barra mx-auto mt-6 flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2">
            {destaques.map((p) => {
              const qtd = noPedido(p.id);
              return (
                <li key={p.id} className="w-[11.5rem] shrink-0 snap-start sm:w-[13rem]">
                  <div className="flex h-full flex-col rounded-b-3xl rounded-t-full bg-creme-50 p-2 pb-4">
                    <div className="aspect-square overflow-hidden rounded-b-2xl rounded-t-full bg-creme-200">
                      <img src={p.imagem} alt="" loading="lazy" className="h-full w-full object-cover" />
                    </div>
                    <div className="flex flex-1 items-end justify-between gap-2 px-2 pt-3">
                      <div className="min-w-0">
                        <h3 className="font-serif text-[1.05rem] leading-snug">{p.nome}</h3>
                        <p className="mt-0.5 font-semibold text-bordo-600">{formatarPreco(p.preco)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => pedir(p)}
                        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mostarda-400 text-letreiro hover:bg-mostarda-300 active:scale-95"
                        aria-label={(p.tipo === 'simples' ? 'Adicionar ' : 'Escolher ') + p.nome + (qtd ? `, ${qtd} no pedido` : '')}
                      >
                        <Plus size={20} strokeWidth={2.5} />
                        {qtd > 0 && (
                          <span key={qtd} className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-bordo-600 px-1 text-xs font-bold text-white animate-pulso">
                            {qtd}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Cardápio com abas */}
        <section id="cardapio" className="scroll-mt-16 pb-6 pt-4" aria-labelledby="titulo-cardapio">
          <div className="mx-auto max-w-6xl px-5">
            <h2 id="titulo-cardapio" className="font-serif text-[2.1rem] leading-tight sm:text-[2.6rem]">Cardápio</h2>
            <p className="mt-1 text-pedra-500">Escolha uma categoria.</p>
          </div>

          <div className="sticky top-[73px] z-20 mt-4 bg-creme-100/95 backdrop-blur">
            <div ref={abas} role="tablist" aria-label="Categorias do cardápio" className="sem-barra mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-3">
              {categorias.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  id={'aba-' + c.id}
                  aria-selected={categoria === c.id}
                  aria-controls="painel-cardapio"
                  data-cat={c.id}
                  onClick={() => setCategoria(c.id)}
                  className={
                    'h-11 shrink-0 rounded-full border-2 px-5 text-[15px] font-medium transition-colors ' +
                    (categoria === c.id
                      ? 'border-bordo-700 bg-bordo-700 text-white'
                      : 'border-creme-300 bg-creme-50 text-letreiro hover:border-bordo-300')
                  }
                >
                  {c.nome}
                </button>
              ))}
            </div>
          </div>

          <div className="mx-auto max-w-6xl px-5">
            <div
              id="painel-cardapio"
              role="tabpanel"
              aria-labelledby={'aba-' + categoria}
              key={categoria}
              className="mt-3 grid animate-aparecer gap-6 rounded-[2rem] bg-creme-50 p-4 sm:p-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10"
            >
              {principal && (
                <article className="flex flex-col gap-5 rounded-[1.6rem] bg-creme-200/60 p-4 sm:flex-row lg:flex-col sm:p-6">
                  <div className="aspect-[4/3] shrink-0 overflow-hidden rounded-b-2xl rounded-t-[9rem] bg-creme-200 sm:w-1/2 lg:w-full">
                    <img src={principal.imagem} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="flex flex-col">
                    <p className="text-[15px] text-pedra-500">{catAtual.descricao}</p>
                    <h3 className="mt-3 font-serif text-[1.9rem] leading-tight">{principal.nome}</h3>
                    <p className="mt-2 leading-relaxed text-pedra-500">{principal.descricao}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-4">
                      <span className="font-serif text-2xl text-bordo-600">{formatarPreco(principal.preco)}</span>
                      <button
                        type="button"
                        onClick={() => pedir(principal)}
                        className="flex h-12 items-center gap-2 rounded-full bg-bordo-700 px-5 font-semibold text-white hover:bg-bordo-600 active:scale-[0.98]"
                      >
                        <Plus size={19} strokeWidth={2.5} />
                        {principal.tipo === 'simples' ? 'Adicionar ao pedido' : 'Escolher e adicionar'}
                      </button>
                    </div>
                    {noPedido(principal.id) > 0 && (
                      <p className="mt-2 text-sm font-medium text-bordo-600">{noPedido(principal.id)} no pedido</p>
                    )}
                  </div>
                </article>
              )}
              <ul className="grid content-start">
                {demais.map((p) => (
                  <ProdutoLinha
                    key={p.id}
                    produto={p}
                    noPedido={noPedido(p.id)}
                    onAdicionar={() => adicionar(p)}
                    onAlterar={(d) => alterarQtd(p.id, d)}
                    onEscolher={() => setEscolhendo(p)}
                  />
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* A padaria */}
        <section id="historia" className="scroll-mt-20 py-14 sm:py-20" aria-labelledby="titulo-historia">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 md:grid-cols-2 md:gap-12">
            <div className="aspect-[5/4] overflow-hidden rounded-b-[2rem] rounded-tl-[2rem] rounded-tr-[11rem] bg-creme-200">
              <img src={foto(15009979, 1100)} alt="Prateleiras com pães na vitrine da padaria" loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div>
              <h2 id="titulo-historia" className="font-serif text-[2.1rem] leading-tight sm:text-[2.6rem]">A padaria do bairro</h2>
              <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-pedra-500">
                A Doce Sabor fica na Rua Inacio Franco, 2044. O pão francês, os salgados e os bolos saem do nosso forno, e quem passa de manhã leva tudo quentinho.
              </p>
              <dl className="mt-8 grid gap-5 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
                <div className="flex gap-3 lg:flex-col">
                  <dt className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-creme-200 text-bordo-600"><Flame size={22} /><span className="sr-only">Fornadas</span></dt>
                  <dd><strong className="block font-semibold">4 fornadas por dia</strong><span className="text-pedra-500">5h30, 10h, 13h e 16h30</span></dd>
                </div>
                <div className="flex gap-3 lg:flex-col">
                  <dt className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-creme-200 text-bordo-600"><Clock size={22} /><span className="sr-only">Horário</span></dt>
                  <dd><strong className="block font-semibold">Aberta todo dia</strong><span className="text-pedra-500">A partir das 5h da manhã</span></dd>
                </div>
                <div className="flex gap-3 lg:flex-col">
                  <dt className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-creme-200 text-bordo-600"><Bike size={22} /><span className="sr-only">Pedidos</span></dt>
                  <dd><strong className="block font-semibold">Entrega ou retirada</strong><span className="text-pedra-500">Pix, cartão ou dinheiro</span></dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Horários */}
        <section id="horarios" className="scroll-mt-20 px-5" aria-labelledby="titulo-horarios">
          <div className="mx-auto grid max-w-6xl items-center gap-8 rounded-[2.5rem] rounded-tr-[7rem] bg-bordo-700 px-6 py-10 text-white sm:px-12 md:grid-cols-[1fr_auto_auto] md:gap-12">
            <div>
              <h2 id="titulo-horarios" className="font-serif text-[2rem] leading-tight">Passe aqui ou peça daí</h2>
              <p className="mt-2 flex items-center gap-2 text-bordo-100"><MapPin size={17} /> Rua Inacio Franco, 2044</p>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[15px]">
              <dt className="text-bordo-100">Segunda a sábado</dt>
              <dd className="font-semibold">5h às 20h</dd>
              <dt className="text-bordo-100">Domingo</dt>
              <dd className="font-semibold">5h às 13h</dd>
            </dl>
            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noreferrer"
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-mostarda-400 px-6 font-semibold text-letreiro hover:bg-mostarda-300"
            >
              <MessageCircle size={19} /> (16) 99365-5029
            </a>
          </div>
        </section>
      </main>

      <footer className={'mt-16 text-bordo-800 ' + (totalItens > 0 ? 'pb-24' : '')}>
        <Onda />
        <div className="bg-bordo-800 text-bordo-100">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-10 pt-6 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto]">
            <div>
              <Marca claro />
              <p className="mt-4 max-w-xs">Pão quente, salgado feito aqui e doce para o café da tarde.</p>
            </div>
            <nav aria-label="Rodapé">
              <h2 className="font-semibold text-white">Navegue</h2>
              <ul className="mt-3 space-y-2">
                <li><a href="#destaques" className="hover:text-white">Mais pedidos</a></li>
                <li><a href="#cardapio" className="hover:text-white">Cardápio</a></li>
                <li><a href="#historia" className="hover:text-white">A padaria</a></li>
                <li><a href="#horarios" className="hover:text-white">Horários</a></li>
              </ul>
            </nav>
            <div>
              <h2 className="font-semibold text-white">Contato</h2>
              <ul className="mt-3 space-y-2">
                <li className="flex items-start gap-2"><MapPin size={17} className="mt-1 shrink-0" /> Rua Inacio Franco, 2044</li>
                <li>
                  <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white">
                    <MessageCircle size={17} /> (16) 99365-5029
                  </a>
                </li>
                <li className="flex items-start gap-2"><Clock size={17} className="mt-1 shrink-0" /> Seg. a sáb. 5h às 20h, dom. 5h às 13h</li>
              </ul>
            </div>
            <a
              href="#inicio"
              className="flex h-11 w-11 items-center justify-center self-start rounded-full border-2 border-bordo-400 text-white hover:border-white"
              aria-label="Voltar ao topo"
            >
              <ArrowUp size={19} />
            </a>
          </div>
        </div>
      </footer>

      {totalItens > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-4 animate-subir">
          <button
            type="button"
            onClick={() => setCarrinhoAberto(true)}
            className="mx-auto flex w-full max-w-xl items-center gap-4 rounded-full bg-bordo-700 py-2.5 pl-3 pr-2.5 text-white shadow-[0_10px_30px_-8px_rgba(98,35,31,0.6)] transition-colors hover:bg-bordo-600"
          >
            <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-bordo-800">
              <ShoppingBag size={21} />
              <span
                key={totalItens}
                className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-mostarda-400 px-1 text-xs font-bold text-letreiro animate-pulso"
              >
                {totalItens}
              </span>
            </span>
            <span className="flex-1 text-left font-serif text-lg tabular-nums">{formatarPreco(totalValor)}</span>
            <span className="rounded-full bg-mostarda-400 px-5 py-2.5 font-semibold text-letreiro">Ver pedido</span>
          </button>
        </div>
      )}

      <OpcoesProduto produto={escolhendo} onFechar={() => setEscolhendo(null)} onAdicionar={adicionar} />
      <Carrinho
        aberto={carrinhoAberto}
        itens={carrinho}
        onFechar={() => setCarrinhoAberto(false)}
        onAlterarQtd={alterarQtd}
        onRemover={remover}
        onFinalizar={() => irPara('checkout')}
      />
    </div>
  );
}
