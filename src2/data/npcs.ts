export interface Npc {
  id: string;
  nome: string;
  papel: string;
}

export const NPCS: Npc[] = [
  { id: 'eun-ho', nome: 'Cha Eun-ho', papel: 'Órfão do Baixio, prodígio e rival' },
  { id: 'gong', nome: 'Gong Bi-ryeo', papel: 'Boticária do Baixio, ex-anciã da Lâmina Serena' },
  { id: 'harin', nome: 'Mok Ha-rin', papel: 'Herdeira do Clã Mok' },
  { id: 'pyo', nome: 'Pyo Dal-su', papel: 'Chefe dos Remadores do Cais' },
  { id: 'abade', nome: 'O Abade Sem Sombra', papel: 'Abade da Lamparina Fria' },
  { id: 'yeom', nome: 'Yeom Sa-hyeon', papel: 'Mestre-chefe da Lâmina Serena' },
  { id: 'tae', nome: 'Tae Ma-seok', papel: 'Khan dos Cavaleiros do Sétimo Vento' },
  { id: 'dok', nome: 'Dok Gu-ryong', papel: 'Patriarca da Lua Afogada' },
];

/** Pronomes de quem o jogador conhece (para montar frases). */
const FEMININAS = new Set(['gong', 'harin', 'dam-bi', 'bo-ri']);
export const ehFeminina = (id: string) => FEMININAS.has(id);
export const ele = (id: string) => (ehFeminina(id) ? 'ela' : 'ele');
export const oa = (id: string) => (ehFeminina(id) ? 'a' : 'o');

export function humorDe(afeicao: number): string {
  if (afeicao <= -12) return 'Inimigo jurado';
  if (afeicao <= -4) return 'Hostil';
  if (afeicao < 4) return 'Indiferente';
  if (afeicao < 12) return 'Amigo';
  return 'Leal até a morte';
}
