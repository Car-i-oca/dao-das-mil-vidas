/**
 * Rostos desenhados em SVG, no traço de tinta do jogo: cada pessoa nomeada tem o seu,
 * escrito à mão (cabelo, olhos, marcas, idade, roupa), para ninguém parecer com ninguém.
 */
type Penteado = 'rabo' | 'coque' | 'longo' | 'careca' | 'trancas' | 'curto' | 'solto' | 'tranca' | 'raspado';
type Olhos = 'fino' | 'redondo' | 'cansado' | 'fechado' | 'duro' | 'meio';
type Boca = 'reta' | 'sorriso' | 'torta' | 'seria';
type Extra = 'faixa' | 'grampo' | 'agulhas' | 'cicatriz' | 'cicatriz-olho' | 'veu' | 'fuligem' | 'pele-gola' | 'brinco' | 'chapeu' | 'pintas-roxas';

interface Rosto {
  pele: string;
  cabelo: string;
  penteado: Penteado;
  olhos: Olhos;
  sobrancelha: 'reta' | 'arqueada' | 'grossa' | 'fina';
  boca: Boca;
  barba?: 'bigode' | 'cavanhaque' | 'longa' | 'curta';
  rugas?: 0 | 1 | 2;
  extras?: Extra[];
  roupa: string;
  fundo: string;
  /** Rosto mais largo (gente de ombro e martelo) ou mais fino. */
  largura?: number;
}

const ROSTOS: Record<string, Rosto> = {
  'eun-ho': { pele: '#f0c9a0', cabelo: '#16131c', penteado: 'rabo', olhos: 'duro', sobrancelha: 'reta', boca: 'reta', roupa: '#1c2a4a', fundo: '#bfe3ff', extras: ['faixa'], largura: 0.95 },
  gong: { pele: '#e8c19a', cabelo: '#b9b4ad', penteado: 'coque', olhos: 'cansado', sobrancelha: 'fina', boca: 'sorriso', rugas: 2, roupa: '#5d6b5a', fundo: '#d9cfb8', extras: ['grampo'] },
  harin: { pele: '#f6d6b4', cabelo: '#1d1418', penteado: 'longo', olhos: 'fino', sobrancelha: 'arqueada', boca: 'torta', roupa: '#7a1f2b', fundo: '#f0c96a', extras: ['grampo', 'brinco'], largura: 0.92 },
  pyo: { pele: '#b98257', cabelo: '#3a3030', penteado: 'careca', olhos: 'meio', sobrancelha: 'grossa', boca: 'torta', barba: 'bigode', rugas: 2, roupa: '#4a5a6a', fundo: '#9fc3d6', extras: ['cicatriz', 'chapeu'] },
  abade: { pele: '#e9cfae', cabelo: '#efeae2', penteado: 'raspado', olhos: 'fechado', sobrancelha: 'fina', boca: 'seria', barba: 'longa', rugas: 2, roupa: '#c98a2c', fundo: '#fff1b8' },
  yeom: { pele: '#ecd0b0', cabelo: '#5a5a62', penteado: 'coque', olhos: 'cansado', sobrancelha: 'reta', boca: 'seria', barba: 'cavanhaque', rugas: 2, roupa: '#dfe4e8', fundo: '#c7d6e3', largura: 0.96 },
  khan: { pele: '#b77b4e', cabelo: '#2b2120', penteado: 'trancas', olhos: 'duro', sobrancelha: 'grossa', boca: 'seria', barba: 'curta', rugas: 1, roupa: '#8a5a3a', fundo: '#ff9a5c', extras: ['pele-gola', 'cicatriz-olho'], largura: 1.08 },
  dok: { pele: '#e4d4dc', cabelo: '#2a1c33', penteado: 'solto', olhos: 'fino', sobrancelha: 'fina', boca: 'sorriso', rugas: 1, roupa: '#3b2a4f', fundo: '#c77dff', extras: ['pintas-roxas'], largura: 0.9 },
  'jin-sol': { pele: '#efcaa8', cabelo: '#2a2222', penteado: 'tranca', olhos: 'redondo', sobrancelha: 'reta', boca: 'seria', roupa: '#6b6a66', fundo: '#c9c2b6', extras: ['veu'] },
  'gi-tae': { pele: '#c08a62', cabelo: '#1a1616', penteado: 'curto', olhos: 'meio', sobrancelha: 'grossa', boca: 'reta', barba: 'curta', rugas: 1, roupa: '#3d3a38', fundo: '#e0844a', extras: ['fuligem', 'faixa', 'cicatriz'], largura: 1.12 },
  'ye-rin': { pele: '#ebcfb2', cabelo: '#a7a2a8', penteado: 'coque', olhos: 'redondo', sobrancelha: 'fina', boca: 'reta', rugas: 1, roupa: '#2f5a6e', fundo: '#a9d8e6', extras: ['agulhas'] },
  'ji-hu': { pele: '#e8cdbb', cabelo: '#2e2238', penteado: 'solto', olhos: 'duro', sobrancelha: 'arqueada', boca: 'torta', roupa: '#3b2a4f', fundo: '#b48ad6', extras: ['brinco'], largura: 0.94 },
  'dam-bi': { pele: '#f1d0ac', cabelo: '#16131c', penteado: 'raspado', olhos: 'redondo', sobrancelha: 'reta', boca: 'sorriso', roupa: '#c9a227', fundo: '#fff1b8', largura: 0.9 },
  'hwi-gang': { pele: '#c48d5f', cabelo: '#201a18', penteado: 'trancas', olhos: 'fino', sobrancelha: 'grossa', boca: 'sorriso', roupa: '#8a5a3a', fundo: '#ffb380', extras: ['pele-gola'] },
  'bo-ri': { pele: '#d9a57c', cabelo: '#3b2a20', penteado: 'rabo', olhos: 'redondo', sobrancelha: 'arqueada', boca: 'torta', roupa: '#2f5a46', fundo: '#9fe6a0', extras: ['faixa'], largura: 0.9 },
};

