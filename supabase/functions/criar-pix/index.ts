// Cria o pedido e o Pix no Mercado Pago. O total é calculado aqui, com os preços de precos.json,
// e não confia no valor que vem do navegador.
import precos from '../_shared/precos.json' with { type: 'json' };
import { banco, cors, json, variavel } from '../_shared/comum.ts';
import { criarPagamentoPix } from '../_shared/mercadopago.ts';

const MINUTOS_PARA_PAGAR = 30;
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem 0/O e 1/I, para não confundir

type ItemRecebido = { produtoId: string; nome: string; quantidade: number; detalhes?: string };

const tabela = precos as Record<string, number>;
const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function novoCodigo() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => LETRAS[b % LETRAS.length]).join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ erro: 'Use POST.' }, 405);

  let corpo: Record<string, unknown>;
  try {
    corpo = await req.json();
  } catch {
    return json({ erro: 'Pedido em formato inválido.' }, 400);
  }

  const cliente = texto(corpo.cliente, 80);
  const entrega = texto(corpo.entrega, 300);
  const itensBrutos = Array.isArray(corpo.itens) ? (corpo.itens as ItemRecebido[]) : [];
  if (!cliente) return json({ erro: 'Falta o nome do cliente.' }, 400);
  if (!entrega) return json({ erro: 'Falta o endereço ou a retirada.' }, 400);
  if (itensBrutos.length === 0 || itensBrutos.length > 50) return json({ erro: 'O pedido não tem itens válidos.' }, 400);

  const itens = [];
  let centavos = 0;
  for (const i of itensBrutos) {
    const preco = tabela[i?.produtoId];
    const quantidade = Number(i?.quantidade);
    if (preco === undefined || !Number.isInteger(quantidade) || quantidade < 1 || quantidade > 99) {
      return json({ erro: 'Um dos itens do pedido não existe mais no cardápio. Atualize a página.' }, 400);
    }
    centavos += Math.round(preco * 100) * quantidade;
    itens.push({
      produtoId: i.produtoId,
      nome: texto(i.nome, 80),
      quantidade,
      detalhes: texto(i.detalhes, 160) || undefined,
      preco,
    });
  }
  const total = centavos / 100;

  try {
    const db = banco();
    const expiraEm = new Date(Date.now() + MINUTOS_PARA_PAGAR * 60_000);

    let pedido: { id: string; codigo: string } | null = null;
    for (let tentativa = 0; tentativa < 3 && !pedido; tentativa++) {
      const { data, error } = await db
        .from('pedidos')
        .insert({ codigo: novoCodigo(), itens, total, cliente, entrega, expira_em: expiraEm.toISOString() })
        .select('id, codigo')
        .single();
      if (error && error.code !== '23505') throw error; // 23505 = código repetido, tenta outro
      pedido = data;
    }
    if (!pedido) throw new Error('Não foi possível gerar um código de pedido.');

    const pg = await criarPagamentoPix({
      pedidoId: pedido.id,
      codigo: pedido.codigo,
      total,
      cliente,
      expiraEm,
      urlNotificacao: `${variavel('SUPABASE_URL')}/functions/v1/webhook-mercadopago`,
    });
    const dados = pg.point_of_interaction?.transaction_data;
    if (!dados?.qr_code) throw new Error('O Mercado Pago não devolveu o código Pix.');

    await db
      .from('pedidos')
      .update({ mp_pagamento_id: String(pg.id), pix_copia_e_cola: dados.qr_code })
      .eq('id', pedido.id);

    return json({
      id: pedido.id,
      codigo: pedido.codigo,
      total,
      copiaECola: dados.qr_code,
      qrCodeBase64: dados.qr_code_base64,
      expiraEm: expiraEm.toISOString(),
    });
  } catch (e) {
    console.error('criar-pix', e);
    return json({ erro: 'Não foi possível gerar o Pix agora. Tente de novo em instantes ou escolha outra forma de pagamento.' }, 502);
  }
});
