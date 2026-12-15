import type { Estado } from '../core/estado';
import { atributo, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, estacao, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Evento } from './eventos';

/**
 * Lamparina Fria, lote 2 (2026-12-15). Quase todas as cenas do mosteiro eram para quem vestia o hábito,
 * e quem subia de fora via três. Três cenas novas e uma volta. A sala do vapor é o jeito de quem não é
 * monge tratar a corrupção, que é o que o mosteiro faz pelo mundo (mundo.md).
 * Toda marca nova pesa na conduta (conduta-marcas.ts) ou é lida pela volta deste arquivo.
 */

const forasteiro = (s: Estado) => s.seita !== 'lamparina-fria';

export const EVENTOS_LAMPARINA_2: Evento[] = [
  {
    id: 'lamparina-o-hospede-dos-fundos',
    regiao: 'lamparina',
    titulo: 'O hóspede da cela dos fundos',
    condicao: (s) => forasteiro(s) && s.reino >= 1,
    texto: () =>
      'Na cela dos fundos mora um homem magro que varre a neve do pátio e não fala com ninguém. Os monges o chamam de Ahn. Hoje, uma discípula da Lâmina Serena, Woo Seung-ah, chegou pelo caminho de Ohak com uma ordem selada: Ahn Ui-jun bebia Qi selvagem no Bambuzal e serviu ao Culto da Lua Afogada. Os monges não respondem a ela. Então ela pergunta a você, que não é monge, se viu um homem magro por aqui.',
    opcoes: [
      {
        texto: 'Dizer que não viu ninguém assim',
        efeito(s) {
          if (teste(s, ['presenca'], 11)) {
            marcar(s, 'escondeu-o-hospede');
            reputacao(s, 'lamparina', 4);
            s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-ahn-ensina' });
            return 'Seung-ah olha você por muito tempo, depois olha o pátio varrido. Guarda a ordem na manga e desce antes do escurecer. À noite, Ahn deixa uma tigela de chá na porta da sua cela, sem bater.';
          }
          marcar(s, 'escondeu-o-hospede');
          reputacao(s, 'ohak', -3);
          reputacao(s, 'lamparina', 2);
          s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-ahn-ensina' });
          return 'Seung-ah ouve, agradece e, na mesma noite, tenta entrar pela cozinha. Os monges sentam na frente da porta da cela, sem levantar a mão, até ela desistir. Ela desce de manhã e diz no portão que vai voltar com mais gente. O seu nome está no relatório.';
        },
      },
      {
        texto: 'Apontar a cela dos fundos',
        efeito(s) {
          marcar(s, 'entregou-o-hospede');
          reputacao(s, 'ohak', s.seita === 'lamina-serena' ? 6 : 3);
          reputacao(s, 'lamparina', -6);
          return 'Seung-ah leva Ahn amarrado pelo caminho de Ohak. Ele não resiste e não olha para trás. Os monges varrem o pátio no lugar dele no dia seguinte, e nenhum deles fala mais com você do que o necessário.';
        },
      },
      {
        texto: 'Chamar Ahn para responder ele mesmo, diante dos dois',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['presenca', 'mente'], 12)) {
            marcar(s, 'pos-ahn-frente-a-frente');
            reputacao(s, 'lamparina', 3);
            reputacao(s, 'ohak', 2);
            atributo(s, 'mente', 0.4);
            return 'Ahn conta tudo, de pé no pátio: os anos no Bambuzal, o que bebeu, quem ele viu cair na névoa e onde o Culto guarda as jarras. Seung-ah escreve até a tinta acabar. No fim, rasga a ordem selada. "Isso vale mais preso no papel do que ele preso em Ohak." (Mente +0,4.)';
          }
          marcar(s, 'pos-ahn-frente-a-frente');
          iniciarCombate(s, 'discipulo-arrogante', Math.max(1, s.reino), 'Quando Ahn sai da cela, Seung-ah puxa a espada antes de qualquer palavra, e você está no meio dos dois.');
          return 'Seung-ah ouve "Ahn" e já está com a mão no cabo.';
        },
      },
    ],
  },
  {
    id: 'lamparina-os-iaques',
    regiao: 'lamparina',
    titulo: 'Os iaques do mosteiro',
    condicao: (s) => estacao(s) === 'Inverno' || estacao(s) === 'Outono',
    texto: () =>
      'A nevasca da noite derrubou a cerca de pedra, e os onze iaques do mosteiro sumiram no branco. Sem eles, não há manteiga para as lamparinas nem lã para o inverno. O monge pastor, um velho de mãos rachadas, conta os rastros que o vento ainda não apagou e balança a cabeça. Um iaque novo, de chifre torto, veio sozinho até você e não quer sair do seu lado.',
    opcoes: [
      {
        texto: 'Sair na nevasca atrás dos outros dez',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['corpo', 'fluxo'], 11)) {
            reputacao(s, 'lamparina', 4);
            atributo(s, 'fluxo', 0.4);
            return 'Você segue o mugido mais do que os rastros. Ao meio-dia, volta com nove iaques amarrados um no outro e o de chifre torto atrás, como cachorro. O décimo, o pastor acha de manhã, morto num barranco. Ele divide com você a manteiga do primeiro balde. (Fluxo +0,4.)';
          }
          ferir(s, 6);
          reputacao(s, 'lamparina', 2);
          return 'Você acha três iaques e quase não acha o caminho de volta. Os monges trazem o resto nos dias seguintes. Você passa a semana com os dedos dos pés enrolados em pano quente.';
        },
      },
      {
        texto: 'Esperar a nevasca passar e ler os rastros com o pastor',
        efeito(s) {
          passar(s, 2);
          atributo(s, 'mente', 0.5);
          reputacao(s, 'lamparina', 2);
          return 'Dois dias de vento. Quando o céu abre, o pastor mostra como o iaque pisa diferente quando está com medo e quando está com fome. Vocês acham sete. Os outros três, a montanha guarda. (Mente +0,5.)';
        },
      },
      {
        texto: 'Descer para Ohak com o iaque de chifre torto e vendê-lo aos aguadeiros',
        efeito(s) {
          passar(s, 1);
          s.prata += 14;
          marcar(s, 'levou-o-iaque');
          reputacao(s, 'lamparina', -3);
          return 'Os aguadeiros de Ohak pagam 14 de prata por um animal que sobe escada carregando dois barris. No planalto, o pastor conta dez rastros na volta, em vez de onze, e não precisa de muito para saber o resto.';
        },
      },
    ],
  },
  {
    id: 'lamparina-a-sala-do-vapor',
    regiao: 'lamparina',
    titulo: 'A sala do vapor',
    condicao: (s) => forasteiro(s) && s.corrupcao >= 4,
    texto: () =>
      'Embaixo do mosteiro, os monges mantêm uma sala de pedra onde a água das fontes quentes sobe em vapor. Quem tem Qi selvagem no corpo senta ali até suar roxo. O monge da porta olha as veias do seu pulso e diz que você tem lugar no banco, se pagar como os outros pagam: com prata ou com trabalho.',
    opcoes: [
      {
        texto: 'Trabalhar uma estação quebrando gelo para as caldeiras',
        efeito(s) {
          passar(s, 12);
          s.corrupcao = Math.max(0, s.corrupcao - 5);
          atributo(s, 'corpo', 0.3);
          reputacao(s, 'lamparina', 2);
          return 'Uma estação inteira de picareta no gelo do lago e, à noite, uma hora no banco de pedra. O suor sai roxo nas primeiras semanas e claro nas últimas. (Corrupção −5; Corpo +0,3.)';
        },
      },
      {
        texto: 'Pagar 25 de prata por uma semana no banco',
        disponivel: (s) => s.prata >= 25,
        exige: '25 de prata.',
        efeito(s) {
          s.prata -= 25;
          passar(s, 1);
          s.corrupcao = Math.max(0, s.corrupcao - 3);
          return 'Uma semana de vapor, caldo amargo e sono pesado. O monge da porta conta as moedas na sua frente e manda o troco de volta em forma de um cobertor. (Corrupção −3.)';
        },
      },
      {
        texto: 'Ficar no banco além da hora que os monges permitem',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['fluxo'], 12)) {
            s.corrupcao = Math.max(0, s.corrupcao - 6);
            atributo(s, 'fluxo', 0.3);
            return 'Na terceira hora, o vapor fica frio na pele, e você sente o Qi selvagem soltar das paredes dos meridianos como musgo de pedra molhada. O monge da porta abre, vê você ainda de pé e fecha de novo sem dizer nada. (Corrupção −6; Fluxo +0,3.)';
          }
          ferir(s, 9);
          s.corrupcao = Math.max(0, s.corrupcao - 2);
          return 'Na terceira hora, a sala gira. Os monges tiram você do banco sem sentidos e com os lábios roxos, e o monge da porta corta o seu tempo no banco pela metade. (Corrupção −2.)';
        },
      },
    ],
  },
  // ——— volta ———
  {
    id: 'lamparina-ahn-ensina',
    regiao: 'lamparina',
    soAgenda: true,
    titulo: 'O que Ahn sabe',
    condicao: (s) => tem(s, 'escondeu-o-hospede'),
    texto: () =>
      'Ahn Ui-jun ainda varre o pátio. Ninguém mais subiu de Ohak por causa dele. Quando você passa, ele encosta a vassoura e diz a frase mais longa que alguém já ouviu dele: "No Bambuzal, a gente aprendia a beber o Qi selvagem sem cair. Eu bebi demais e caí do mesmo jeito. A parte de não cair eu posso ensinar."',
    opcoes: [
      {
        texto: 'Aprender com ele a respiração do Bambuzal',
        efeito(s) {
          passar(s, 4);
          s.corrupcao = Math.max(0, s.corrupcao - 3);
          atributo(s, 'fluxo', 0.5);
          return 'Um mês de manhãs no pátio gelado. É uma respiração que segura o Qi selvagem na garganta e o deixa sair antes de descer. Ahn corrige o seu peito com dois dedos e nunca explica de onde tirou aquilo. (Corrupção −3; Fluxo +0,5.)';
        },
      },
      {
        texto: 'Perguntar quem ele viu cair na névoa',
        efeito(s) {
          atributo(s, 'mente', 0.5);
          reputacao(s, 'bambuzal', 1);
          return 'Ele diz quatro nomes, devagar, como quem conta degrau. Um era irmão dele. Depois, conta em que trilha do Bambuzal a névoa fica mais grossa ao entardecer, e por qual ninguém deve entrar sozinho. (Mente +0,5.)';
        },
      },
    ],
  },
];
