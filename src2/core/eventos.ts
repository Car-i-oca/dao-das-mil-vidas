import { EVENTOS, eventoPorId as eventoFixo, type Evento } from '../data/eventos';
import { RIVAIS } from '../data/rivais';
import { OPCOES_EXTRAS } from '../data/opcoes-extras';
import { atualizarAlcunha } from './conduta';
import { ele } from '../data/npcs';
import type { Estado } from './estado';
import { afeicao, atributo, lembrar, reputacao } from './efeitos';
import { iniciarCombate } from './combate';
import { chance, escolher } from './rng';
import { ano, dataTexto, idade } from './tempo';

const NOMES_REINO = ['Corpo Mortal', 'Meridianos Despertos', 'Fluxo Contínuo', 'Núcleo Formado', 'Grande Circulação', 'Retorno ao Vazio'];

/** Eventos que podem acontecer agora, na região atual. */
export function eventosPossiveis(s: Estado): Evento[] {
  return EVENTOS.filter((e) => (e.regiao === s.regiao || e.regiao === 'qualquer') && !s.eventosVistos.includes(e.id) && !e.soAgenda && (e.condicao?.(s) ?? true));
}

/** Encontro com um rival vivo que está na mesma região (no máximo um por rival por ano). */
function eventoDeRival(id: string, s: Estado): Evento | undefined {
  const modelo = RIVAIS.find((r) => r.id === id);
  const r = s.mundo.rivais.find((x) => x.id === id);
  if (!modelo || !r) return undefined;
  const a = s.npcs[id] ?? 0;
  const humor = a >= 4 ? 'amigo' : a <= -4 ? 'inimigo' : 'rival';
  const lembranca = s.memorias[id]?.[0];
  return {
    id: `rival:${id}`,
    regiao: 'qualquer',
    titulo: modelo.nome,
    texto: () =>
      `${modelo.quem} ${r.reino ? `Hoje no reino ${r.reino}, ${NOMES_REINO[r.reino]}` : 'Ainda não rompeu reino nenhum'}${r.seita ? '' : ', sem seita'}. ${modelo.fala[humor]}${lembranca ? ` ${ele(id) === 'ela' ? 'Ela' : 'Ele'} não esqueceu que você ${lembranca}.` : ''}`,
    opcoes: [
      {
        texto: 'Desafiar para um duelo',
        efeito(s2) {
          iniciarCombate(s2, `rival:${id}`);
          return `Vocês se afastam três passos. ${modelo.nome} espera você atacar primeiro.`;
        },
      },
      {
        texto: 'Sentar e trocar notícias',
        efeito(s2) {
          afeicao(s2, id, 3);
          atributo(s2, 'mente', 0.4);
          lembrar(s2, id, `dividiu uma refeição com ${ele(id)}`);
          return `Vocês conversam até a lamparina apagar. ${modelo.nome} conta como rompeu para o reino ${r.reino}, e você aprende alguma coisa com isso.`;
        },
      },
      {
        texto: 'Fingir que não viu',
        efeito(s2) {
          afeicao(s2, id, -1);
          return `Você baixa a cabeça e passa. ${modelo.nome} percebe, e isso diz mais do que qualquer palavra.`;
        },
      },
    ],
  };
}

function eventoDeLuto(id: string): Evento | undefined {
  const modelo = RIVAIS.find((r) => r.id === id);
  if (!modelo) return undefined;
  return {
    id: `luto:${id}`,
    regiao: 'qualquer',
    titulo: `A morte de ${modelo.nome}`,
    texto: (s) => {
      const r = s.mundo.rivais.find((x) => x.id === id);
      return `Um mensageiro traz a notícia: ${modelo.nome} morreu ${r?.causa ?? ''}. ${(s.npcs[id] ?? 0) >= 4 ? 'Você se lembra da última vez que riram lado a lado.' : (s.npcs[id] ?? 0) <= -4 ? 'Você esperava sentir alívio. Não sente.' : 'Era alguém que você media com os olhos desde a juventude.'}`;
    },
    opcoes: [
      {
        texto: 'Ir até o enterro',
        efeito(s) {
          const r = s.mundo.rivais.find((x) => x.id === id);
          if (r) reputacao(s, r.regiao, 4);
          lembrar(s, id, 'foi ao enterro');
          return 'Você fica no fundo, perto da porta. Na saída, alguém da família agradece com um aceno que você vai guardar.';
        },
      },
      {
        texto: 'Treinar a sós em memória',
        efeito(s) {
          atributo(s, 'corpo', 0.8);
          return 'Você repete a técnica preferida do morto até as mãos sangrarem. É o único luto que sabe fazer.';
        },
      },
    ],
  };
}

