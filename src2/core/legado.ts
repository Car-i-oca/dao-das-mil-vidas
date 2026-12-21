import { CODEX } from '../data/codex';
import { tecnicaPorId } from '../data/tecnicas';
import type { RegiaoId } from '../data/regioes';
import type { Estado, Heranca } from './estado';
import { trilhaDe } from './cultivo';
import { nomeDaAlcunha } from './conduta';
import { alcunhaPorId } from '../data/conduta';
import { idade, ano } from './tempo';

/** O que fica entre uma vida e outra: linhagem, codex, conquistas e preferências. */
export const CHAVE_LEGADO = 'murim-quest-2-legado';

export interface VidaPassada {
  nome: string;
  idade: number;
  reino: number;
  final: string | null;
  causa: string;
  anoMorte: number;
  trilha: string;
  tecnicas: string[];
  prata: number;
  regiao: RegiaoId;
  vitorias: number;
  seita: string | null;
  /** Alcunha com que a vida terminou ("Mão Aberta do Baixio"). */
  alcunha?: string;
  /** Origem da vida, para o sorteio da próxima não repetir. Vidas antigas não têm. */
  origem?: string;
}

export interface Legado {
  versao: 1;
  vidas: VidaPassada[];
  codex: string[];
  conquistas: string[];
  tutorialVisto: boolean;
  musica: boolean;
  efeitos: boolean;
  /** Sorte do próximo nascimento: fica presa até a vida começar, para voltar ao título não sortear de novo. */
  sementeNascimento?: number;
}

export interface Conquista {
  id: string;
  titulo: string;
  texto: string;
  check: (s: Estado, l: Legado) => boolean;
}

const tem = (s: Estado, m: string) => s.marcas.includes(m);

export const CONQUISTAS: Conquista[] = [
  { id: 'primeiro-rompimento', titulo: 'O primeiro estalo', texto: 'Rompa para o primeiro reino.', check: (s) => s.reino >= 1 },
  { id: 'nucleo', titulo: 'Brasa abaixo do umbigo', texto: 'Chegue ao Núcleo Formado.', check: (s) => s.reino >= 3 },
  { id: 'vazio', titulo: 'Dentro do Qi', texto: 'Chegue ao Retorno ao Vazio.', check: (s) => s.reino >= 5 },
  { id: 'nome-que-fica', titulo: 'O nome que fica', texto: 'Termine uma vida com uma alcunha de segundo nível.', check: (s) => (alcunhaPorId(s.alcunha)?.nivel ?? 0) >= 2 },
  { id: 'final-muralha', titulo: 'A Muralha', texto: 'Feche a Fenda.', check: (s) => s.final === 'muralha' },
  { id: 'final-rio', titulo: 'O Rio Devolvido', texto: 'Beba o rio que caiu.', check: (s) => s.final === 'rio-devolvido' },
  { id: 'final-golpe', titulo: 'O Terceiro Golpe', texto: 'Termine o Duelo do Rio.', check: (s) => s.final === 'terceiro-golpe' },
  { id: 'final-fundador', titulo: 'O Fundador', texto: 'Funde a sua própria seita.', check: (s) => s.final === 'fundador' },
  { id: 'anonimo', titulo: 'O Anônimo', texto: 'Morra antes do segundo reino.', check: (s) => !s.final && s.reino < 2 },
  { id: 'eun-ho', titulo: 'Mais rápido que Eun-ho', texto: 'Vença Cha Eun-ho num duelo.', check: (s) => tem(s, 'venceu:rival:eun-ho') },
  { id: 'vinte-vitorias', titulo: 'Vinte lutas', texto: 'Vença vinte lutas numa só vida.', check: (s) => s.vitorias >= 20 },
  { id: 'tratado', titulo: 'O Tratado inteiro', texto: 'Reúna as duas metades do Tratado Partido.', check: (s) => tem(s, 'tratado-completo') },
  { id: 'pacificador', titulo: 'Paz na tenda', texto: 'Negocie a paz no Inverno do Sétimo Vento.', check: (s) => tem(s, 'pacificador') },
  { id: 'guardiao', titulo: 'Caçador do abismo', texto: 'Vença um Guardião do Abismo.', check: (s) => tem(s, 'venceu:guardiao-abismo') },
  { id: 'centenario', titulo: 'Cem invernos', texto: 'Viva até os cem anos.', check: (s) => idade(s) >= 100 },
  { id: 'linhagem', titulo: 'Linhagem', texto: 'Viva cinco vidas.', check: (_s, l) => l.vidas.length >= 5 },
  { id: 'quatro-caminhos', titulo: 'Os quatro caminhos', texto: 'Em vidas diferentes, entre nas quatro seitas.', check: (_s, l) => new Set(l.vidas.map((v) => v.seita).filter(Boolean)).size >= 4 },
  { id: 'codex', titulo: 'Cronista de Daeryun', texto: 'Desbloqueie 20 páginas do codex.', check: (_s, l) => l.codex.length >= 20 },
];

