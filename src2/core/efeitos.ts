import type { Atributo } from '../data/personagem';
import type { RegiaoId } from '../data/regioes';
import { calcularSaudeMax, modsDe, type Estado } from './estado';
import { aleatorio } from './rng';

/** Guarda uma lembrança do que o jogador fez com alguém (até 6 por pessoa). */
export function lembrar(s: Estado, npc: string, texto: string): void {
  const l = (s.memorias[npc] ??= []);
  l.unshift(texto);
  if (l.length > 6) l.length = 6;
}

/** Encerra a vida por um dos finais da história. */
export function terminar(s: Estado, final: string): void {
  s.final = final;
  s.vivo = false;
  s.causa = 'final';
}

export const tem = (s: Estado, marca: string) => s.marcas.includes(marca);

export function marcar(s: Estado, marca: string): void {
  if (tem(s, marca)) return;
  s.marcas.push(marca);
  s.quando[marca] = s.semana;
}

/** A marca existe e foi feita há pelo menos `anos` anos (marcas de saves antigos contam como antigas). */
export function faz(s: Estado, marca: string, anos: number): boolean {
  if (!tem(s, marca)) return false;
  const q = s.quando?.[marca];
  return q === undefined || s.semana - q >= anos * 48;
}

export function afeicao(s: Estado, npc: string, delta: number): void {
  const m = delta > 0 ? modsDe(s).lacos : 1;
  s.npcs[npc] = Math.max(-20, Math.min(20, Math.round(((s.npcs[npc] ?? 0) + delta * m) * 10) / 10));
}

export function reputacao(s: Estado, regiao: RegiaoId, delta: number): void {
  s.reputacao[regiao] = Math.max(0, Math.min(50, (s.reputacao[regiao] ?? 0) + delta));
}

export function atributo(s: Estado, a: Atributo, delta: number): void {
  s.atributos[a] = Math.max(1, Math.round((s.atributos[a] + delta) * 100) / 100);
  if (a === 'corpo') s.saudeMax = calcularSaudeMax(s);
}

/**
 * Quanto de corrupção entra de fato: base × modificador, com a fração sorteada
 * (3 × 0,85 = 2,55 vira 3 em 55% das vezes e 2 no resto), para que modificadores
 * pequenos como os de alcunha e de talento pesem também nas doses pequenas.
 */
export function doseCorrupcao(s: Estado, base: number): number {
  const x = base * modsDe(s).corrupcao;
  const inteiro = Math.floor(x);
  return inteiro + (aleatorio(s.rng) < x - inteiro ? 1 : 0);
}

/** Corrupção do Qi selvagem passa pelo modificador (Sangue Frio, Aprendiz da boticária...). */
export function corromper(s: Estado, base: number): number {
  const c = doseCorrupcao(s, base);
  s.corrupcao += c;
  return c;
}

export function ferir(s: Estado, dano: number): void {
  s.saude = Math.max(0, s.saude - dano);
}

/** Teste de atributo: soma dos atributos + sorte (0–4) contra a dificuldade. */
export function teste(s: Estado, attrs: Atributo[], dificuldade: number): boolean {
  const total = attrs.reduce((t, a) => t + s.atributos[a], 0) + aleatorio(s.rng) * 4;
  return total >= dificuldade;
}