export function eventoPorId(id: string, s?: Estado): Evento | undefined {
  if (id.startsWith('rival:') && s) return eventoDeRival(id.slice(6), s);
  if (id.startsWith('luto:')) return eventoDeLuto(id.slice(5));
  const ev = eventoFixo(id);
  if (!ev || !s) return ev;
  // Opções abertas por talento, defeito, origem, caminho ou alcunha (no máximo 2 por evento).
  const extras = OPCOES_EXTRAS.filter((x) => x.evento === id && x.quando(s)).slice(0, 2);
  const comp = extras.length ? { ...ev, opcoes: [...ev.opcoes, ...extras.map((x) => ({ ...x.opcao, selo: x.selo }))] } : ev;
  // Uma cena nunca prende o jogador: sem nenhuma opção ao alcance, ela fica para outra vez.
  if (s && !comp.opcoes.some((o) => o.disponivel?.(s) ?? true)) {
    return {
      ...comp,
      opcoes: [
        ...comp.opcoes,
        {
          texto: 'Deixar para outra vez',
          efeito(s2) {
            s2.eventosVistos = s2.eventosVistos.filter((x) => x !== id);
            // Cena que só vem pela agenda já saiu dela ao ser sorteada: volta no ano seguinte.
            if (ev.soAgenda && !s2.agenda.some((a) => a.id === id)) s2.agenda.push({ ano: ano(s2) + 1, id });
            return 'Por enquanto não há o que você possa fazer aqui. Você guarda o caminho de cabeça para voltar quando puder.';
          },
        },
      ],
    };
  }
  return comp;
}

/**
 * Depois de cada ação: talvez abra um evento. Primeiro as consequências agendadas
 * (que voltam anos depois), depois a Cheia do Baixio (garantida na primeira ação no Baixio),
 * depois encontros com rivais, depois eventos da região (35%).
 */
export function sortearEvento(s: Estado): Evento | null {
  if (!s.vivo || s.eventoPendente || s.combate) return null;
  const agora = ano(s);
  const devido = s.agenda.findIndex((a) => {
    if (a.ano > agora) return false;
    const ev = eventoPorId(a.id, s);
    return !ev || ev.regiao === 'qualquer' || ev.regiao === s.regiao;
  });
  if (devido >= 0) {
    const { id } = s.agenda.splice(devido, 1)[0];
    const ev = eventoPorId(id, s);
    if (ev && !s.eventosVistos.includes(id) && (ev.condicao?.(s) ?? true)) {
      s.eventoPendente = id;
      return ev;
    }
  }
  const possiveis = eventosPossiveis(s);
  const cheia = possiveis.find((e) => e.id === 'cheia-do-baixio');
  if (cheia) {
    s.eventoPendente = cheia.id;
    return cheia;
  }
  if (idade(s) >= 17) {
    const aqui = s.mundo.rivais.filter((r) => r.vivo && r.regiao === s.regiao && r.visto !== agora && !(r.id === 'eun-ho' && !s.eventosVistos.includes('duelo-eun-ho') && idade(s) < 18));
    if (aqui.length && chance(s.rng, 0.12)) {
      const r = escolher(s.rng, aqui);
      r.visto = agora;
      s.eventoPendente = `rival:${r.id}`;
      return eventoDeRival(r.id, s)!;
    }
  }
  if (possiveis.length === 0) return null;
  const ev = chance(s.rng, 0.35) ? escolher(s.rng, possiveis) : null;
  if (ev) s.eventoPendente = ev.id;
  return ev;
}

export function eventoAberto(s: Estado): Evento | null {
  return s.eventoPendente ? eventoPorId(s.eventoPendente, s) ?? null : null;
}

export function resolverEvento(s: Estado, indice: number): string | null {
  const ev = eventoAberto(s);
  if (!ev) return null;
  const op = ev.opcoes[indice];
  if (!op || !(op.disponivel?.(s) ?? true)) return null;
  s.eventoPendente = null;
  if (!ev.id.startsWith('rival:')) s.eventosVistos.push(ev.id);
  const texto = op.efeito(s);
  if (s.saude <= 0) {
    s.vivo = false;
    if (!s.causa) s.causa = 'ferimentos';
  }
  // quem morreu dentro da cena não entra numa luta aberta pelo mesmo efeito
  if (!s.vivo) s.combate = null;
  s.diario.unshift(`${dataTexto(s)} — ${ev.titulo}: ${texto}`);
  if (s.diario.length > 40) s.diario.length = 40;
  if (s.vivo) atualizarAlcunha(s);
  return texto;
}
