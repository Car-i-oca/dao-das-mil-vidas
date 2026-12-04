import { RIVAIS } from '../data/rivais';
import type { RegiaoId } from '../data/regioes';
import type { Estado } from './estado';
import { chance, escolher, inteiro } from './rng';

/** O mundo de Daeryun anda sozinho, ano a ano, enquanto o jogador vive. */
export interface EstadoSeita {
  poder: number;
  destruida: boolean;
}

export interface Rival {
  id: string;
  reino: number;
  vivo: boolean;
  causa?: string;
  /** Lutas contra o jogador. */
  vitorias: number;
  derrotas: number;
  regiao: RegiaoId;
  seita: string | null;
  /** Último ano em que cruzou com o jogador. */
  visto?: number;
}

export interface Noticia {
  ano: number;
  regiao: RegiaoId | 'todas';
  texto: string;
}

export interface Mundo {
  /** Largura da Fenda (0–100). Cresce todo ano; mais rápido quando o Culto está forte. */
  fenda: number;
  seitas: Record<string, EstadoSeita>;
  guerra: { a: string; b: string; anos: number } | null;
  /** O Sétimo Vento desceu sobre Yeonseong (arco 4). */
  invasao: { anos: number; resultado: null | 'repelida' | 'saque' | 'paz' } | null;
  rivais: Rival[];
  noticias: Noticia[];
  /** Último ano em que o jogador esteve em cada região. */
  visitas: Partial<Record<RegiaoId, number>>;
  anoSimulado: number;
}

export const NOME_SEITA: Record<string, string> = {
  'lamina-serena': 'a Seita da Lâmina Serena',
  'lamparina-fria': 'o Mosteiro da Lamparina Fria',
  'lua-afogada': 'o Culto da Lua Afogada',
  'setimo-vento': 'os Cavaleiros do Sétimo Vento',
  'cla-mok': 'o Clã Mok',
};

export function mundoInicial(ano: number): Mundo {
  return {
    fenda: 30,
    seitas: {
      'lamina-serena': { poder: 60, destruida: false },
      'lamparina-fria': { poder: 45, destruida: false },
      'lua-afogada': { poder: 50, destruida: false },
      'setimo-vento': { poder: 55, destruida: false },
      'cla-mok': { poder: 55, destruida: false },
    },
    guerra: null,
    invasao: null,
    rivais: RIVAIS.map((r) => ({ id: r.id, reino: 0, vivo: true, vitorias: 0, derrotas: 0, regiao: r.regiao, seita: r.seita })),
    noticias: [],
    visitas: {},
    anoSimulado: ano,
  };
}

function noticiar(m: Mundo, ano: number, regiao: Noticia['regiao'], texto: string): void {
  m.noticias.unshift({ ano, regiao, texto });
  if (m.noticias.length > 40) m.noticias.length = 40;
}

const SEDE: Record<string, RegiaoId> = { 'lamina-serena': 'ohak', 'lamparina-fria': 'lamparina', 'lua-afogada': 'bambuzal', 'setimo-vento': 'estepe', 'cla-mok': 'yeonseong' };

