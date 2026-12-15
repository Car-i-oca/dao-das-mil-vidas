import { atributo, ferir, marcar, reputacao, teste } from '../core/efeitos';
import type { Evento } from './eventos';

/**
 * Duas cenas da vida de discípulo externo da Lâmina Serena em Ohak. Quem é da
 * seita passa a maior parte do tempo em Ohak e tinha só três cenas livres ali.
 */
export const EVENTOS_OHAK_DISCIPULOS: Evento[] = [
  {
    id: 'ohak-o-treino-da-madrugada',
    regiao: 'ohak',
    titulo: 'O treino da madrugada',
    condicao: (s) => s.seita === 'lamina-serena',
    texto: () =>
      'No treino da madrugada, os discípulos externos lutam em duplas com espada de madeira, e a regra é parar no primeiro toque. Gyeon Do-hyeon, externo há seis anos e ainda de túnica cinza, não para. O rapaz que lutou com ele ontem saiu do pátio com o pulso enfaixado. Hoje o instrutor sorteia as duplas, e o seu nome sai ao lado do dele.',
    opcoes: [
      {
        texto: 'Lutar pela regra e parar no primeiro toque',
        efeito(s) {
          ferir(s, 4);
          atributo(s, 'corpo', 0.5);
          reputacao(s, 'ohak', 2);
          marcar(s, 'lutou-pela-regra-com-do-hyeon');
          return 'Você toca o ombro dele e baixa a espada. Do-hyeon ainda bate duas vezes nas suas costelas antes de o instrutor gritar, e ninguém o castiga. No refeitório, dois externos que você mal conhecia sentam ao seu lado. (Corpo +0,5.)';
        },
      },
      {
        texto: 'Devolver cada golpe que passar do toque',
        efeito(s) {
          marcar(s, 'devolveu-os-golpes-de-do-hyeon');
          if (teste(s, ['corpo', 'fluxo'], 12)) {
            atributo(s, 'fluxo', 0.6);
            reputacao(s, 'ohak', -1);
            return 'O primeiro golpe depois do toque você bloqueia. O segundo, devolve no mesmo lugar, no punho. Do-hyeon recua com a mão fechada e olha para você como se só agora você estivesse ali. O instrutor manda os dois varrerem o pátio até o meio-dia. (Fluxo +0,6.)';
          }
          ferir(s, 8);
          reputacao(s, 'ohak', -1);
          return 'Ele é mais rápido do que parecia do outro lado do pátio. Você acorda na enfermaria com a testa inchada, e o instrutor anota os dois nomes no mesmo caderno.';
        },
      },
      {
        texto: 'Contar ao instrutor o que houve com o pulso do rapaz',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 11)) {
            reputacao(s, 'ohak', 3);
            marcar(s, 'falou-do-pulso-ao-instrutor');
            return 'O instrutor escuta, chama o rapaz do pulso enfaixado e olha o pano. Naquela manhã, Do-hyeon luta com um ancião, que para no primeiro toque e o derruba seis vezes seguidas.';
          }
          ferir(s, 3);
          reputacao(s, 'ohak', -1);
          marcar(s, 'falou-do-pulso-ao-instrutor');
          return '"Aqui ninguém se queixa", diz o instrutor, e manda você para o pátio. Do-hyeon ouviu tudo. Ele para no primeiro toque, como manda a regra, e o primeiro toque é na sua boca.';
        },
      },
    ],
  },
  {
    id: 'ohak-a-sala-dos-manuais',
    regiao: 'ohak',
    titulo: 'A guarda da sala dos manuais',
    condicao: (s) => s.seita === 'lamina-serena',
    texto: () =>
      'Uma vez por mês, cada externo passa a noite de guarda na porta da sala dos manuais, onde só entram os discípulos internos. Perto da meia-noite, Sim Uk-jin, um discípulo interno, aparece com uma lamparina e pede a chave. "Vou levar o terceiro volume do Corte Reto para copiar no quarto. Devolvo antes do sino." Pela regra, nenhum manual sai da sala.',
    opcoes: [
      {
        texto: 'Recusar a chave e repetir a regra',
        efeito(s) {
          reputacao(s, 'ohak', 3);
          marcar(s, 'guardou-a-sala-dos-manuais');
          return 'Uk-jin ri, depois para de rir. "Você vai usar túnica cinza por muito tempo." Ele vai embora com a lamparina. No mês seguinte, o ancião da sala pede que a guarda da noite seja sempre sua.';
        },
      },
      {
        texto: 'Dar a chave se ele deixar você ler o volume antes',
        efeito(s) {
          atributo(s, 'mente', 0.8);
          atributo(s, 'fluxo', 0.3);
          reputacao(s, 'ohak', -1);
          marcar(s, 'abriu-a-sala-para-uk-jin');
          return 'Ele aceita com pressa. Você lê na porta, à luz da lamparina dele, e decora a posição dos pés em três cortes que os externos ainda não aprendem. O volume volta antes do sino com uma mancha de óleo na capa, e o ancião da sala passa a semana olhando para as mãos dos externos. (Mente +0,8; Fluxo +0,3.)';
        },
      },
      {
        texto: 'Dar a chave em troca de 12 de prata',
        efeito(s) {
          s.prata += 12;
          marcar(s, 'vendeu-a-chave-da-sala');
          if (teste(s, ['mente', 'presenca'], 13)) {
            return 'Uk-jin conta as moedas na sua mão sem pressa, como quem já fez isso com outros. O volume volta antes do sino, e ninguém pergunta nada.';
          }
          reputacao(s, 'ohak', -4);
          return 'O volume volta antes do sino, com uma página a menos. De manhã, o ancião da sala pergunta quem estava de guarda, e Uk-jin, na fila dos internos, olha para o chão junto com os outros.';
        },
      },
    ],
  },
];