export function legadoVazio(): Legado {
  return { versao: 1, vidas: [], codex: [], conquistas: [], tutorialVisto: false, musica: true, efeitos: true };
}

export function lerLegado(texto: string | null): Legado {
  if (!texto) return legadoVazio();
  try {
    const o = JSON.parse(texto) as Partial<Legado>;
    const base = legadoVazio();
    return {
      versao: 1,
      vidas: Array.isArray(o.vidas) ? o.vidas.slice(0, 50) : [],
      codex: Array.isArray(o.codex) ? o.codex.filter((x) => typeof x === 'string') : [],
      conquistas: Array.isArray(o.conquistas) ? o.conquistas.filter((x) => typeof x === 'string') : [],
      tutorialVisto: o.tutorialVisto === true,
      musica: o.musica !== false && base.musica,
      efeitos: o.efeitos !== false && base.efeitos,
      ...(Number.isInteger(o.sementeNascimento) ? { sementeNascimento: (o.sementeNascimento as number) >>> 0 } : {}),
    };
  } catch {
    return legadoVazio();
  }
}

/** Semente do próximo nascimento. Sorteia uma só vez e guarda até {@link gastarSementeNascimento}. */
export function sementeNascimento(l: Legado, nova: () => number): number {
  if (typeof l.sementeNascimento !== 'number') l.sementeNascimento = nova() >>> 0;
  return l.sementeNascimento;
}

/** A vida começou: o próximo nascimento terá outra sorte. */
export function gastarSementeNascimento(l: Legado): void {
  delete l.sementeNascimento;
}

/** Páginas do codex que a vida atual destrancou (chamada durante o jogo e no fim). */
export function atualizarCodex(l: Legado, s: Estado): string[] {
  const novas = CODEX.filter((e) => !l.codex.includes(e.id) && e.desbloqueia(s)).map((e) => e.id);
  l.codex.push(...novas);
  return novas;
}

/** Fecha uma vida: entra na linhagem, destrava codex e conquistas. Devolve as conquistas novas. */
export function registrarVida(l: Legado, s: Estado): string[] {
  if (s.marcas.includes('registrada-no-legado')) return [];
  s.marcas.push('registrada-no-legado');
  l.vidas.unshift({
    nome: s.nome,
    idade: idade(s),
    reino: s.reino,
    final: s.final ?? null,
    causa: s.causa ?? 'ferimentos',
    anoMorte: ano(s),
    trilha: trilhaDe(s),
    tecnicas: s.tecnicas.filter((t) => !['golpe-direto', 'guarda', 'respirar'].includes(t)),
    prata: s.prata,
    regiao: s.regiao,
    vitorias: s.vitorias,
    seita: s.seita ?? (s.marcas.find((m) => m.startsWith('membro-'))?.slice(7) ?? null),
    alcunha: nomeDaAlcunha(s) ?? undefined,
    origem: s.origem,
  });
  if (l.vidas.length > 50) l.vidas.length = 50;
  atualizarCodex(l, s);
  const novas = CONQUISTAS.filter((c) => !l.conquistas.includes(c.id) && c.check(s, l)).map((c) => c.id);
  l.conquistas.push(...novas);
  return novas;
}

/** O que a última vida pode deixar para a próxima. */
export function opcoesHeranca(l: Legado): Heranca[] {
  const v = l.vidas[0];
  if (!v) return [];
  const ops: Heranca[] = [];
  for (const t of v.tecnicas.filter((x) => tecnicaPorId(x)).slice(-3)) ops.push({ tipo: 'tecnica', tecnica: t, ancestral: v.nome });
  ops.push({ tipo: 'manual', ancestral: v.nome });
  if (v.prata >= 10) ops.push({ tipo: 'bolsa', prata: Math.min(100, Math.floor(v.prata / 2)), ancestral: v.nome });
  ops.push({ tipo: 'nome', regiao: v.regiao, ancestral: v.nome });
  return ops;
}

export function descreverHeranca(h: Heranca): { titulo: string; texto: string } {
  switch (h.tipo) {
    case 'tecnica': {
      const t = tecnicaPorId(h.tecnica ?? '');
      return { titulo: `Técnica: ${t?.nome ?? '?'}`, texto: `${h.ancestral} deixou anotada a técnica ${t?.nome ?? ''}. Você começa sabendo usá-la.` };
    }
    case 'manual':
      return { titulo: 'Manual da família', texto: `As anotações de ${h.ancestral} sobre respiração e estratégia: Fluxo +1,5 e Mente +1,5.` };
    case 'bolsa':
      return { titulo: `Bolsa de ${h.prata} de prata`, texto: `O que ${h.ancestral} guardou debaixo do assoalho.` };
    case 'nome':
      return { titulo: 'O nome da família', texto: `As pessoas do lugar onde ${h.ancestral} morreu ainda se lembram do sobrenome: +8 de reputação lá.` };
  }
}
