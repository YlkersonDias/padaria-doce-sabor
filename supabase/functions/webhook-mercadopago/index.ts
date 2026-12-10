// Aviso automático do Mercado Pago quando um pagamento muda de status.
// Publicar com --no-verify-jwt: quem chama é o Mercado Pago, que não tem login no Supabase.
// A segurança vem da assinatura (x-signature) e de consultar o pagamento direto na API.
import { banco, json } from '../_shared/comum.ts';
import { assinaturaValida, buscarPagamento, statusDoPedido } from '../_shared/mercadopago.ts';

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ ok: true });

  const url = new URL(req.url);
  let corpo: { type?: string; data?: { id?: string | number } } = {};
  try {
    corpo = await req.json();
  } catch {
    // alguns avisos vêm só com parâmetros na URL
  }
  const tipo = corpo.type ?? url.searchParams.get('type');
  const idPagamento = String(corpo.data?.id ?? url.searchParams.get('data.id') ?? '');
  if (tipo !== 'payment' || !idPagamento) return json({ ok: true });

  if (!(await assinaturaValida(req, url.searchParams.get('data.id') ?? idPagamento))) {
    return json({ erro: 'Assinatura inválida.' }, 401);
  }

  try {
    const pg = await buscarPagamento(idPagamento);
    if (!pg.external_reference) return json({ ok: true });

    const db = banco();
    const { data: pedido } = await db
      .from('pedidos')
      .select('id, total, status')
      .eq('id', pg.external_reference)
      .maybeSingle();
    if (!pedido || pedido.status !== 'aguardando') return json({ ok: true });

    const status = statusDoPedido(pg, Number(pedido.total));
    if (status !== 'aguardando') {
      await db
        .from('pedidos')
        .update({ status, pago_em: status === 'pago' ? new Date().toISOString() : null })
        .eq('id', pedido.id)
        .eq('status', 'aguardando');
    }
    return json({ ok: true });
  } catch (e) {
    console.error('webhook-mercadopago', e);
    // Erro 500 faz o Mercado Pago tentar de novo mais tarde.
    return json({ erro: 'Falha ao processar o aviso.' }, 500);
  }
});
