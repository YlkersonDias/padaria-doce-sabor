// Fala com as funções do Supabase que geram o Pix e confirmam o pagamento.
// Sem VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env, roda em modo demonstração:
// o Pix é simulado no navegador e há um botão para fingir o pagamento.

export type StatusPix = 'aguardando' | 'pago' | 'expirado' | 'cancelado';

export type PixGerado = {
  id: string;
  codigo: string;
  total: number;
  copiaECola: string;
  qrCodeBase64?: string;
  expiraEm: string;
};

export type DadosPedidoPix = {
  cliente: string;
  entrega: string;
  itens: { produtoId: string; nome: string; quantidade: number; detalhes?: string }[];
};

const URL_SUPABASE = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const CHAVE_ANONIMA = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const modoDemonstracao = !URL_SUPABASE || !CHAVE_ANONIMA;

async function chamar<T>(funcao: string, corpo: unknown): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(`${URL_SUPABASE}/functions/v1/${funcao}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: CHAVE_ANONIMA!,
        Authorization: `Bearer ${CHAVE_ANONIMA}`,
      },
      body: JSON.stringify(corpo),
    });
  } catch {
    throw new Error('Sem conexão com a internet. Confira sua rede e tente de novo.');
  }
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro ?? 'Algo deu errado ao falar com o pagamento. Tente de novo.');
  return dados as T;
}

// ---------- modo demonstração ----------
const pagosNaDemo = new Set<string>();

function codigoDemo() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

// ---------- usado pela página de checkout ----------
export async function gerarPix(pedido: DadosPedidoPix, total: number): Promise<PixGerado> {
  if (!modoDemonstracao) return chamar<PixGerado>('criar-pix', pedido);

  await new Promise((r) => setTimeout(r, 700));
  return {
    id: crypto.randomUUID(),
    codigo: codigoDemo(),
    total,
    copiaECola: '00020126580014BR.GOV.BCB.PIX0136DEMONSTRACAO-PIX-PADARIA-DOCE-SABOR5204000053039865802BR6304DEMO',
    expiraEm: new Date(Date.now() + 30 * 60_000).toISOString(),
  };
}

export async function consultarPix(id: string): Promise<{ status: StatusPix; codigo?: string }> {
  if (!modoDemonstracao) return chamar('status-pedido', { id });
  return { status: pagosNaDemo.has(id) ? 'pago' : 'aguardando' };
}

/** Só no modo demonstração: marca o Pix como pago. */
export function simularPagamento(id: string) {
  pagosNaDemo.add(id);
}