export const temRosto = (id: string) => id in ROSTOS;

const T = '#15121a';

function cabeloAtras(r: Rosto, w: number): string {
  const c = r.cabelo;
  switch (r.penteado) {
    case 'longo':
      return `<path d="M${32 - 15 * w} 22 Q${32 - 17 * w} 52 ${32 - 12 * w} 60 L${32 + 12 * w} 60 Q${32 + 17 * w} 52 ${32 + 15 * w} 22 Z" fill="${c}" stroke="${T}" stroke-width="2"/>`;
    case 'solto':
      return `<path d="M${32 - 15 * w} 20 Q${32 - 19 * w} 44 ${32 - 16 * w} 56 L${32 - 9 * w} 50 L${32 + 9 * w} 50 L${32 + 16 * w} 56 Q${32 + 19 * w} 44 ${32 + 15 * w} 20 Z" fill="${c}" stroke="${T}" stroke-width="2"/>`;
    case 'tranca':
      return `<path d="M${32 + 12 * w} 30 q6 8 3 16 q-2 6 2 12" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/><path d="M${32 + 12 * w} 30 q6 8 3 16 q-2 6 2 12" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    case 'trancas':
      return [-1, 1]
        .map((l) => `<path d="M${32 + l * 13 * w} 30 l${l * 2} 22" stroke="${T}" stroke-width="6" stroke-linecap="round"/><path d="M${32 + l * 13 * w} 30 l${l * 2} 22" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 2"/>`)
        .join('');
    case 'rabo':
      return `<path d="M32 9 q16 -4 18 10 q1 8 -4 14" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"/><path d="M32 9 q16 -4 18 10 q1 8 -4 14" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
    default:
      return '';
  }
}

function cabeloFrente(r: Rosto, w: number): string {
  const c = r.cabelo;
  const l = 32 - 14 * w;
  const d = 32 + 14 * w;
  switch (r.penteado) {
    case 'careca':
      return `<path d="M${l + 1} 26 q-1 -4 1 -6 M${d - 1} 26 q1 -4 -1 -6" stroke="${c}" stroke-width="3" fill="none"/>`;
    case 'raspado':
      return `<path d="M${l} 24 Q32 6 ${d} 24" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="1 2" opacity=".8"/>`;
    case 'coque':
      return `<circle cx="32" cy="8" r="7" fill="${c}" stroke="${T}" stroke-width="2"/><path d="M${l} 26 Q${l - 1} 10 32 9 Q${d + 1} 10 ${d} 26 Q${d - 4} 16 32 15 Q${l + 4} 16 ${l} 26 Z" fill="${c}" stroke="${T}" stroke-width="2"/>`;
    case 'curto':
      return `<path d="M${l - 1} 26 Q${l} 9 32 9 Q${d} 9 ${d + 1} 26 L${d - 3} 18 L${d - 8} 20 L32 16 L${l + 8} 20 L${l + 3} 18 Z" fill="${c}" stroke="${T}" stroke-width="2" stroke-linejoin="round"/>`;
    case 'rabo':
      return `<path d="M${l - 1} 27 Q${l - 1} 9 32 9 Q${d + 1} 9 ${d + 1} 27 Q${d - 2} 17 32 17 L${l + 9} 24 L${l + 6} 18 Z" fill="${c}" stroke="${T}" stroke-width="2" stroke-linejoin="round"/>`;
    case 'trancas':
      return `<path d="M${l - 1} 28 Q${l - 2} 9 32 9 Q${d + 2} 9 ${d + 1} 28 Q${d - 3} 17 32 18 Q${l + 3} 17 ${l - 1} 28 Z" fill="${c}" stroke="${T}" stroke-width="2"/>`;
    default:
      // longo, solto, tranca: risca no meio e franja caindo dos lados
      return `<path d="M${l - 1} 30 Q${l - 2} 8 32 9 Q${d + 2} 8 ${d + 1} 30 Q${d - 2} 18 33 15 Q34 22 32 15 Q${l + 4} 17 ${l - 1} 30 Z" fill="${c}" stroke="${T}" stroke-width="2" stroke-linejoin="round"/>`;
  }
}

function olho(x: number, tipo: Olhos, lado: 1 | -1): string {
  const y = 31;
  switch (tipo) {
    case 'fechado':
      return `<path d="M${x - 4} ${y} q4 3 8 0" stroke="${T}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    case 'fino':
      return `<path d="M${x - 4} ${y + 1} q4 -3 8 ${-1 * lado}" stroke="${T}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="${x + lado * 0.5}" cy="${y}" r="1.2" fill="${T}"/>`;
    case 'cansado':
      return `<path d="M${x - 4} ${y} q4 -2 8 0" stroke="${T}" stroke-width="2" fill="none"/><circle cx="${x}" cy="${y + 0.6}" r="1.6" fill="${T}"/><path d="M${x - 3} ${y + 3} q3 1.5 6 0" stroke="${T}" stroke-width="1" fill="none" opacity=".6"/>`;
    case 'duro':
      return `<path d="M${x - 4} ${y - 1 + lado} L${x + 4} ${y - 1 - lado}" stroke="${T}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${x}" cy="${y + 1}" r="1.8" fill="${T}"/><circle cx="${x + 0.6}" cy="${y + 0.4}" r=".6" fill="#fff"/>`;
    case 'meio':
      return `<path d="M${x - 4} ${y} h8" stroke="${T}" stroke-width="2.4" stroke-linecap="round"/><path d="M${x - 3} ${y + 0.5} q3 3 6 0" fill="${T}"/>`;
    default:
      return `<ellipse cx="${x}" cy="${y}" rx="3" ry="3.4" fill="${T}"/><circle cx="${x + 1}" cy="${y - 1.2}" r="1" fill="#fff"/>`;
  }
}