/** Um ano do mundo: rivais cultivam, seitas crescem e brigam, a Fenda alarga. */
export function simularAno(s: Estado, ano: number): void {
  const m = s.mundo;
  const idade = ano - s.anoInicial + 15;
  const ss = m.seitas;
  // A Fenda
  const culto = ss['lua-afogada'].destruida ? 0 : ss['lua-afogada'].poder;
  m.fenda = Math.min(100, m.fenda + 0.6 + culto / 80 + (s.marcas.includes('bebeu-lua') ? 0.3 : 0));
  if (Math.floor(m.fenda / 10) > Math.floor((m.fenda - 1.2) / 10) && m.fenda >= 50) noticiar(m, ano, 'margens', `A Fenda alargou de novo: já engoliu ${Math.floor(m.fenda / 10)} pontes de corda desde que você nasceu.`);
  // Seitas crescem devagar
  for (const [id, e] of Object.entries(ss)) {
    if (e.destruida) continue;
    e.poder = Math.max(0, Math.min(100, e.poder + inteiro(s.rng, -3, 4) + (s.seita === id ? 1 : 0)));
  }
  // Guerra entre a Lâmina Serena e a Lua Afogada
  if (!m.guerra && !ss['lamina-serena'].destruida && !ss['lua-afogada'].destruida && ss['lamina-serena'].poder >= 40 && ss['lua-afogada'].poder >= 40 && chance(s.rng, 0.12)) {
    m.guerra = { a: 'lamina-serena', b: 'lua-afogada', anos: 0 };
    noticiar(m, ano, 'todas', 'A Lâmina Serena declarou guerra ao Culto da Lua Afogada. Há fogo no Bambuzal Negro.');
  }
  if (m.guerra) {
    const g = m.guerra;
    g.anos += 1;
    const aJog = (s.seita === g.a ? 6 : 0) + (s.marcas.includes('inimigo-da-lua') ? 3 : 0);
    const bJog = (s.seita === g.b ? 6 : 0) + (s.marcas.includes('inimigo-da-lamina') ? 3 : 0);
    const delta = inteiro(s.rng, -8, 8) + Math.round((ss[g.a].poder - ss[g.b].poder) / 10) + aJog - bJog;
    ss[g.a].poder = Math.max(0, ss[g.a].poder + Math.min(0, delta) - 2);
    ss[g.b].poder = Math.max(0, ss[g.b].poder - Math.max(0, delta) - 2);
    if (g.anos >= 2 && chance(s.rng, 0.45)) {
      const perdeu = ss[g.a].poder < ss[g.b].poder ? g.a : g.b;
      const ganhou = perdeu === g.a ? g.b : g.a;
      ss[perdeu].poder = Math.max(0, ss[perdeu].poder - 20);
      noticiar(m, ano, 'todas', `A guerra acabou. ${cap(NOME_SEITA[ganhou])} venceu; ${NOME_SEITA[perdeu]} recolheu os mortos.`);
      m.guerra = null;
    }
  }
  // O Sétimo Vento desce quando está forte (arco 4)
  if (!m.invasao && !ss['setimo-vento'].destruida && ss['setimo-vento'].poder >= 62 && idade >= 20) {
    m.invasao = { anos: 0, resultado: null };
    noticiar(m, ano, 'todas', 'O inverno chegou cedo, e com ele o Sétimo Vento: os cavaleiros desceram sobre os campos de Yeonseong.');
    s.agenda.push({ ano, id: 'inverno-do-vento' });
  } else if (m.invasao && m.invasao.resultado === null) {
    m.invasao.anos += 1;
    if (m.invasao.anos >= 3) {
      const venceu = chance(s.rng, ss['setimo-vento'].poder / (ss['setimo-vento'].poder + ss['cla-mok'].poder + 10));
      m.invasao.resultado = venceu ? 'saque' : 'repelida';
      ss[venceu ? 'cla-mok' : 'setimo-vento'].poder -= 20;
      noticiar(m, ano, 'yeonseong', venceu ? 'Yeonseong foi saqueada. Metade do mercado de seda virou cinza.' : 'Os cavaleiros voltaram para a estepe, menos do que vieram.');
    }
  }
  // Quedas
  for (const [id, e] of Object.entries(ss)) {
    if (!e.destruida && e.poder <= 5) {
      e.destruida = true;
      noticiar(m, ano, SEDE[id], `${cap(NOME_SEITA[id])} ${NOME_SEITA[id].startsWith('os ') ? 'caíram' : 'caiu'}. Os discípulos que sobraram se espalharam pelo reino.`);
      if (s.seita === id) {
        s.seita = null;
        s.diario.unshift(`Ano ${ano} — ${cap(NOME_SEITA[id])} ${NOME_SEITA[id].startsWith('os ') ? 'caíram' : 'caiu'}. Você não pertence mais a seita nenhuma; as técnicas ficam.`);
      }
    }
  }
  // Uma guerra ou invasão acaba quando um dos lados cai.
  if (m.guerra && (ss[m.guerra.a].destruida || ss[m.guerra.b].destruida)) m.guerra = null;
  if (m.invasao && m.invasao.resultado === null && (ss['setimo-vento'].destruida || ss['cla-mok'].destruida)) m.invasao.resultado = ss['setimo-vento'].destruida ? 'repelida' : 'saque';
  // Rivais cultivam em paralelo
  for (const r of m.rivais) {
    if (!r.vivo) continue;
    const modelo = RIVAIS.find((x) => x.id === r.id)!;
    if (r.seita && ss[r.seita]?.destruida) {
      r.seita = null;
      r.regiao = escolher(s.rng, ['yeonseong', 'cais', 'baixio'] as RegiaoId[]);
      noticiar(m, ano, r.regiao, `${modelo.nome} perdeu a seita e agora vive ${r.regiao === 'cais' ? 'no Cais' : r.regiao === 'baixio' ? 'no Baixio' : 'em Yeonseong'}.`);
    }
    if (r.reino < 5 && chance(s.rng, (0.18 * modelo.talento) / (1 + r.reino * 0.5))) {
      r.reino += 1;
      if (r.reino >= 2) noticiar(m, ano, r.regiao, `Dizem que ${modelo.nome} rompeu para o reino ${r.reino}, ${['', '', 'Fluxo Contínuo', 'Núcleo Formado', 'Grande Circulação', 'Retorno ao Vazio'][r.reino]}.`);
    }
    const emGuerra = m.guerra && (m.guerra.a === r.seita || m.guerra.b === r.seita);
    if ((emGuerra && chance(s.rng, 0.06)) || (idade > 55 + r.reino * 12 && chance(s.rng, 0.25))) {
      r.vivo = false;
      r.causa = emGuerra ? 'na guerra' : 'de velhice';
      noticiar(m, ano, r.regiao, `${modelo.nome} morreu ${r.causa}.`);
      if (s.npcs[r.id] !== undefined || r.vitorias + r.derrotas > 0) s.agenda.push({ ano: ano + 1, id: `luto:${r.id}` });
    }
  }
  m.anoSimulado = ano;
}

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Notícias de uma região desde a última visita do jogador. */
export function noticiasDesde(m: Mundo, regiao: RegiaoId, desdeAno: number): Noticia[] {
  return m.noticias.filter((n) => n.ano > desdeAno && (n.regiao === regiao || n.regiao === 'todas')).slice(0, 4);
}

