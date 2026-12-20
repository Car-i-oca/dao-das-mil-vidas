import type { Evento } from './eventos';

/**
 * Cenas irmãs: o lote 3 (18/12) foi escrito numa branch antiga e quatro cenas dele contam
 * quase o mesmo conflito de uma cena que já existia. As duas ficam no jogo, mas cada vida
 * vê só uma delas: a primeira que acontecer fecha a outra.
 */
export const PARES_DE_IRMAS: [string, string][] = [
  ['greve-dos-remadores', 'cais-a-greve'],
  ['bambu-que-sangra', 'bambuzal-o-bambu-que-sangra'],
  ['ninho-na-ponte', 'margens-ninho-na-ruina'],
  ['caravana-presa', 'estepe-as-pedras-de-ima'],
];

const IRMA = new Map<string, string>();
for (const [a, b] of PARES_DE_IRMAS) { IRMA.set(a, b); IRMA.set(b, a); }

export const irmaUnica = (e: Evento): Evento => {
  const outra = IRMA.get(e.id);
  if (!outra) return e;
  return { ...e, condicao: (s) => !s.eventosVistos.includes(outra) && (e.condicao ? e.condicao(s) : true) };
};
