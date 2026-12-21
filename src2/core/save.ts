import { calcularSaudeMax, VERSAO_SAVE, type Estado } from './estado';
import { alcunhaPorId } from '../data/conduta';
import { mundoInicial } from './mundo';
import { atualizarAlcunha } from './conduta';
import { normalizarCombate } from './combate';
import { atualizarTecnicas } from './cultivo';
import { ORIGENS } from '../data/personagem';
import { REGIOES } from '../data/regioes';

export const CHAVE_SAVE = 'murim-quest-2-save';

export interface Armazem {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export function serializar(s: Estado): string {
  return JSON.stringify(s);
}

/**
 * Lê um save. Aceita versões antigas (preenche campos que faltam) e devolve null
 * para qualquer coisa corrompida ou de outro jogo, em vez de quebrar.
 */
export function desserializar(texto: string | null): Estado | null {
  if (!texto) return null;
  let bruto: unknown;
  try {
    bruto = JSON.parse(texto);
  } catch {
    return null;
  }
  if (!bruto || typeof bruto !== 'object') return null;
  const o = bruto as Record<string, unknown>;
  const versao = typeof o.versao === 'number' ? o.versao : 0;
  if (versao > VERSAO_SAVE) return null;
  if (typeof o.nome !== 'string' || !ORIGENS.some((x) => x.id === o.origem)) return null;
  if (typeof o.regiao !== 'string' || !(o.regiao in REGIOES)) return null;
  const a = (o.atributos ?? {}) as Record<string, unknown>;
  const num = (v: unknown, padrao: number) => (typeof v === 'number' && Number.isFinite(v) ? v : padrao);
  const s: Estado = {
    versao: VERSAO_SAVE,
    nome: o.nome,
    origem: o.origem as string,
    talentos: Array.isArray(o.talentos) ? (o.talentos.filter((x) => typeof x === 'string') as string[]) : [],
    defeito: typeof o.defeito === 'string' ? o.defeito : '',
    atributos: { corpo: num(a.corpo, 3), fluxo: num(a.fluxo, 3), mente: num(a.mente, 3), presenca: num(a.presenca, 3) },
    semana: Math.max(0, num(o.semana, 0)),
    anoInicial: num(o.anoInicial, 312),
    regiao: o.regiao as Estado['regiao'],
    prata: Math.max(0, num(o.prata, 0)),
    saude: num(o.saude, 1),
    saudeMax: 0,
    desgaste: Math.max(0, num(o.desgaste, 0)),
    corrupcao: Math.max(0, num(o.corrupcao, 0)),
    marcas: Array.isArray(o.marcas) ? (o.marcas.filter((x) => typeof x === 'string') as string[]) : [],
    quando: lerNumeros(o.quando, 0, 1e7),
    alcunha: typeof o.alcunha === 'string' && alcunhaPorId(o.alcunha) ? o.alcunha : null,
    reputacao: lerReputacao(o.reputacao),
    diario: Array.isArray(o.diario) ? (o.diario.filter((x) => typeof x === 'string') as string[]).slice(0, 40) : [],
    npcs: lerNumeros(o.npcs, -20, 20),
    seita: typeof o.seita === 'string' ? o.seita : null,
    eventosVistos: Array.isArray(o.eventosVistos) ? (o.eventosVistos.filter((x) => typeof x === 'string') as string[]) : [],
    eventoPendente: typeof o.eventoPendente === 'string' ? o.eventoPendente : null,
    vivo: o.vivo !== false,
    ...(o.causa === 'velhice' || o.causa === 'febre' || o.causa === 'ferimentos' || o.causa === 'combate' || o.causa === 'rompimento' || o.causa === 'final' ? { causa: o.causa } : {}),
    reino: Math.max(0, Math.min(5, Math.floor(num(o.reino, 0)))),
    qi: Math.max(0, num(o.qi, 0)),
    meridianos: Array.isArray(o.meridianos) && o.meridianos.length === 12 ? o.meridianos.map((m) => (m === 1 || m === 2 ? m : 0)) : Array(12).fill(0),
    tecnicas: Array.isArray(o.tecnicas) ? (o.tecnicas.filter((x) => typeof x === 'string') as string[]) : ['golpe-direto', 'guarda', 'respirar'],
    escolhaTecnica: Array.isArray(o.escolhaTecnica) ? (o.escolhaTecnica.filter((x) => typeof x === 'string') as string[]) : null,
    combate: o.combate && typeof o.combate === 'object' && 'jogador' in o.combate && 'inimigo' in o.combate ? normalizarCombate(o.combate as NonNullable<Estado['combate']>) : null,
    cena: null,
    vitorias: Math.max(0, Math.floor(num(o.vitorias, 0))),
    mundo: o.mundo && typeof o.mundo === 'object' && 'seitas' in o.mundo && 'rivais' in o.mundo ? (o.mundo as Estado['mundo']) : mundoInicial(312 + Math.floor(num(o.semana, 0) / 48)),
    memorias: o.memorias && typeof o.memorias === 'object' ? (o.memorias as Estado['memorias']) : {},
    agenda: Array.isArray(o.agenda) ? (o.agenda as Estado['agenda']).filter((x) => x && typeof x.ano === 'number' && typeof x.id === 'string') : [],
    ...(typeof o.final === 'string' ? { final: o.final } : {}),
    rng: { semente: num((o.rng as { semente?: unknown } | undefined)?.semente, 1) >>> 0 },
  };
  s.saudeMax = calcularSaudeMax(s);
  s.saude = Math.min(s.saude, s.saudeMax);
  // saves de antes da alcunha (v5) ganham o nome que já mereciam, sem aviso nem linha no diário
  if (versao < 6 && s.vivo && !s.alcunha) atualizarAlcunha(s, true);
  return s;
}

function lerNumeros(v: unknown, min: number, max: number): Record<string, number> {
  const r: Record<string, number> = {};
  if (!v || typeof v !== 'object') return r;
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
    if (typeof x === 'number' && Number.isFinite(x)) r[k] = Math.max(min, Math.min(max, x));
  }
  return r;
}

function lerReputacao(v: unknown): Estado['reputacao'] {
  const r: Estado['reputacao'] = {};
  if (!v || typeof v !== 'object') return r;
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
    if (k in REGIOES && typeof x === 'number' && Number.isFinite(x)) r[k as keyof typeof REGIOES] = Math.max(0, Math.min(50, x));
  }
  return r;
}

export function salvar(arm: Armazem, s: Estado): boolean {
  try {
    arm.setItem(CHAVE_SAVE, serializar(s));
    return true;
  } catch {
    return false;
  }
}

export function carregar(arm: Armazem): Estado | null {
  try {
    return desserializar(arm.getItem(CHAVE_SAVE));
  } catch {
    return null;
  }
}

export function apagar(arm: Armazem): void {
  try {
    arm.removeItem(CHAVE_SAVE);
  } catch {
    /* sem armazenamento: nada a apagar */
  }
}
