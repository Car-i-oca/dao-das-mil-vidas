export type Arma = 'espada' | 'lanca' | 'punho' | 'agulhas' | 'nenhuma';

export interface Aparencia {
  roupa: number;
  faixa: number;
  cabelo: number;
  pele: number;
  arma: Arma;
  besta: boolean;
  escala: number;
  /** Modelo 3D do pacote KayKit (opcional); sem ele, o personagem procedural. */
  modelo?: string;
  /** Traço de manhwa: o mesmo modelo, com cabeça menor, rabo de cavalo, sombra de dois tons e contorno mais grosso. */
  estilo?: 'manhwa';
}

/** Modelo 3D (pacote KayKit) de cada caminho. */
const MODELO_DA_TRILHA: Record<string, string> = { lamina: 'cavaleiro', punho: 'barbaro', lua: 'mago', vento: 'encapuzado', andarilho: 'ladino' };

/** Aparência a partir da trilha (cores e arma de cada caminho). */
export function aparenciaDaTrilha(trilha: string, cabelo = 0x15121a): Aparencia {
  const base = { cabelo, pele: 0xf1c9a5, besta: false, escala: 1, modelo: MODELO_DA_TRILHA[trilha] ?? 'ladino', estilo: 'manhwa' as const };
  switch (trilha) {
    case 'lamina':
      return { ...base, roupa: 0x9aa0ab, faixa: 0x3a5f8f, arma: 'espada' };
    case 'punho':
      return { ...base, roupa: 0xc9a227, faixa: 0x7a3b1e, arma: 'punho' };
    case 'lua':
      return { ...base, roupa: 0x3b2a4f, faixa: 0xc77dff, arma: 'agulhas' };
    case 'vento':
      return { ...base, roupa: 0x8a5a3a, faixa: 0xd94f2b, arma: 'lanca' };
    default:
      return { ...base, roupa: 0x1f2a44, faixa: 0x9fe6a0, arma: 'nenhuma' };
  }
}
