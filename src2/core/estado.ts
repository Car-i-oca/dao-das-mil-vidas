import { DEFEITOS, MODS_NEUTROS, ORIGENS, TALENTOS, type Atributo, type Mods, type Traco } from '../data/personagem';
import type { RegiaoId } from '../data/regioes';
import { novoRng, type Rng } from './rng';

export const VERSAO_SAVE = 1;
export const IDADE_INICIAL = 15;

export interface Estado {
  versao: number;
  nome: string;
  origem: string;
  talentos: string[];
  defeito: string;
  atributos: Record<Atributo, number>;
  /** Semanas desde o início da vida (48 por ano). */
  semana: number;
  /** Ano do calendário do mundo em que a vida começou. */
  anoInicial: number;
  regiao: RegiaoId;
  prata: number;
  saude: number;
  saudeMax: number;
  /** Saúde máxima perdida com a velhice. */
  desgaste: number;
  corrupcao: number;
  marcas: string[];
  /** Reputação por região (0–50): abre portas e melhora o trabalho. */
  reputacao: Partial<Record<RegiaoId, number>>;
  diario: string[];
  /** Afeição dos personagens nomeados (−20 a 20). */
  npcs: Record<string, number>;
  /** Seita em que o jogador entrou (id de SEITAS) ou null. */
  seita: string | null;
  eventosVistos: string[];
  /** Evento aberto esperando a escolha do jogador. */
  eventoPendente: string | null;
  vivo: boolean;
  causa?: 'velhice' | 'febre' | 'ferimentos';
  rng: Rng;
}

export interface Escolhas {
  nome: string;
  origem: string;
  talentos: string[];
  defeito: string;
  semente: number;
}

const BASE: Record<Atributo, number> = { corpo: 3, fluxo: 3, mente: 3, presenca: 3 };

export function acharTraco(id: string): Traco | undefined {
  return TALENTOS.find((t) => t.id === id) ?? DEFEITOS.find((t) => t.id === id);
}

export function validarEscolhas(e: Escolhas): string | null {
  if (!e.nome.trim()) return 'Dê um nome ao personagem.';
  if (e.nome.trim().length > 16) return 'O nome pode ter até 16 letras.';
  if (!ORIGENS.some((o) => o.id === e.origem)) return 'Escolha uma origem.';
  if (e.talentos.length !== 2 || new Set(e.talentos).size !== 2) return 'Escolha dois talentos diferentes.';
  if (!e.talentos.every((t) => TALENTOS.some((x) => x.id === t))) return 'Talento desconhecido.';
  if (!DEFEITOS.some((d) => d.id === e.defeito)) return 'Escolha um defeito.';
  return null;
}

export function criarPersonagem(e: Escolhas): Estado {
  const erro = validarEscolhas(e);
  if (erro) throw new Error(erro);
  const origem = ORIGENS.find((o) => o.id === e.origem)!;
  const atributos = { ...BASE };
  let corrupcao = origem.corrupcao ?? 0;
  const tracos = [...e.talentos, e.defeito].map((id) => acharTraco(id)!);
  for (const fonte of [origem.atributos, ...tracos.map((t) => t.atributos ?? {})]) {
    for (const [k, v] of Object.entries(fonte) as [Atributo, number][]) atributos[k] += v;
  }
  for (const t of tracos) corrupcao += t.corrupcao ?? 0;
  for (const k of Object.keys(atributos) as Atributo[]) atributos[k] = Math.max(1, atributos[k]);
  const saudeMax = 20 + atributos.corpo * 4;
  return {
    versao: VERSAO_SAVE,
    nome: e.nome.trim(),
    origem: origem.id,
    talentos: [...e.talentos],
    defeito: e.defeito,
    atributos,
    semana: 0,
    anoInicial: 312,
    regiao: origem.regiao,
    prata: origem.prata,
    saude: saudeMax,
    saudeMax,
    desgaste: 0,
    corrupcao,
    marcas: [origem.marca],
    reputacao: { [origem.regiao]: 3 },
    diario: [],
    npcs: origem.id === 'canais' ? { 'eun-ho': 5 } : origem.id === 'boticario' ? { gong: 5 } : origem.id === 'mercador' ? { harin: -3 } : {},
    seita: null,
    eventosVistos: [],
    eventoPendente: null,
    vivo: true,
    rng: novoRng(e.semente),
  };
}

/** Junta origem, talentos e defeito num único conjunto de modificadores. */
export function modsDe(s: Estado): Mods {
  const m: Mods = { ...MODS_NEUTROS };
  const origem = ORIGENS.find((o) => o.id === s.origem);
  const fontes = [origem?.mods ?? {}, ...[...s.talentos, s.defeito].map((id) => acharTraco(id)?.mods ?? {})];
  for (const f of fontes) {
    for (const [k, v] of Object.entries(f) as [keyof Mods, number | boolean][]) {
      if (k === 'medoAgua') m.medoAgua = m.medoAgua || Boolean(v);
      else (m[k] as number) *= v as number;
    }
  }
  return m;
}

export function calcularSaudeMax(s: Estado): number {
  return Math.max(0, 20 + Math.floor(s.atributos.corpo) * 4 - s.desgaste);
}
