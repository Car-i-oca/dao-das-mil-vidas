import type { RegiaoId } from './regioes';

export type Atributo = 'corpo' | 'fluxo' | 'mente' | 'presenca';

export const NOME_ATRIBUTO: Record<Atributo, string> = {
  corpo: 'Corpo',
  fluxo: 'Fluxo',
  mente: 'Mente',
  presenca: 'Presença',
};

/** Modificadores que talentos e defeitos aplicam às ações. 1 = neutro. */
export interface Mods {
  treinoCorpo: number;
  treinoFluxo: number;
  treinoMente: number;
  salario: number;
  viagem: number;
  achado: number;
  lacos: number;
  corrupcao: number;
  perigo: number;
  /** Viagens de barco (de/para o Cais) custam o dobro. */
  medoAgua: boolean;
}

export const MODS_NEUTROS: Mods = {
  treinoCorpo: 1,
  treinoFluxo: 1,
  treinoMente: 1,
  salario: 1,
  viagem: 1,
  achado: 1,
  lacos: 1,
  corrupcao: 1,
  perigo: 1,
  medoAgua: false,
};

export interface Origem {
  id: string;
  nome: string;
  texto: string;
  regiao: RegiaoId;
  prata: number;
  atributos: Partial<Record<Atributo, number>>;
  corrupcao?: number;
  mods?: Partial<Mods>;
  /** Marca narrativa lida por eventos (ex.: conhece o rival). */
  marca: string;
}

export interface Traco {
  id: string;
  nome: string;
  texto: string;
  atributos?: Partial<Record<Atributo, number>>;
  corrupcao?: number;
  mods?: Partial<Mods>;
}

export const ORIGENS: Origem[] = [
  {
    id: 'arrozeiro',
    nome: 'Filho dos arrozais',
    texto: 'Cresceu com água até os joelhos e costas queimadas de sol. Aguenta qualquer trabalho.',
    regiao: 'baixio',
    prata: 5,
    atributos: { corpo: 2 },
    mods: { salario: 1.5 },
    marca: 'origem-arrozeiro',
  },
  {
    id: 'canais',
    nome: 'Órfão dos canais',
    texto: 'Dormia debaixo das palafitas com Cha Eun-ho, órfão como você. Aprendeu a achar o que os outros perdem.',
    regiao: 'baixio',
    prata: 1,
    atributos: { mente: 1, presenca: 1 },
    mods: { achado: 1.4 },
    marca: 'conhece-eun-ho',
  },
  {
    id: 'boticario',
    nome: 'Aprendiz da boticária',
    texto: 'Moía raízes para a velha Gong, que respira de um jeito estranho e esconde uma espada debaixo do assoalho.',
    regiao: 'baixio',
    prata: 3,
    atributos: { fluxo: 2 },
    mods: { corrupcao: 0.8 },
    marca: 'aprendiz-gong',
  },
  {
    id: 'mercador',
    nome: 'Caçula de mercador',
    texto: 'A família vende tecido em Yeonseong e deve dinheiro ao Clã Mok. Aprendeu cedo a contar e a sorrir.',
    regiao: 'yeonseong',
    prata: 40,
    atributos: { presenca: 2, corpo: -1 },
    mods: { lacos: 1.25 },
    marca: 'divida-mok',
  },
  {
    id: 'estepe',
    nome: 'Cria da Estepe',
    texto: 'Cria de um cavaleiro do Sétimo Vento que não voltou da última guerra. Monta antes de andar.',
    regiao: 'estepe',
    prata: 8,
    atributos: { corpo: 2, presenca: 1, mente: -1 },
    mods: { viagem: 0.8 },
    marca: 'sangue-sete-ventos',
  },
];

export const TALENTOS: Traco[] = [
  { id: 'ossos-ferro', nome: 'Ossos de Ferro', texto: 'Treino do corpo rende 50% a mais.', mods: { treinoCorpo: 1.5 } },
  { id: 'meridianos-largos', nome: 'Meridianos Largos', texto: 'Treino de fluxo rende 50% a mais.', mods: { treinoFluxo: 1.5 } },
  { id: 'memoria-pedra', nome: 'Memória de Pedra', texto: 'Mente +2 e estudo rende 30% a mais.', atributos: { mente: 2 }, mods: { treinoMente: 1.3 } },
  { id: 'passo-leve', nome: 'Passo Leve', texto: 'Viagens levam 40% menos tempo.', mods: { viagem: 0.6 } },
  { id: 'olhos-garca', nome: 'Olhos de Garça', texto: 'Explorar acha algo com o dobro de frequência.', mods: { achado: 2 } },
  { id: 'lingua-seda', nome: 'Língua de Seda', texto: 'Presença +1 e laços crescem 60% mais rápido.', atributos: { presenca: 1 }, mods: { lacos: 1.6 } },
  { id: 'sangue-frio', nome: 'Sangue Frio', texto: 'O Qi selvagem deixa metade da corrupção.', mods: { corrupcao: 0.5 } },
  { id: 'faro-perigo', nome: 'Faro para o Perigo', texto: 'Ao explorar, encontra perigo com metade da frequência.', mods: { perigo: 0.5 } },
];

export const DEFEITOS: Traco[] = [
  { id: 'pulmao-fraco', nome: 'Pulmão Fraco', texto: 'Treino do corpo rende 40% a menos.', mods: { treinoCorpo: 0.6 } },
  { id: 'meridiano-torto', nome: 'Meridiano Torto', texto: 'Treino de fluxo rende 40% a menos.', mods: { treinoFluxo: 0.6 } },
  { id: 'fama-ladrao', nome: 'Fama de Ladrão', texto: 'Laços crescem pela metade da velocidade.', mods: { lacos: 0.5 } },
  { id: 'febre-herdada', nome: 'Febre Herdada', texto: 'Nasce com 20 de corrupção nos meridianos.', corrupcao: 20 },
  { id: 'medo-agua', nome: 'Medo de Água', texto: 'Viagens de barco, de ou para o Cais, levam o dobro do tempo.', mods: { medoAgua: true } },
  { id: 'azarado', nome: 'Estrela Torta', texto: 'Explorar acha algo 40% menos vezes e encontra perigo com 50% mais frequência.', mods: { achado: 0.6, perigo: 1.5 } },
];
