// O navegador pergunta aqui, a cada poucos segundos, se o Pix já foi pago.
// Se o aviso do Mercado Pago (webhook) ainda não chegou, consulta o pagamento direto na API.
import { banco, cors, json } from '../_shared/comum.ts';
import { buscarPagamento, statusDoPedido } from '../_shared/mercadopago.ts';

const UUID = /^[0-9a-f-]{36}$/i;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ erro: 'Use POST.' }, 405);

  let id = '';
  try {
    id = String((await req.json()).id ?? '');
  } catch {
    // corpo inválido cai na checagem abaixo
  }
  if (!UUID.test(id)) return json({ erro: 'Pedido não encontrado.' }, 404);

  try {
    const db = banco();
    const { data: pedido, error } = await db
      .from('pedidos')
      .select('id, codigo, total, status, mp_pagamento_id, expira_em, pago_em')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    if (!pedido) return json({ erro: 'Pedido não encontrado.' }, 404);

    let status = pedido.status;
    if (status === 'aguardando' && pedido.mp_pagamento_id) {
      const pg = await buscarPagamento(pedido.mp_pagamento_id);
      status = statusDoPedido(pg, Number(pedido.total));
      if (status === 'aguardando' && pedido.expira_em && new Date(pedido.expira_em) < new Date()) {
        status = 'expirado';
      }
      if (status !== 'aguardando') {
        await db
          .from('pedidos')
          .update({ status, pago_em: status === 'pago' ? new Date().toISOString() : null })
          .eq('id', id)
          .eq('status', 'aguardando');
      }
    }

    return json({ status, codigo: pedido.codigo });
  } catch (e) {
    console.error('status-pedido', e);
    return json({ erro: 'Não foi possível consultar o pagamento agora.' }, 502);
  }
});
