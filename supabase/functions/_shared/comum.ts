import { createClient } from 'jsr:@supabase/supabase-js@2';

export const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export function json(corpo: unknown, status = 200) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

export function variavel(nome: string) {
  const valor = Deno.env.get(nome);
  if (!valor) throw new Error(`Variável de ambiente ${nome} não configurada.`);
  return valor;
}

/** Cliente com a chave de serviço: só existe dentro das funções, nunca no navegador. */
export function banco() {
  return createClient(variavel('SUPABASE_URL'), variavel('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false },
  });
}

export type StatusPedido = 'aguardando' | 'pago' | 'expirado' | 'cancelado';