function sobrancelha(x: number, tipo: Rosto['sobrancelha'], lado: 1 | -1, cor: string): string {
  const y = 25;
  const larg = tipo === 'grossa' ? 3.2 : tipo === 'fina' ? 1.4 : 2.2;
  const d =
    tipo === 'arqueada' ? `M${x - 4} ${y + 1} q4 -4 8 0` : tipo === 'grossa' ? `M${x - 4 * lado} ${y - 1} L${x + 4 * lado} ${y + 1}` : `M${x - 4} ${y} h8`;
  return `<path d="${d}" stroke="${cor === '#efeae2' || cor === '#b9b4ad' || cor === '#a7a2a8' ? '#6d6870' : T}" stroke-width="${larg}" fill="none" stroke-linecap="round"/>`;
}

function boca(tipo: Boca): string {
  const y = 44;
  switch (tipo) {
    case 'sorriso':
      return `<path d="M28 ${y - 1} q4 3.5 8 0" stroke="${T}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    case 'torta':
      return `<path d="M28.5 ${y} q4 1 7 -2" stroke="${T}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    case 'seria':
      return `<path d="M28.5 ${y + 1} q3.5 -1.5 7 0" stroke="${T}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    default:
      return `<path d="M29 ${y} h6" stroke="${T}" stroke-width="2" stroke-linecap="round"/>`;
  }
}

function barba(r: Rosto, w: number): string {
  const c = r.cabelo;
  switch (r.barba) {
    case 'bigode':
      return `<path d="M25 41 q4 -3 7 -1 q3 -2 7 1 q-3 3 -7 1 q-4 2 -7 -1 Z" fill="${c}" stroke="${T}" stroke-width="1.5"/>`;
    case 'cavanhaque':
      return `<path d="M29 47 q3 6 6 0" fill="${c}" stroke="${T}" stroke-width="1.5"/>`;
    case 'longa':
      return `<path d="M${32 - 9 * w} 40 Q32 66 ${32 + 9 * w} 40 Q32 47 ${32 - 9 * w} 40 Z" fill="${c}" stroke="${T}" stroke-width="1.8"/><path d="M27 41 q5 -3 10 0" fill="none" stroke="${c}" stroke-width="2.6"/>`;
    case 'curta':
      return `<path d="M${32 - 12 * w} 36 Q${32 - 11 * w} 52 32 53 Q${32 + 11 * w} 52 ${32 + 12 * w} 36 Q${32 + 6 * w} 47 32 47 Q${32 - 6 * w} 47 ${32 - 12 * w} 36 Z" fill="${c}" stroke="${T}" stroke-width="1.6" opacity=".95"/>`;
    default:
      return '';
  }
}

function extras(r: Rosto, w: number): string {
  const l = 32 - 14 * w;
  const d = 32 + 14 * w;
  return (r.extras ?? [])
    .map((e) => {
      switch (e) {
        case 'faixa':
          return `<path d="M${l - 1} 21 Q32 16 ${d + 1} 21" stroke="${T}" stroke-width="5" fill="none"/><path d="M${l - 1} 21 Q32 16 ${d + 1} 21" stroke="#b3262e" stroke-width="3" fill="none"/><path d="M${d} 21 l6 4 M${d} 21 l5 7" stroke="#b3262e" stroke-width="2"/>`;
        case 'grampo':
          return `<path d="M${d - 6} 12 l12 -6" stroke="${T}" stroke-width="3.4" stroke-linecap="round"/><path d="M${d - 6} 12 l12 -6" stroke="#d9a441" stroke-width="1.8" stroke-linecap="round"/><circle cx="${d + 6}" cy="6" r="2.2" fill="#d9a441" stroke="${T}" stroke-width="1"/>`;
        case 'agulhas':
          return [0, 1, 2].map((i) => `<path d="M${26 + i * 5} 9 l${-3 + i * 3} -8" stroke="#dfe6ea" stroke-width="1.4"/><circle cx="${23 + i * 8}" cy="1.5" r="1" fill="#dfe6ea"/>`).join('');
        case 'cicatriz':
          return `<path d="M${d - 8} 33 l5 8 M${d - 7} 35 l2 -1 M${d - 5.5} 38 l2 -1" stroke="#8c3b3b" stroke-width="1.4" stroke-linecap="round"/>`;
        case 'cicatriz-olho':
          return `<path d="M${32 - 9 * w} 24 l3 14" stroke="#8c3b3b" stroke-width="1.6" stroke-linecap="round"/>`;
        case 'veu':
          return `<path d="M${l} 36 Q32 33 ${d} 36 L${d - 1} 52 Q32 58 ${l + 1} 52 Z" fill="#d9d3c7" stroke="${T}" stroke-width="2"/><path d="M${l + 3} 42 Q32 40 ${d - 3} 42 M${l + 3} 47 Q32 45 ${d - 3} 47" stroke="#a9a195" stroke-width="1" fill="none"/>`;
        case 'fuligem':
          return `<path d="M${l + 4} 37 q3 1 5 -1 M${d - 9} 38 q3 -1 5 1 M30 22 q2 1 4 0" stroke="#4a4440" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>`;
        case 'pele-gola':
          return `<path d="M10 60 Q14 50 22 52 Q26 48 32 52 Q38 48 42 52 Q50 50 54 60 Z" fill="#9b7a55" stroke="${T}" stroke-width="2"/><path d="M16 56 l2 -2 M24 53 l1 -2 M40 53 l-1 -2 M48 56 l-2 -2" stroke="${T}" stroke-width="1"/>`;
        case 'brinco':
          return `<circle cx="${l - 0.5}" cy="39" r="1.8" fill="#d9a441" stroke="${T}" stroke-width="1"/>`;
        case 'chapeu':
          return `<path d="M4 18 L32 4 L60 18 Q32 22 4 18 Z" fill="#c8a867" stroke="${T}" stroke-width="2" stroke-linejoin="round"/><path d="M14 15 L32 6 L50 15" stroke="#9c7f45" stroke-width="1" fill="none"/>`;
        case 'pintas-roxas':
          return `<path d="M${l + 3} 35 l2 1 M${l + 5} 38 l2 0 M${d - 6} 35 l-2 1" stroke="#9b4fd1" stroke-width="1.6" stroke-linecap="round"/><path d="M27 31 q-1 6 -4 8" stroke="#9b4fd1" stroke-width="1" fill="none" opacity=".7"/>`;
        default:
          return '';
      }
    })
    .join('');
}

function rugas(n: number, w: number): string {
  if (!n) return '';
  const l = 32 - 14 * w;
  const d = 32 + 14 * w;
  const base = `<path d="M${l + 2} 33 l3 1 M${d - 2} 33 l-3 1" stroke="${T}" stroke-width="1" opacity=".5"/>`;
  return n === 1 ? base : `${base}<path d="M27 20 q5 -1.5 10 0 M${l + 6} 41 q-1 3 1 5 M${d - 6} 41 q1 3 -1 5" stroke="${T}" stroke-width="1" fill="none" opacity=".5"/>`;
}

/** SVG do rosto de alguém (id de NPC ou rival), ou '' se a pessoa não tem rosto desenhado. */
export function retrato(id: string, classe = 'rosto'): string {
  const r = ROSTOS[id];
  if (!r) return '';
  const w = r.largura ?? 1;
  const l = 32 - 14 * w;
  const d = 32 + 14 * w;
  const pescoco = `<path d="M26 46 L26 54 L38 54 L38 46 Z" fill="${r.pele}" stroke="${T}" stroke-width="2"/>`;
  const roupa = `<path d="M6 64 Q8 52 24 51 L32 58 L40 51 Q56 52 58 64 Z" fill="${r.roupa}" stroke="${T}" stroke-width="2" stroke-linejoin="round"/><path d="M24 51 L32 64 L40 51" fill="none" stroke="${T}" stroke-width="2"/>`;
  const cabeca = `<path d="M${l} 24 Q${l} 10 32 10 Q${d} 10 ${d} 24 L${d} 34 Q${d - 2} 46 32 50 Q${l + 2} 46 ${l} 34 Z" fill="${r.pele}" stroke="${T}" stroke-width="2.2" stroke-linejoin="round"/>`;
  const orelhas = `<path d="M${l} 29 q-4 1 -2 6 q1 2 2 1 M${d} 29 q4 1 2 6 q-1 2 -2 1" fill="${r.pele}" stroke="${T}" stroke-width="1.8"/>`;
  const nariz = `<path d="M32 33 l-1.5 5 h2.5" stroke="${T}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".75"/>`;
  return `<svg class="${classe}" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${r.fundo}"/>${cabeloAtras(r, w)}${roupa}${pescoco}${orelhas}${cabeca}${rugas(r.rugas ?? 0, w)}${sobrancelha(32 - 6.5 * w, r.sobrancelha, -1, r.cabelo)}${sobrancelha(32 + 6.5 * w, r.sobrancelha, 1, r.cabelo)}${olho(32 - 6.5 * w, r.olhos, -1)}${olho(32 + 6.5 * w, r.olhos, 1)}${nariz}${barba(r, w)}${r.extras?.includes('veu') ? '' : boca(r.boca)}${cabeloFrente(r, w)}${extras(r, w)}</svg>`;
}

const NOMES_NO_TEXTO: [string, RegExp][] = [
  ['eun-ho', /Eun-ho/],
  ['gong', /\bGong\b|Bi-ryeo/],
  ['harin', /Ha-rin|\bHarin\b/],
  ['pyo', /\bPyo\b|Dal-su/],
  ['abade', /\bAbade\b/],
  ['yeom', /\bYeom\b|Sa-hyeon/],
  ['khan', /\bkhan\b|Ma-seok/i],
  ['dok', /\bDok\b|Gu-ryong/],
  ['jin-sol', /Jin-sol/],
  ['gi-tae', /Gi-tae/],
  ['ye-rin', /Ye-rin/],
  ['ji-hu', /Ji-hu/],
  ['dam-bi', /Dam-bi/],
  ['hwi-gang', /Hwi-gang/],
  ['bo-ri', /Bo-ri/],
];

/** Quem aparece na cena: o primeiro nome do título; se o título não tem, o primeiro do texto. */
export function quemNaCena(titulo: string, texto: string): string | null {
  for (const fonte of [titulo, texto]) {
    let melhor: { id: string; pos: number } | null = null;
    for (const [id, re] of NOMES_NO_TEXTO) {
      const m = re.exec(fonte);
      if (m && (!melhor || m.index < melhor.pos)) melhor = { id, pos: m.index };
    }
    if (melhor) return melhor.id;
  }
  return null;
}
