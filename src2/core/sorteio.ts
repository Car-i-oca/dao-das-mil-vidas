import { DEFEITOS, ORIGENS, TALENTOS } from '../data/personagem';
import { aleatorio, novoRng, type Rng } from './rng';

/**
 * Nascer por sorteio (2026-12-15, pedido do Andre): a origem e o defeito vêm da sorte, e você escolhe
 * dois entre três talentos oferecidos. A sorte segue três regras, para não virar ruído:
 * 1. A origem puxa os talentos: cada origem tem talentos mais prováveis, que contam a mesma história.
 *    E a origem nunca repete a da vida anterior.
 * 2. Nada se anula: o sorteio nunca oferece talento que trata do mesmo assunto do defeito
 *    (Ossos de Ferro com Pulmão Fraco, por exemplo).
 * 3. Piso: quem nasce com a Febre Herdada sempre recebe Sangue Frio entre os talentos oferecidos.
 * A escolha livre continua existindo na tela de criação.
 */

/** Peso de cada talento por origem. O que não está listado pesa 1. */
export const AFINIDADE: Record<string, Record<string, number>> = {
  arrozeiro: { 'ossos-ferro': 3, 'passo-leve': 2 },
  canais: { 'olhos-garca': 3, 'faro-perigo': 2 },
  boticario: { 'sangue-frio': 3, 'meridianos-largos': 2 },
  mercador: { 'lingua-seda': 3, 'memoria-pedra': 2 },
  estepe: { 'passo-leve': 3, 'ossos-ferro': 2 },
};

/** Talentos que nunca vêm junto de cada defeito, porque um apagaria o outro. */
export const ANULA: Record<string, string[]> = {
  'pulmao-fraco': ['ossos-ferro'],
  'meridiano-torto': ['meridianos-largos'],
  'fama-ladrao': ['lingua-seda'],
  azarado: ['olhos-garca', 'faro-perigo'],
  'medo-agua': ['passo-leve'],
};

/** Talento garantido entre os oferecidos para quem nasce com certos defeitos. */
export const PISO: Record<string, string> = {
  'febre-herdada': 'sangue-frio',
};

export interface Sorteio {
  origem: string;
  defeito: string;
  /** Três talentos; quem joga fica com dois. */
  talentos: string[];
}

function pesado(r: Rng, ids: string[], peso: (id: string) => number): string {
  const total = ids.reduce((t, id) => t + peso(id), 0);
  let x = aleatorio(r) * total;
  for (const id of ids) {
    x -= peso(id);
    if (x < 0) return id;
  }
  return ids[ids.length - 1];
}

export function sortearNascimento(semente: number, origemAnterior?: string): Sorteio {
  const r = novoRng(semente ^ 0x5a17);
  const origens = ORIGENS.map((o) => o.id).filter((id) => id !== origemAnterior);
  const origem = origens[Math.floor(aleatorio(r) * origens.length)];
  const defeito = DEFEITOS[Math.floor(aleatorio(r) * DEFEITOS.length)].id;
  const proibidos = ANULA[defeito] ?? [];
  const afinidade = AFINIDADE[origem] ?? {};
  const talentos: string[] = [];
  const garantido = PISO[defeito];
  if (garantido) talentos.push(garantido);
  while (talentos.length < 3) {
    const livres = TALENTOS.map((t) => t.id).filter((id) => !proibidos.includes(id) && !talentos.includes(id));
    talentos.push(pesado(r, livres, (id) => afinidade[id] ?? 1));
  }
  return { origem, defeito, talentos };
}
