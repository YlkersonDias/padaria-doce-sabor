import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, Check, CheckCircle2, Copy, Loader2, Lock, MessageCircle, QrCode, ShoppingBag } from 'lucide-react';
import { formatarPreco } from '@/data/cardapio';
import { consultarPix, gerarPix, modoDemonstracao, simularPagamento, type PixGerado, type StatusPix } from '@/lib/pagamento';
import { Escolha } from '@/components/Escolha';
import Logo from '@/components/Logo';
import type { ItemCarrinho } from '@/components/Carrinho';

const WHATSAPP_NUMERO = '5516993655029';
const ENDERECO_LOJA = 'Rua Inacio Franco, 2044';
const CHAVE_SALVA = 'padaria:pix-em-andamento';

type Pagamento = 'Pix' | 'Cartão na entrega' | 'Dinheiro';
type Recebimento = 'entrega' | 'retirada';
type Etapa = 'dados' | 'pix' | 'pago' | 'enviado';

type Dados = { recebimento: Recebimento; endereco: string; nome: string };
/** Pix gerado e ainda não enviado no WhatsApp. Fica salvo para não se perder se a página recarregar. */
type PixSalvo = { pix: PixGerado; dados: Dados; itens: ItemCarrinho[]; pago: boolean };

type Props = {
  itens: ItemCarrinho[];
  onVoltar: () => void;
  onConcluir: () => void;
};

const campo =
  'w-full rounded-xl border-2 border-pedra-200 bg-white px-3 text-[15px] placeholder:text-pedra-300 focus:border-bordo-400 disabled:bg-pedra-50 disabled:text-pedra-500';

function lerSalvo(): PixSalvo | null {
  try {
    const bruto = sessionStorage.getItem(CHAVE_SALVA);
    return bruto ? (JSON.parse(bruto) as PixSalvo) : null;
  } catch {
    return null;
  }
}

function Secao({ numero, titulo, children }: { numero: number; titulo: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-pedra-100 bg-white p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-3 font-serif text-xl text-letreiro">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mostarda-400 font-sans text-[15px] font-semibold">
          {numero}
        </span>
        {titulo}
      </h2>
      {children}
    </section>
  );
}

