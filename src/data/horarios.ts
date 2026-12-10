// Horários de funcionamento e fornadas. Altere aqui para mudar em todo o site.

/** Abertura e fechamento em minutos desde 00:00, por dia da semana (0 = domingo). */
const FUNCIONAMENTO: Record<number, { abre: number; fecha: number }> = {
  0: { abre: 5 * 60, fecha: 13 * 60 },
  1: { abre: 5 * 60, fecha: 20 * 60 },
  2: { abre: 5 * 60, fecha: 20 * 60 },
  3: { abre: 5 * 60, fecha: 20 * 60 },
  4: { abre: 5 * 60, fecha: 20 * 60 },
  5: { abre: 5 * 60, fecha: 20 * 60 },
  6: { abre: 5 * 60, fecha: 20 * 60 },
};

export const FORNADAS = ['05:30', '10:00', '13:00', '16:30'];

/** Por quantos minutos depois da fornada o banner diz "saindo agora do forno". */
const MINUTOS_SAINDO_DO_FORNO = 15;

const paraMinutos = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

const minutosDoDia = (d: Date) => d.getHours() * 60 + d.getMinutes();

const formatarHora = (min: number) =>
  String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');

/** Fornadas que acontecem com a loja aberta naquele dia da semana. */
function fornadasDoDia(diaSemana: number) {
  const { abre, fecha } = FUNCIONAMENTO[diaSemana];
  return FORNADAS.map(paraMinutos).filter((m) => m >= abre && m < fecha);
}

export function estaAberto(agora: Date) {
  const { abre, fecha } = FUNCIONAMENTO[agora.getDay()];
  const m = minutosDoDia(agora);
  return m >= abre && m < fecha;
}

/** Hora em que a loja fecha hoje. */
export function fechamentoHoje(agora: Date) {
  return formatarHora(FUNCIONAMENTO[agora.getDay()].fecha);
}

/** "05:00" → "5h", "05:30" → "5h30". */
export function horaCurta(hhmm: string) {
  const [h, m] = hhmm.split(':');
  return Number(h) + 'h' + (m === '00' ? '' : m);
}

/** Quando a loja abre de novo, a partir de agora (hoje mais tarde ou num dos próximos dias). */
export function proximaAbertura(agora: Date): { hora: string; quando: 'hoje' | 'amanhã' } {
  const hoje = FUNCIONAMENTO[agora.getDay()];
  if (minutosDoDia(agora) < hoje.abre) return { hora: formatarHora(hoje.abre), quando: 'hoje' };
  const amanha = FUNCIONAMENTO[(agora.getDay() + 1) % 7];
  return { hora: formatarHora(amanha.abre), quando: 'amanhã' };
}

export type SituacaoFornada =
  | { tipo: 'saindo'; hora: string }
  | { tipo: 'proxima'; hora: string; quando: 'hoje' | 'amanhã'; faltam: number };

export function situacaoFornada(agora: Date): SituacaoFornada {
  const m = minutosDoDia(agora);
  const hoje = fornadasDoDia(agora.getDay());

  const recente = hoje.find((f) => m >= f && m < f + MINUTOS_SAINDO_DO_FORNO);
  if (recente !== undefined) return { tipo: 'saindo', hora: formatarHora(recente) };

  const proximaHoje = hoje.find((f) => f > m);
  if (proximaHoje !== undefined) {
    return { tipo: 'proxima', hora: formatarHora(proximaHoje), quando: 'hoje', faltam: proximaHoje - m };
  }

  const primeiraAmanha = fornadasDoDia((agora.getDay() + 1) % 7)[0];
  return {
    tipo: 'proxima',
    hora: formatarHora(primeiraAmanha),
    quando: 'amanhã',
    faltam: 24 * 60 - m + primeiraAmanha,
  };
}

export function formatarDuracao(min: number) {
  const h = Math.floor(min / 60);
  const resto = min % 60;
  if (h === 0) return resto + 'min';
  return h + 'h' + String(resto).padStart(2, '0') + 'min';
}
