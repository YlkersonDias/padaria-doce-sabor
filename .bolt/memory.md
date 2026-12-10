# Project memory

## Current state (replaces older notes below where they conflict)

- Layout: sticky top bar (logo + "PADARIA Doce♥Sabor" wordmark), hero with arched bread photo and live open/closed + next fornada, "Mais pedidos" arched cards row, menu with pill tabs (one category at a time, first item featured), "A padaria" section, bordô hours band, dark bordô footer with wave.
- Palette (tailwind.config.js): bordo (#7A2E2A at 600), mostarda (#F0B53E at 400), creme (page background #FBF3E7), letreiro (#4A2A1F text), pedra (greys). Fonts: Young Serif (titles) and Outfit (text).
- Logo (src/components/Logo.tsx): white line drawing copied from the facade, cup with long rim bar, "2"-shaped handle, wheat ear leaning left growing from inside the cup, filled heart. Keep it as is.
- Categories: Pães, Lanches naturais, Salgados quentes, Doces e bolos, Bebidas (sucos, refrigerantes, cervejas), Variados.
- Prices live in supabase/functions/_shared/precos.json (shared with the server that charges Pix). Add every new product id there.
- Checkout page (#checkout): delivery or pickup, name, payment. Pix is paid first through Mercado Pago (Supabase Edge Functions) and only then the WhatsApp message is unlocked; card or cash unlock WhatsApp right away. Without VITE_SUPABASE_* env vars it runs in demo mode with a simulated Pix.

## Product intent & audience

- Digital menu + online ordering web app for "Padaria Doce Sabor" (bakery), delivery-style UX, orders closed via WhatsApp.
- Primary flow: browse tabs → customize item → cart → checkout form → formatted WhatsApp message.
- Real data confirmed: WhatsApp (16) 99365-5029 (wa.me link uses 5516993655029 — updated from old 99387-3060 across header, footer, and checkout button); address Rua Inacio Franco, 2044; hours Seg–Sáb 05h–20h, Dom 05h–13h; fornadas at 05:30, 10:00, 13:00, 16:30 (banner shows next fornada + countdown).

## Brand personality & voice

- Warm, appetizing, neighborhood-bakery feel; friendly Portuguese (pt-BR) UI copy.
- Visual identity intentionally mirrors the physical store's facade sign (terracota + mustard yellow).
- Playful touches: fornada banner with next-batch countdown, "Aberto agora" status badge derived from posted hours.

## Visual design & UX direction

- Palette matches the physical facade:
  - Primary: Marrom Terracota Avermelhado #7A3229 (header, active tab, footer, dark elements) and Marrom Escuro #3B1813 for text on yellow backgrounds.
  - Secondary: Amarelo Mostarda Dourado #F5BA41 (fornada banner, "+" add buttons, icons, highlights) — always with dark #3B1813 text for contrast.
  - Accent: Azul Marinho #2B3E70 for tags like "Fornada Fresca" / "Quentinho".
  - Backgrounds: page #FAF7F2, product cards #FFFFFF. (Older coffee-brown/orange palette fully replaced.)
- Clean, modern, legible typography; realistic professional food photos per item.
- Layout: sticky header with fornada banner; 5 category tabs (Pães, Lanches Naturais, Salgados Quentes, Sucos Naturais, Doces e Bolos), 21 items; fixed bottom cart bar (count + total) on mobile; responsive.
- Item customization pattern: modal/sheet per product — sandwich bread choice (francês, integral, sírio, australiano) + free-text notes; juice options (açúcar, água/leite, gelo).
- Checkout: name, full address or "Retirar na padaria", payment method (Pix, cartão na entrega, dinheiro + troco field), green "Enviar Pedido no WhatsApp" button opening wa.me link.

## Decisions, constraints & rationale

- Vite + React template; per `.bolt/prompt` defaults: Tailwind, lucide-react icons only, `@/` alias imports; no extra UI/icon packages.
- Menu data centralized so items, prices, hours, address, and WhatsApp number are easy to update — real data now applied (WhatsApp updated to 99365-5029 in header, footer, and checkout link).
- WhatsApp checkout chosen over server: zero backend, message assembled client-side.
- Pão Francês and Pão de Queijo set to R$ 1,00; remaining items still have example prices pending user confirmation.
- Facade colors applied globally via theme tokens as single source of truth.

## Open questions & assumptions

- Real prices for remaining items (salgados, lanches, sucos, doces) still pending from user — example values in place (ex.: coxinha R$ 6,50, sucos R$ 9,90–11,90); user was reminded.
- Header bread icon may be restyled to match facade palette; unconfirmed.
- Assumption: single store, no user accounts/auth needed.
- Fornada times may warrant dynamic scheduling logic vs. static display.
- Availability toggling (sold-out items) not requested yet; may be a future need.