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
  /** Corpo adulto (pacotes Quaternius, CC0) montado por peças; tem prioridade sobre `modelo`. */
  adulto?: Adulto;
}

export interface Adulto {
  corpo: 'm' | 'f';
  roupa: 'campones' | 'patrulheiro';
  cabelo: 'longo' | 'coques' | 'repartido' | 'raspado';
  barba?: boolean;
  /** Fase da vida: muda o tamanho, a cabeça, o cabelo e a postura do mesmo corpo. */
  fase?: Fase;
}

export type Fase = 'crianca' | 'jovem' | 'adulto' | 'idoso';
/** Fase do corpo pela idade; a velhice chega mais tarde para quem cultiva (ver idadeVelhice). */
export function faseDaIdade(anos: number, velhice: number): Fase {
  if (anos < 13) return 'crianca';
  if (anos < 19) return 'jovem';
  if (anos >= velhice - 8) return 'idoso';
  return 'adulto';
}

/** Protótipo: corpo adulto de cada caminho. */
const ADULTO_DA_TRILHA: Record<string, Adulto> = {
  lamina: { corpo: 'm', roupa: 'campones', cabelo: 'longo' },
  punho: { corpo: 'm', roupa: 'campones', cabelo: 'raspado', barba: true },
  lua: { corpo: 'f', roupa: 'patrulheiro', cabelo: 'coques' },
  vento: { corpo: 'f', roupa: 'campones', cabelo: 'longo' },
  andarilho: { corpo: 'm', roupa: 'patrulheiro', cabelo: 'repartido' },
};

/** Modelo 3D (pacote KayKit) de cada caminho. */
const MODELO_DA_TRILHA: Record<string, string> = { lamina: 'cavaleiro', punho: 'barbaro', lua: 'mago', vento: 'encapuzado', andarilho: 'ladino' };

/** Aparência a partir da trilha (cores e arma de cada caminho). */
export function aparenciaDaTrilha(trilha: string, cabelo = 0x15121a, fase: Fase = 'adulto'): Aparencia {
  const base = { cabelo, pele: 0xf1c9a5, besta: false, escala: 1, modelo: MODELO_DA_TRILHA[trilha] ?? 'ladino', estilo: 'manhwa' as const, adulto: { ...(ADULTO_DA_TRILHA[trilha] ?? ADULTO_DA_TRILHA.andarilho), fase } };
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
