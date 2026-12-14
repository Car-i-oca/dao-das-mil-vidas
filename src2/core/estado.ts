import { DEFEITOS, MODS_NEUTROS, ORIGENS, TALENTOS, type Atributo, type Mods, type Traco } from '../data/personagem';
import type { RegiaoId } from '../data/regioes';
import { alcunhaPorId } from '../data/conduta';
import { novoRng, type Rng } from './rng';
import type { Combate } from './combate';
import { mundoInicial, type Mundo } from './mundo';

export const VERSAO_SAVE = 6;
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
  /** Semana em que cada marca foi feita (saves antigos não têm: contam como "há muito tempo"). */
  quando: Record<string, number>;
  /** Alcunha que o mundo deu ao jogador (id de ALCUNHAS), ou null. */
  alcunha: string | null;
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
  /** Reino de cultivo (0 = Corpo Mortal … 5 = Retorno ao Vazio). */
  reino: number;
  qi: number;
  /** 12 meridianos: 0 fechado, 1 aberto, 2 corrompido. */
  meridianos: number[];
  tecnicas: string[];
  /** Escolha de técnica esperando o jogador (bifurcação da árvore). */
  escolhaTecnica: string[] | null;
  combate: Combate | null;
  /** Cena para a interface mostrar uma vez (rompimento, vitória...). */
  cena: { tipo: 'rompimento'; reino: number; sucesso: boolean } | null;
  vitorias: number;
  mundo: Mundo;
  /** O que cada pessoa lembra do jogador (mais recente primeiro). */
  memorias: Record<string, string[]>;
  /** Consequências marcadas para anos futuros. */
  agenda: { ano: number; id: string }[];
  /** Final alcançado (quando a vida termina por um dos finais da história). */
  final?: string;
  vivo: boolean;
  causa?: 'velhice' | 'febre' | 'ferimentos' | 'combate' | 'rompimento' | 'final';
  rng: Rng;
}

export interface Escolhas {
  nome: string;
  origem: string;
  talentos: string[];
  defeito: string;
  semente: number;
  /** Herança escolhida de uma vida anterior (F9). */
  heranca?: Heranca;
}

export interface Heranca {
  tipo: 'tecnica' | 'manual' | 'bolsa' | 'nome';
  tecnica?: string;
  prata?: number;
  regiao?: RegiaoId;
  ancestral: string;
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
  const s: Estado = {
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
    reino: 0,
    qi: 0,
    meridianos: Array(12).fill(0),
    tecnicas: ['golpe-direto', 'guarda', 'respirar'],
    escolhaTecnica: null,
    combate: null,
    cena: null,
    vitorias: 0,
    mundo: mundoInicial(312),
    memorias: {},
    agenda: [],
    quando: {},
    alcunha: null,
    vivo: true,
    rng: novoRng(e.semente),
  };
  s.mundo.visitas[s.regiao] = 312;
  const h = e.heranca;
  if (h) {
    s.marcas.push(`herdeiro-${h.tipo}`);
    if (h.tipo === 'tecnica' && h.tecnica && !s.tecnicas.includes(h.tecnica)) s.tecnicas.push(h.tecnica);
    if (h.tipo === 'manual') {
      s.atributos.fluxo += 1.5;
      s.atributos.mente += 1.5;
    }
    if (h.tipo === 'bolsa') s.prata += Math.min(100, h.prata ?? 0);
    if (h.tipo === 'nome' && h.regiao) s.reputacao[h.regiao] = (s.reputacao[h.regiao] ?? 0) + 8;
  }
  return s;
}

/** Junta origem, talentos e defeito num único conjunto de modificadores. */
export function modsDe(s: Estado): Mods {
  const m: Mods = { ...MODS_NEUTROS };
  const origem = ORIGENS.find((o) => o.id === s.origem);
  // A alcunha também pesa: o que o mundo diz de você muda o que ele oferece.
  const fontes = [origem?.mods ?? {}, ...[...s.talentos, s.defeito].map((id) => acharTraco(id)?.mods ?? {}), alcunhaPorId(s.alcunha)?.mods ?? {}];
  for (const f of fontes) {
    for (const [k, v] of Object.entries(f) as [keyof Mods, number | boolean][]) {
      if (k === 'medoAgua') m.medoAgua = m.medoAgua || Boolean(v);
      else (m[k] as number) *= v as number;
    }
  }
  return m;
}

export function calcularSaudeMax(s: Estado): number {
  return Math.max(0, 20 + Math.floor(s.atributos.corpo) * 4 + (s.reino ?? 0) * 15 - s.desgaste);
}
