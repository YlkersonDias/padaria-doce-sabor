-- Pedidos pagos com Pix. Pedidos em cartão ou dinheiro vão direto para o WhatsApp e não passam por aqui.
create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  itens jsonb not null,
  total numeric(10, 2) not null check (total > 0),
  cliente text not null,
  entrega text not null,
  status text not null default 'aguardando'
    check (status in ('aguardando', 'pago', 'expirado', 'cancelado')),
  mp_pagamento_id text unique,
  pix_copia_e_cola text,
  expira_em timestamptz,
  pago_em timestamptz,
  criado_em timestamptz not null default now()
);

create index if not exists pedidos_status_idx on public.pedidos (status, criado_em desc);

-- RLS ligado e nenhuma política: o navegador não lê nem escreve na tabela.
-- Só as Edge Functions, com a chave de serviço, acessam os pedidos.
alter table public.pedidos enable row level security;
