import type { Atributo } from './personagem';
import type { RegiaoId } from './regioes';
import type { Estado } from '../core/estado';

export interface Seita {
  id: string;
  nome: string;
  /** "na Seita…", "no Mosteiro…", "nos Cavaleiros…" */
  na: string;
  regiao: RegiaoId;
  /** Atributo cujo treino rende 40% a mais para membros. */
  atributo: Exclude<Atributo, 'presenca'>;
  /** Devolve o motivo da recusa, ou null se aceita. */
  recusa(s: Estado): string | null;
  boasVindas: string;
}

const tem = (s: Estado, m: string) => s.marcas.includes(m);

export const SEITAS: Seita[] = [
  {
    id: 'lamina-serena',
    nome: 'Seita da Lâmina Serena',
    na: 'na',
    regiao: 'ohak',
    atributo: 'corpo',
    recusa(s) {
      if (s.defeito === 'fama-ladrao' && !tem(s, 'carta-gong')) return 'O porteiro conhece sua fama de ladrão e fecha o portão sem ouvir.';
      if (s.corrupcao >= 30) return 'Um ancião sente o Qi selvagem nos seus meridianos e manda você embora.';
      if (Math.floor(s.atributos.corpo) < 8) return 'Você não aguenta o primeiro dia de postura do cavalo. Corpo 8 é o mínimo.';
      if ((s.reputacao.ohak ?? 0) < 5 && !tem(s, 'carta-gong')) return 'Ninguém nos Montes de Ohak responde por você (reputação 5 aqui, ou uma carta de recomendação).';
      return null;
    },
    boasVindas: 'Recebe a túnica cinza dos discípulos externos e uma espada de madeira. O mestre-chefe Yeom Sa-hyeon nem olha para você, e isso é bom sinal.',
  },
  {
    id: 'lamparina-fria',
    nome: 'Mosteiro da Lamparina Fria',
    na: 'no',
    regiao: 'lamparina',
    atributo: 'fluxo',
    recusa(s) {
      if (Math.floor(s.atributos.fluxo) < 7) return 'O monge da porta pede que você respire uma vez só por um minuto inteiro. Você não consegue. Fluxo 7 é o mínimo.';
      return null;
    },
    boasVindas: 'Raspam seu cabelo, dão uma tigela e uma esteira. O Abade Sem Sombra diz que a febre de Qi se cura com paciência, não com coragem.',
  },
  {
    id: 'lua-afogada',
    nome: 'Culto da Lua Afogada',
    na: 'no',
    regiao: 'bambuzal',
    atributo: 'fluxo',
    recusa(s) {
      if (s.corrupcao < 10 && !tem(s, 'bebeu-lua')) return 'Os rezadores cheiram seus meridianos e riem: limpo demais. Volte quando o Qi selvagem tiver tocado você.';
      return null;
    },
    boasVindas: 'Você bebe da tigela de prata diante do patriarca Dok Gu-ryong. Ele chama você de "sangue do rio" e sorri como quem já sabe o fim da história.',
  },
  {
    id: 'setimo-vento',
    nome: 'Cavaleiros do Sétimo Vento',
    na: 'nos',
    regiao: 'estepe',
    atributo: 'corpo',
    recusa(s) {
      if (tem(s, 'traiu-o-vento')) return 'O khan não aceita de volta quem avisou a vila. A marca cortada no seu braço ainda está lá.';
      if (tem(s, 'sangue-sete-ventos')) return null;
      if (!tem(s, 'cavalo')) return 'Quem não tem cavalo não cavalga com o Sétimo Vento. Dome um primeiro.';
      if (Math.floor(s.atributos.corpo) < 9) return 'O khan Tae Ma-seok aperta sua mão e quase quebra. Corpo 9 é o mínimo.';
      return null;
    },
    boasVindas: 'Pintam a marca do vento no seu braço com cinza e sangue de cavalo. A partir de hoje, a estepe é sua casa e Yeonseong é o inimigo.',
  },
];

export const seitaDe = (id: string | null) => SEITAS.find((x) => x.id === id) ?? null;
