import { variavel, type StatusPedido } from './comum.ts';

const API = 'https://api.mercadopago.com/v1/payments';

export type PagamentoMP = {
  id: number;
  status: string;
  status_detail?: string;
  transaction_amount: number;
  external_reference?: string;
  date_of_expiration?: string;
  point_of_interaction?: {
    transaction_data?: { qr_code?: string; qr_code_base64?: string; ticket_url?: string };
  };
};

function cabecalhos(extra: Record<string, string> = {}) {
  return {
    Authorization: `Bearer ${variavel('MP_ACCESS_TOKEN')}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

/** Data no formato que o Mercado Pago pede, no fuso de Brasília (UTC-3). */
function dataMP(d: Date) {
  const local = new Date(d.getTime() - 3 * 60 * 60 * 1000);
  return local.toISOString().replace('Z', '-03:00');
}

export async function criarPagamentoPix(p: {
  pedidoId: string;
  codigo: string;
  total: number;
  cliente: string;
  expiraEm: Date;
  urlNotificacao: string;
}): Promise<PagamentoMP> {
  const resposta = await fetch(API, {
    method: 'POST',
    // A mesma chave evita cobrança duplicada se a requisição for repetida.
    headers: cabecalhos({ 'X-Idempotency-Key': p.pedidoId }),
    body: JSON.stringify({
      transaction_amount: p.total,
      description: `Padaria Doce Sabor - pedido ${p.codigo}`,
      payment_method_id: 'pix',
      external_reference: p.pedidoId,
      notification_url: p.urlNotificacao,
      date_of_expiration: dataMP(p.expiraEm),
      payer: {
        email: variavel('MP_EMAIL_PAGADOR'),
        first_name: p.cliente.split(' ')[0],
      },
    }),
  });
  const corpo = await resposta.json();
  if (!resposta.ok) throw new Error(`Mercado Pago recusou o Pix (${resposta.status}): ${JSON.stringify(corpo)}`);
  return corpo as PagamentoMP;
}

export async function buscarPagamento(id: string): Promise<PagamentoMP> {
  const resposta = await fetch(`${API}/${encodeURIComponent(id)}`, { headers: cabecalhos() });
  const corpo = await resposta.json();
  if (!resposta.ok) throw new Error(`Mercado Pago não achou o pagamento ${id} (${resposta.status}).`);
  return corpo as PagamentoMP;
}

/** Traduz o status do Mercado Pago para o do pedido. Só conta como pago se o valor bater. */
export function statusDoPedido(pg: PagamentoMP, totalEsperado: number): StatusPedido {
  if (pg.status === 'approved') {
    return Math.abs(pg.transaction_amount - totalEsperado) < 0.005 ? 'pago' : 'cancelado';
  }
  if (pg.status === 'cancelled' && pg.status_detail === 'expired') return 'expirado';
  if (pg.status === 'cancelled' || pg.status === 'rejected' || pg.status === 'refunded') return 'cancelado';
  return 'aguardando';
}

/** Confere a assinatura do aviso (webhook) com a chave secreta do painel do Mercado Pago. */
export async function assinaturaValida(req: Request, idDado: string) {
  const assinatura = req.headers.get('x-signature') ?? '';
  const requestId = req.headers.get('x-request-id') ?? '';
  const partes = Object.fromEntries(
    assinatura.split(',').map((p) => p.trim().split('=') as [string, string])
  );
  if (!partes.ts || !partes.v1) return false;

  const id = /^[a-z0-9]+$/i.test(idDado) ? idDado.toLowerCase() : idDado;
  const manifesto = `id:${id};request-id:${requestId};ts:${partes.ts};`;
  const chave = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(variavel('MP_WEBHOOK_SECRET')),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', chave, new TextEncoder().encode(manifesto)));
  const calculada = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

  // Comparação em tempo constante.
  if (calculada.length !== partes.v1.length) return false;
  let diferenca = 0;
  for (let i = 0; i < calculada.length; i++) diferenca |= calculada.charCodeAt(i) ^ partes.v1.charCodeAt(i);
  return diferenca === 0;
}