export default function Checkout({ itens: itensCarrinho, onVoltar, onConcluir }: Props) {
  const salvo = useState(lerSalvo)[0];

  const [recebimento, setRecebimento] = useState<Recebimento>(salvo?.dados.recebimento ?? 'entrega');
  const [endereco, setEndereco] = useState(salvo?.dados.endereco ?? '');
  const [nome, setNome] = useState(salvo?.dados.nome ?? '');
  const [pagamento, setPagamento] = useState<Pagamento>('Pix');
  const [troco, setTroco] = useState('');
  const [erro, setErro] = useState('');

  const [etapa, setEtapa] = useState<Etapa>(salvo ? (salvo.pago ? 'pago' : 'pix') : 'dados');
  const [pix, setPix] = useState<PixGerado | null>(salvo?.pix ?? null);
  const [statusPix, setStatusPix] = useState<StatusPix>(salvo?.pago ? 'pago' : 'aguardando');
  const [gerando, setGerando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [agora, setAgora] = useState(() => Date.now());

  // Depois de gerar o Pix, o pedido fica travado com os itens que foram cobrados.
  const itens = itensCarrinho;
  const [itensTravados, setItensTravados] = useState<ItemCarrinho[] | null>(salvo?.itens ?? null);
  const itensPedido = itensTravados ?? itens;

  const total = itensPedido.reduce((s, i) => s + i.preco * i.quantidade, 0);
  const qtd = itensPedido.reduce((s, i) => s + i.quantidade, 0);
  const travado = etapa !== 'dados';

  // Enquanto espera o Pix: relógio de 1 s e consulta ao pagamento a cada 4 s.
  useEffect(() => {
    if (etapa !== 'pix' || !pix) return;
    const relogio = window.setInterval(() => setAgora(Date.now()), 1000);
    let ativo = true;
    const consultar = async () => {
      try {
        const r = await consultarPix(pix.id);
        if (!ativo) return;
        setStatusPix(r.status);
        if (r.status === 'pago') {
          setEtapa('pago');
          const s = lerSalvo();
          if (s) sessionStorage.setItem(CHAVE_SALVA, JSON.stringify({ ...s, pago: true }));
        }
      } catch {
        // falha de rede: tenta de novo na próxima volta
      }
    };
    consultar();
    const consulta = window.setInterval(consultar, 4000);
    return () => {
      ativo = false;
      window.clearInterval(relogio);
      window.clearInterval(consulta);
    };
  }, [etapa, pix]);

  const segundosRestantes = pix ? Math.max(0, Math.floor((new Date(pix.expiraEm).getTime() - agora) / 1000)) : 0;
  const expirou = etapa === 'pix' && (statusPix === 'expirado' || statusPix === 'cancelado' || (pix !== null && segundosRestantes === 0));

  const validar = () => {
    if (recebimento === 'entrega' && !endereco.trim()) return 'Escreva o endereço de entrega ou escolha retirar na padaria.';
    if (!nome.trim()) return 'Escreva seu nome para a padaria saber de quem é o pedido.';
    if (pagamento === 'Dinheiro' && troco) {
      const v = Number(troco.replace(',', '.'));
      if (!(v >= total)) return 'O troco precisa ser para um valor igual ou maior que ' + formatarPreco(total) + '.';
    }
    return '';
  };

  const pedirPix = async () => {
    const problema = validar();
    if (problema) return setErro(problema);
    setErro('');
    setGerando(true);
    const dados: Dados = { recebimento, endereco: endereco.trim(), nome: nome.trim() };
    try {
      const novo = await gerarPix(
        {
          cliente: dados.nome,
          entrega: recebimento === 'entrega' ? dados.endereco : 'Retirada na padaria',
          itens: itens.map((i) => ({ produtoId: i.produtoId, nome: i.nome, quantidade: i.quantidade, detalhes: i.detalhes })),
        },
        total
      );
      const paraSalvar: PixSalvo = { pix: novo, dados, itens, pago: false };
      sessionStorage.setItem(CHAVE_SALVA, JSON.stringify(paraSalvar));
      setItensTravados(itens);
      setPix(novo);
      setStatusPix('aguardando');
      setAgora(Date.now());
      setEtapa('pix');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível gerar o Pix agora.');
    } finally {
      setGerando(false);
    }
  };

  const desistirDoPix = () => {
    sessionStorage.removeItem(CHAVE_SALVA);
    setPix(null);
    setItensTravados(null);
    setStatusPix('aguardando');
    setEtapa('dados');
  };

  const copiar = async () => {
    if (!pix) return;
    try {
      await navigator.clipboard.writeText(pix.copiaECola);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      setErro('Não deu para copiar. Toque e segure no código para copiar à mão.');
    }
  };

  const mensagem = () => {
    const linhas = itensPedido.map(
      (i) => `${i.quantidade}x ${i.nome}${i.detalhes ? ` (${i.detalhes})` : ''}: ${formatarPreco(i.preco * i.quantidade)}`
    );
    const formaPagamento =
      etapa === 'pago' && pix
        ? modoDemonstracao
          ? 'Pix pago (demonstração, sem cobrança real)'
          : 'Pix pago, confirmado pelo Mercado Pago'
        : pagamento === 'Dinheiro' && troco
          ? `Dinheiro (troco para ${formatarPreco(Number(troco.replace(',', '.')))})`
          : pagamento === 'Cartão na entrega' && recebimento === 'retirada'
            ? 'Cartão no balcão'
            : pagamento;
    return [
      '*Novo pedido - Padaria Doce Sabor*',
      ...(pix && etapa === 'pago' ? [`*Pedido:* ${pix.codigo}`] : []),
      '',
      '*Itens:*',
      ...linhas,
      '',
      `*Total:* ${formatarPreco(total)}`,
      '',
      `*Cliente:* ${nome.trim()}`,
      recebimento === 'entrega' ? `*Entrega:* ${endereco.trim()}` : '*Retirada na padaria*',
      `*Pagamento:* ${formaPagamento}`,
    ].join('\n');
  };

  const linkWhatsApp = () => `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem())}`;

  const enviarWhatsApp = () => {
    if (etapa === 'dados') {
      const problema = validar();
      if (problema) return setErro(problema);
    }
    setErro('');
    window.open(linkWhatsApp(), '_blank');
    sessionStorage.removeItem(CHAVE_SALVA);
    setEtapa('enviado');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const voltar = () => {
    if (etapa === 'enviado') onConcluir();
    else onVoltar();
  };

  // ---------- telas ----------

  if (itensPedido.length === 0 && etapa === 'dados') {
    return (
      <Moldura onVoltar={voltar}>
        <div className="mx-auto max-w-md py-20 text-center">
          <ShoppingBag size={44} className="mx-auto text-pedra-300" />
          <p className="mt-4 font-serif text-2xl text-letreiro">Seu pedido está vazio</p>
          <p className="mt-1 text-pedra-500">Escolha algo no cardápio para finalizar o pedido.</p>
          <button type="button" onClick={onVoltar} className="mt-6 h-12 rounded-full bg-mostarda-400 px-6 font-semibold text-letreiro hover:bg-mostarda-300">
            Ver o cardápio
          </button>
        </div>
      </Moldura>
    );
  }

  if (etapa === 'enviado') {
    return (
      <Moldura onVoltar={voltar}>
        <div className="mx-auto max-w-md py-16 text-center">
          <CheckCircle2 size={52} className="mx-auto text-[#1F8A4C]" />
          <h2 className="mt-4 font-serif text-3xl text-letreiro">Pedido pronto para enviar</h2>
          <p className="mt-2 text-pedra-500">
            O WhatsApp abriu com a mensagem do pedido. Toque em enviar por lá para a padaria receber.
          </p>
          <a
            href={linkWhatsApp()}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-full border-2 border-[#1F8A4C] px-5 font-semibold text-[#1F8A4C] hover:bg-[#1F8A4C]/5"
          >
            <MessageCircle size={19} /> Abrir o WhatsApp de novo
          </a>
          <div>
            <button type="button" onClick={onConcluir} className="mt-4 h-12 rounded-full bg-mostarda-400 px-6 font-semibold text-letreiro hover:bg-mostarda-300">
              Fazer outro pedido
            </button>
          </div>
        </div>
      </Moldura>
    );
  }

  const botaoWhatsApp = (liberado: boolean) =>
    liberado ? (
      <button
        type="button"
        onClick={enviarWhatsApp}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1F8A4C] py-3.5 font-semibold text-white transition-colors hover:bg-[#19733F] active:scale-[0.98]"
      >
        <MessageCircle size={20} /> Enviar pedido pelo WhatsApp
      </button>
    ) : (
      <div className="rounded-2xl bg-pedra-50 p-4 text-center">
        <p className="flex items-center justify-center gap-2 font-semibold text-pedra-500">
          <Lock size={17} /> Enviar pelo WhatsApp
        </p>
        <p className="mt-1 text-sm text-pedra-400">Libera assim que o Pix for confirmado.</p>
      </div>
    );

  return (
    <Moldura onVoltar={voltar} textoVoltar={travado ? 'Cardápio' : 'Continuar comprando'}>
      <div className="grid gap-6 py-6 lg:grid-cols-[1fr_360px] lg:items-start lg:py-10">
        <div className="space-y-5">
          {etapa === 'pix' && pix && (
            <section className="rounded-3xl border-2 border-mostarda-400 bg-white p-5 sm:p-7" aria-live="polite">
              {expirou ? (
                <div className="text-center">
                  <h2 className="font-serif text-2xl text-letreiro">O Pix expirou</h2>
                  <p className="mt-2 text-pedra-500">
                    O código não foi pago a tempo. Se você já pagou, fale com a padaria pelo WhatsApp antes de gerar outro.
                  </p>
                  <button type="button" onClick={desistirDoPix} className="mt-5 h-12 rounded-full bg-bordo-600 px-6 font-semibold text-white hover:bg-bordo-500">
                    Gerar um novo Pix
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-serif text-2xl text-letreiro">Pague com Pix</h2>
                    <span className="text-pedra-500">Pedido {pix.codigo}</span>
                  </div>
                  <p className="mt-1 text-pedra-500">
                    Valor: <strong className="font-serif text-lg font-normal text-bordo-600">{formatarPreco(pix.total)}</strong>
                  </p>

                  <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                    <div className="flex h-52 w-52 shrink-0 items-center justify-center rounded-2xl border border-pedra-100 bg-white p-2">
                      {pix.qrCodeBase64 ? (
                        <img src={`data:image/png;base64,${pix.qrCodeBase64}`} alt="QR Code do Pix" className="h-full w-full" />
                      ) : (
                        <div className="text-center text-pedra-400">
                          <QrCode size={72} className="mx-auto" strokeWidth={1.2} />
                          <p className="mt-2 text-sm">QR Code de demonstração</p>
                        </div>
                      )}
                    </div>
                    <ol className="space-y-2.5 text-[15px] text-letreiro">
                      <li className="flex gap-2.5"><span className="font-semibold text-bordo-600">1.</span> Abra o app do seu banco e escolha pagar com Pix.</li>
                      <li className="flex gap-2.5"><span className="font-semibold text-bordo-600">2.</span> Leia o QR Code ou cole o código copiado abaixo.</li>
                      <li className="flex gap-2.5"><span className="font-semibold text-bordo-600">3.</span> Confira o valor de {formatarPreco(pix.total)} e confirme.</li>
                    </ol>
                  </div>

                  <div className="mt-5">
                    <label htmlFor="pix-copia" className="mb-2 block text-[15px] font-semibold">Pix copia e cola</label>
                    <div className="flex gap-2">
                      <input id="pix-copia" readOnly value={pix.copiaECola} onFocus={(e) => e.target.select()} className={campo + ' h-12 min-w-0 flex-1 font-mono text-xs'} />
                      <button
                        type="button"
                        onClick={copiar}
                        className="flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-mostarda-400 px-4 font-semibold text-letreiro hover:bg-mostarda-300"
                      >
                        {copiado ? <Check size={18} /> : <Copy size={18} />} {copiado ? 'Copiado' : 'Copiar'}
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-3 rounded-2xl bg-mostarda-50 p-4">
                    <Loader2 size={22} className="shrink-0 animate-spin text-bordo-600 motion-reduce:animate-none" />
                    <div className="text-[15px]">
                      <p className="font-semibold text-letreiro">Esperando o pagamento</p>
                      <p className="text-pedra-500">
                        Esta tela atualiza sozinha. O código vale por mais{' '}
                        <span className="tabular-nums">
                          {Math.floor(segundosRestantes / 60)}:{String(segundosRestantes % 60).padStart(2, '0')}
                        </span>
                        .
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <button type="button" onClick={desistirDoPix} className="text-sm font-medium text-pedra-500 underline underline-offset-4 hover:text-bordo-600">
                      Mudar a forma de pagamento
                    </button>
                    {modoDemonstracao && (
                      <button
                        type="button"
                        onClick={() => simularPagamento(pix.id)}
                        className="rounded-full border-2 border-dashed border-bordo-300 px-4 py-2 text-sm font-semibold text-bordo-600 hover:bg-bordo-50"
                      >
                        Simular pagamento (demonstração)
                      </button>
                    )}
                  </div>
                </>
              )}
            </section>
          )}

          {etapa === 'pago' && pix && (
            <section className="rounded-3xl border-2 border-[#1F8A4C] bg-white p-5 sm:p-7" aria-live="polite">
              <div className="flex items-start gap-3">
                <CheckCircle2 size={30} className="shrink-0 text-[#1F8A4C]" />
                <div>
                  <h2 className="font-serif text-2xl text-letreiro">Pagamento confirmado</h2>
                  <p className="mt-1 text-pedra-500">
                    Recebemos {formatarPreco(pix.total)} do pedido {pix.codigo}. Agora envie o pedido para a padaria pelo WhatsApp.
                  </p>
                </div>
              </div>
              <div className="mt-5 lg:hidden">{botaoWhatsApp(true)}</div>
            </section>
          )}

          <fieldset disabled={travado} className="space-y-5 disabled:opacity-70">
            <Secao numero={1} titulo="Como você quer receber?">
              <Escolha
                rotulo="Forma de receber"
                opcoes={[
                  { valor: 'entrega', texto: 'Entregar em casa' },
                  { valor: 'retirada', texto: 'Retirar na padaria' },
                ]}
                valor={recebimento}
                onMudar={(v) => { setRecebimento(v); setErro(''); }}
              />
              {recebimento === 'entrega' ? (
                <label className="mt-4 block">
                  <span className="mb-2 block text-[15px] font-semibold">Endereço de entrega</span>
                  <textarea
                    value={endereco}
                    onChange={(e) => setEndereco(e.target.value)}
                    placeholder="Rua, número, bairro e complemento"
                    rows={2}
                    autoComplete="street-address"
                    className={campo + ' py-2.5'}
                  />
                </label>
              ) : (
                <p className="mt-3 text-pedra-500">Retire na {ENDERECO_LOJA}.</p>
              )}
            </Secao>

            <Secao numero={2} titulo="Seus dados">
              <label className="block">
                <span className="mb-2 block text-[15px] font-semibold">Seu nome</span>
                <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Maria Silva" autoComplete="name" className={campo + ' h-12'} />
              </label>
            </Secao>

            <Secao numero={3} titulo="Pagamento">
              <Escolha
                rotulo="Forma de pagamento"
                opcoes={[
                  { valor: 'Pix', texto: 'Pix agora' },
                  { valor: 'Cartão na entrega', texto: recebimento === 'entrega' ? 'Cartão na entrega' : 'Cartão no balcão' },
                  { valor: 'Dinheiro', texto: 'Dinheiro' },
                ]}
                valor={travado ? 'Pix' : pagamento}
                onMudar={(v) => { setPagamento(v); setErro(''); }}
              />
              {(travado || pagamento === 'Pix') && (
                <p className="mt-3 text-[15px] text-pedra-500">
                  Você paga agora pelo Pix. Assim que o pagamento for confirmado, o pedido é liberado para enviar pelo WhatsApp.
                </p>
              )}
              {!travado && pagamento === 'Cartão na entrega' && (
                <p className="mt-3 text-[15px] text-pedra-500">
                  {recebimento === 'entrega' ? 'A maquininha vai junto com a entrega.' : 'Você paga no balcão quando retirar.'}
                </p>
              )}
              {!travado && pagamento === 'Dinheiro' && (
                <label className="mt-4 block">
                  <span className="mb-2 block text-[15px] font-semibold">
                    Troco para quanto? <span className="font-normal text-pedra-400">(deixe vazio se não precisar)</span>
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={troco}
                    onChange={(e) => setTroco(e.target.value.replace(/[^\d.,]/g, ''))}
                    placeholder="Ex.: 50"
                    className={campo + ' h-12'}
                  />
                </label>
              )}
            </Secao>
          </fieldset>
        </div>

        <aside className="rounded-3xl border border-pedra-100 bg-white p-5 sm:p-6 lg:sticky lg:top-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-xl text-letreiro">Resumo</h2>
            {!travado && (
              <button type="button" onClick={onVoltar} className="text-sm font-medium text-bordo-600 underline-offset-4 hover:underline">
                Editar itens
              </button>
            )}
          </div>
          <ul className="mt-3 divide-y divide-pedra-100">
            {itensPedido.map((i) => (
              <li key={i.key} className="flex justify-between gap-3 py-3 text-[15px]">
                <div className="min-w-0">
                  <p className="text-letreiro"><span className="font-semibold">{i.quantidade}x</span> {i.nome}</p>
                  {i.detalhes && <p className="text-sm text-pedra-500">{i.detalhes}</p>}
                </div>
                <span className="shrink-0 tabular-nums text-pedra-500">{formatarPreco(i.preco * i.quantidade)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-baseline justify-between border-t-2 border-pedra-100 pt-4">
            <span className="text-pedra-500">Total de {qtd} {qtd === 1 ? 'item' : 'itens'}</span>
            <span className="font-serif text-2xl text-letreiro tabular-nums">{formatarPreco(total)}</span>
          </div>

          <div className="mt-5 space-y-3">
            {erro && (
              <p role="alert" className="rounded-xl bg-bordo-50 px-3 py-2 text-sm font-medium text-bordo-700">{erro}</p>
            )}
            {etapa === 'dados' && pagamento === 'Pix' && (
              <button
                type="button"
                onClick={pedirPix}
                disabled={gerando}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-bordo-600 py-3.5 font-semibold text-white transition-colors hover:bg-bordo-500 active:scale-[0.98] disabled:opacity-70"
              >
                {gerando ? <Loader2 size={19} className="animate-spin" /> : <QrCode size={19} />}
                {gerando ? 'Gerando o Pix…' : `Gerar Pix de ${formatarPreco(total)}`}
              </button>
            )}
            {etapa === 'dados' && pagamento !== 'Pix' && botaoWhatsApp(true)}
            {etapa === 'pix' && botaoWhatsApp(false)}
            {etapa === 'pago' && <div className="hidden lg:block">{botaoWhatsApp(true)}</div>}
          </div>
        </aside>
      </div>
    </Moldura>
  );
}

function Moldura({ children, onVoltar, textoVoltar = 'Cardápio' }: { children: ReactNode; onVoltar: () => void; textoVoltar?: string }) {
  return (
    <div className="min-h-screen bg-creme-100">
      <header className="bg-bordo-600 text-white">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-4">
          <button
            type="button"
            onClick={onVoltar}
            className="-ml-2 flex h-11 items-center gap-1.5 rounded-full px-3 font-medium text-bordo-100 hover:bg-bordo-500 hover:text-white"
          >
            <ArrowLeft size={19} /> {textoVoltar}
          </button>
          <div className="ml-auto flex items-center gap-2.5">
            <span className="font-serif text-lg sm:text-xl">Finalizar pedido</span>
            <Logo className="h-10 w-10" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 pb-16">{children}</main>
    </div>
  );
}
