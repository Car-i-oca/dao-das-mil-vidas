/** Gerador determinístico (mulberry32). O estado cabe num número e vai no save. */
export interface Rng {
  semente: number;
}

export function novoRng(semente: number): Rng {
  return { semente: semente >>> 0 };
}

/** Número em [0, 1). Avança o estado do gerador. */
export function aleatorio(r: Rng): number {
  r.semente = (r.semente + 0x6d2b79f5) >>> 0;
  let t = r.semente;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function inteiro(r: Rng, min: number, max: number): number {
  return min + Math.floor(aleatorio(r) * (max - min + 1));
}

export function chance(r: Rng, p: number): boolean {
  return aleatorio(r) < p;
}

export function escolher<T>(r: Rng, lista: readonly T[]): T {
  return lista[Math.floor(aleatorio(r) * lista.length)];
}
