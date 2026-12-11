import { marcar, tem } from '../core/efeitos';
import type { Evento } from './eventos';

/**
 * Dois ecos leem a marca `deixou-o-febril` (o irmão que procura, a filha que sobe a trilha).
 * Só um deles pode acontecer por vida: o primeiro que acontecer deixa `febril-procurado`
 * e fecha o outro.
 */
const MARCA = 'febril-procurado';
export const IDS_DO_FEBRIL = ['eco-o-irmao-do-febril', 'eco-margens-a-filha-do-febril'];

export const unicoDoFebril = (e: Evento): Evento => {
  if (!IDS_DO_FEBRIL.includes(e.id)) return e;
  return {
    ...e,
    condicao: (s) => !tem(s, MARCA) && (e.condicao ? e.condicao(s) : true),
    opcoes: e.opcoes.map((o) => ({ ...o, efeito: (s) => { marcar(s, MARCA); return o.efeito(s); } })),
  };
};