/** Descrição da região conforme o estado do mundo (voltar mostra que mudou). */
export function resumoDe(s: Estado, regiao: RegiaoId, base: string): string {
  const m = s.mundo;
  const ss = m.seitas;
  const extra: string[] = [];
  if (regiao === 'ohak' && ss['lamina-serena'].destruida) return 'Escadarias de pedra vazias até as nuvens. O portão da Lâmina Serena está aberto e ninguém guarda.';
  if (regiao === 'bambuzal' && ss['lua-afogada'].destruida) return 'Bambus queimados e tigelas de prata quebradas. A névoa roxa ficou mais rala desde que o Culto caiu.';
  if (regiao === 'lamparina' && ss['lamparina-fria'].destruida) return 'O planalto continua gelado, mas as lamparinas do mosteiro estão apagadas.';
  if (regiao === 'estepe' && ss['setimo-vento'].destruida) return 'A pradaria está quieta. Sem os cavaleiros, os cavalos selvagens voltaram a correr soltos.';
  if (m.guerra && (regiao === 'bambuzal' || regiao === 'ohak')) extra.push('A guerra entre a Lâmina e a Lua deixou cicatrizes por toda parte.');
  if (regiao === 'yeonseong' && m.invasao?.resultado === null) extra.push('Soldados nas muralhas: o Sétimo Vento acampa nos campos.');
  if (regiao === 'yeonseong' && m.invasao?.resultado === 'saque') extra.push('Metade do mercado de seda ainda está em cinzas.');
  if (regiao === 'margens' && m.fenda >= 60) extra.push(`A Fenda está mais larga do que nunca (${Math.floor(m.fenda)}%): o chão treme à noite.`);
  if (regiao === 'baixio' && s.marcas.includes('salvou-ok')) extra.push('A família Ok reconstruiu a palafita e acena quando você passa.');
  return [base, ...extra].join(' ');
}
