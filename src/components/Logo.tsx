// Logo da fachada, em traço branco: xícara de fundo redondo com a borda em barra comprida,
// alça em forma de "2" saindo da parede direita, espiga de trigo inclinada para a esquerda
// nascendo de dentro da xícara e um coração cheio.
export default function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="110 45 650 680" className={className} role="img" aria-label="Logo da Padaria Doce Sabor">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* borda, bojo e parede direita, que vira a alça em "2" */}
        <path strokeWidth="24" d="M385 300 H158 V500 Q158 692 353 692 Q548 692 548 500 V345 H650 Q715 345 715 402 Q715 458 640 460 Q590 462 590 505 V545 H715" />
        {/* haste do trigo, de dentro da xícara */}
        <path strokeWidth="18" d="M432 492 Q472 420 493 292" />
        {/* espiga: contorno, nervura e grãos */}
        <g strokeWidth="14">
          <path d="M493 292 C516 215 434 115 350 78 C352 170 413 284 493 292 Z" />
          <path d="M489 285 L376 117" />
          <path d="M473 262 L484 214" />
          <path d="M473 262 L424 254" />
          <path d="M450 228 L458 181" />
          <path d="M450 228 L404 218" />
          <path d="M427 194 L433 149" />
          <path d="M427 194 L384 182" />
          <path d="M404 159 L408 116" />
          <path d="M404 159 L363 146" />
        </g>
      </g>
      {/* coração */}
      <path fill="currentColor" d="M375 520 C352 502 332 488 332 466 C332 451 344 441 357 441 C365 441 371 446 375 452 C379 446 385 441 393 441 C406 441 418 451 418 466 C418 488 398 502 375 520 Z" />
    </svg>
  );
}
