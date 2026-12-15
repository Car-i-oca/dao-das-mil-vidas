import type { Estado } from '../core/estado';
import { atributo, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, estacao, passar } from '../core/tempo';
import type { Evento } from './eventos';

/**
 * Lamparina Fria, lote 2 (2026-12-15). Quase todas as cenas do mosteiro eram para quem vestia o hábito,
 * e quem subia de fora via três. Três cenas novas e uma volta, nenhuma repetindo o fugitivo caçado pela Lâmina. A sala do vapor é o jeito de quem não é
 * monge tratar a corrupção, que é o que o mosteiro faz pelo mundo (mundo.md).
 * Toda marca nova pesa na conduta (conduta-marcas.ts) ou é lida pela volta deste arquivo.
 * Depois, na mesma tarde: a carta ditada de um febril do Cais.
 */

const forasteiro = (s: Estado) => s.seita !== 'lamparina-fria';

export const EVENTOS_LAMPARINA_2: Evento[] = [
  {
    id: 'lamparina-o-hospede-dos-fundos',
    regiao: 'lamparina',
    titulo: 'O hóspede da cela dos fundos',
    condicao: (s) => forasteiro(s) && s.reino >= 1,
    texto: () =>
      'Na cela ao lado da sua mora um homem magro que varre a neve do pátio e não fala com ninguém. Os monges o chamam de Ahn. Dizem que serviu ao Culto da Lua Afogada no Bambuzal e subiu sozinho para largar o Qi selvagem. Esta noite, os monges estão na vigília do salão alto, que ninguém interrompe, e você acorda com Ahn batendo na sua porta. As veias do pescoço dele estão roxas. "Tem uma jarra debaixo da tábua solta da minha cela. Um gole e passa. Eu não consigo abrir sozinho, as mãos não param."',
    opcoes: [
      {
        texto: 'Levar Ahn até o lago gelado e pôr as mãos dele na água',
        efeito(s) {
          passar(s, 1);
          marcar(s, 'segurou-ahn-na-crise');
          s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-ahn-ensina' });
          if (teste(s, ['corpo', 'fluxo'], 11)) {
            reputacao(s, 'lamparina', 4);
            return 'Você arrasta Ahn pela neve até o lago, quebra o gelo com o calcanhar e segura os pulsos dele dentro da água. O frio puxa o Qi selvagem para as mãos, onde ele não faz mal. Ahn morde a manga até rasgar. Perto do amanhecer, as veias do pescoço voltam à cor de antes, e as mãos dele ficam roxas por uma semana.';
          }
          ferir(s, 6);
          reputacao(s, 'lamparina', 2);
          return 'Na beira do lago, ele acerta o cotovelo na sua boca e você escorrega no gelo, com metade do corpo na água. Mesmo assim, segura os pulsos dele lá dentro. Os monges descem da vigília antes do amanhecer e terminam o que você começou, com as mãos espalmadas nas costas dele.';
        },
      },
      {
        texto: 'Abrir a tábua e dar a jarra a ele',
        efeito(s) {
          marcar(s, 'deu-a-jarra-a-ahn');
          reputacao(s, 'lamparina', -4);
          return 'Um gole e o roxo some das veias, como ele prometeu. Ele dorme sentado. De manhã, o abade manda quebrar a jarra no pátio e manda Ahn de volta ao primeiro mês de jejum. Os monges não perguntam quem abriu a tábua.';
        },
      },
      {
        texto: 'Quebrar a jarra e correr para chamar os monges na vigília',
        efeito(s) {
          marcar(s, 'quebrou-a-jarra-de-ahn');
          reputacao(s, 'lamparina', 1);
          atributo(s, 'presenca', 0.2);
          return 'Você entra no salão alto no meio do canto, e a chama da lamparina de bronze treme com a porta aberta. Dois monges levantam sem uma palavra e descem. Ahn passa a noite amarrado à cama, gritando o nome de alguém. De manhã, ele varre o pátio como sempre e não olha na sua direção.';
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
      'A nevasca da noite derrubou a cerca de pedra, e os onze iaques do mosteiro sumiram no branco. Sem eles, não há manteiga para as lamparinas nem lã para o inverno. O monge pastor, um velho de mãos rachadas, conta os rastros que o vento ainda não apagou e balança a cabeça. Um iaque jovem, de chifre torto, veio sozinho até você e não quer sair do seu lado.',
    opcoes: [
      {
        texto: 'Sair na nevasca atrás dos outros dez',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['corpo', 'fluxo'], 11)) {
            reputacao(s, 'lamparina', 4);
            atributo(s, 'fluxo', 0.4);
            return 'Você segue o grunhido mais do que os rastros. Ao meio-dia, volta com nove iaques amarrados um no outro e o de chifre torto atrás, como cachorro. O décimo, o pastor acha de manhã, morto num barranco. Ele divide com você a manteiga do primeiro balde. (Fluxo +0,4.)';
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
          return 'Duas semanas de vento. Quando o céu abre, o pastor mostra como o iaque pisa diferente quando está com medo e quando está com fome. Vocês acham sete. Os outros três não aparecem. (Mente +0,5.)';
        },
      },
      {
        texto: 'Descer para Ohak com o iaque de chifre torto e vendê-lo aos aguadeiros',
        efeito(s) {
          passar(s, 1);
          s.prata += 14;
          marcar(s, 'levou-o-iaque');
          reputacao(s, 'lamparina', -3);
          return 'Os aguadeiros de Ohak pagam catorze de prata por um animal que sobe escada carregando dois barris. No planalto, os monges recolhem os dez que a nevasca espalhou, e o pastor procura o de chifre torto por uma semana inteira.';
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
      'Embaixo do mosteiro, os monges mantêm uma sala de pedra onde a água das fontes quentes sobe em vapor. Quem tem Qi selvagem no corpo senta ali até suar roxo. O monge da porta olha as veias do seu pulso e diz que no banco ninguém paga, mas quem senta trabalha: na lenha, no gelo ou na cozinha. Quem não tem tempo deixa prata para a lenha das caldeiras.',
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
        texto: 'Deixar 25 de prata para a lenha e ficar uma semana',
        disponivel: (s) => s.prata >= 25,
        exige: '25 de prata.',
        efeito(s) {
          s.prata -= 25;
          passar(s, 1);
          s.corrupcao = Math.max(0, s.corrupcao - 3);
          return 'Uma semana de vapor, caldo amargo e sono pesado. O monge da porta põe as moedas na caixa da lenha sem contar e traz um cobertor. (Corrupção −3.)';
        },
      },
      {
        texto: 'Ficar no banco além da hora que os monges permitem',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['fluxo', 'corpo'], 11)) {
            s.corrupcao = Math.max(0, s.corrupcao - 6);
            atributo(s, 'fluxo', 0.3);
            return 'Na terceira hora, o vapor fica frio na pele, e você sente o Qi selvagem soltar das paredes dos meridianos como musgo de pedra molhada. O monge da porta abre, vê você ainda no banco, de olhos abertos, e fecha de novo. (Corrupção −6; Fluxo +0,3.)';
          }
          ferir(s, 9);
          s.corrupcao = Math.max(0, s.corrupcao - 2);
          return 'Na terceira hora, a sala gira. Os monges tiram você do banco sem sentidos e com os lábios roxos, e o monge da porta manda você de volta para a cela. (Corrupção −2.)';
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
    condicao: (s) => tem(s, 'segurou-ahn-na-crise'),
    texto: () =>
      'Ahn Ui-jun ainda varre o pátio. Desde aquela noite, não teve outra crise. Quando você passa, ele encosta a vassoura e diz a frase mais longa que alguém já ouviu dele: "No Bambuzal, a gente aprendia a beber o Qi selvagem sem cair. Eu bebi demais e caí do mesmo jeito. A parte de não cair eu posso ensinar."',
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
          return 'Ele diz quatro nomes, devagar, como quem conta degraus. Um era irmão dele. Depois, conta em que trilha do Bambuzal a névoa fica mais grossa ao entardecer, e em qual ninguém deve entrar sozinho. (Mente +0,5.)';
        },
      },
    ],
  },
  {
    id: 'lamparina-o-livro-dos-curados',
    regiao: 'lamparina',
    titulo: 'O livro dos curados',
    condicao: (s) => s.seita !== 'lamparina-fria',
    texto: () =>
      'Na entrada do mosteiro, num nicho, fica o livro onde os monges escrevem o nome de cada febril que entra, com a aldeia e o ano. Myeong Yeong-su, um tropeiro que se curou ali neste verão e está para descer a montanha, puxa você de lado e explica: os mercadores de Yeonseong mandam gente copiar o livro a cada outono, e quem está nele não arruma mais carga para levar. "Só uma página. Ninguém olha o livro à noite."',
    opcoes: [
      {
        texto: 'Arrancar a página dele à noite',
        efeito(s) {
          marcar(s, 'arrancou-a-pagina-de-yeong-su');
          if (teste(s, ['fluxo', 'mente'], 11)) {
            return 'O monge da porta respira tão devagar que parece dormir. Você tira a página sem rasgar a costura e a entrega a Yeong-su no pátio, antes do sino. Ele a queima no braseiro dos febris e desce a montanha no mesmo dia.';
          }
          reputacao(s, 'lamparina', -3);
          return 'O monge da porta não dormia. Ele segura o seu pulso, devolve a página ao livro e não chama ninguém. Na manhã seguinte, o seu nome está escrito no livro, numa linha separada.';
        },
      },
      {
        texto: 'Pedir ao monge do livro que escreva "curado" ao lado do nome',
        efeito(s) {
          marcar(s, 'pediu-curado-no-livro');
          if (teste(s, ['presenca', 'mente'], 11)) {
            reputacao(s, 'lamparina', 2);
            atributo(s, 'presenca', 0.4);
            return 'O monge escuta, pega o pincel e passa a tarde inteira escrevendo "curado" e o ano ao lado de cada febril que já desceu a montanha. No outono, os copistas de Yeonseong copiam a palavra junto. Yeong-su arruma carga para levar ao Cais antes do inverno. (Presença +0,4.)';
          }
          return '"O livro diz quem entrou, não quem saiu", responde o monge, e volta a moer as raízes. Yeong-su agradece a tentativa e desce a montanha sem carga.';
        },
      },
      {
        texto: 'Dizer a ele que você não tem o direito de mexer no livro',
        efeito(s) {
          marcar(s, 'deixou-o-livro-dos-curados');
          return 'Yeong-su concorda com a cabeça, como quem já esperava a resposta. Na manhã seguinte, ele está na fila dos que pedem trabalho na cozinha do mosteiro, para passar o inverno sem descer.';
        },
      },
    ],
  },
  {
    id: 'lamparina-a-carta-ditada',
    regiao: 'lamparina',
    titulo: 'A carta ditada',
    condicao: (s) => forasteiro(s),
    texto: () =>
      'Na ala dos febris, um carroceiro do Cais chamado Nam Gyu-cheol pede a quem sabe escrever que ponha no papel uma carta para a filha, Hye-ji. Ele não sabe escrever, e as mãos dele tremem demais para segurar o pincel. Está no mosteiro há dois invernos, e a febre ainda sobe todas as noites. Quer que a carta diga que já está curado e que desce na primavera. A filha juntou dinheiro para a viagem de volta dele e só manda se souber que ele vai descer.',
    opcoes: [
      {
        texto: 'Escrever a carta como ele dita',
        efeito(s) {
          reputacao(s, 'lamparina', 1);
          marcar(s, 'escreveu-a-carta-de-gyu-cheol');
          return 'Ele dita devagar e repete duas vezes a parte da primavera. No fim, pede que você leia em voz alta e fecha os olhos para ouvir. Um tropeiro leva a carta serra abaixo, por Ohak. Nos dias seguintes, Gyu-cheol fica mais calmo do que os monges o tinham visto em dois invernos.';
        },
      },
      {
        texto: 'Convencê-lo a contar a verdade à filha',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 11)) {
            reputacao(s, 'lamparina', 2);
            atributo(s, 'presenca', 0.3);
            marcar(s, 'escreveu-a-verdade-a-hye-ji');
            return 'Você explica que a filha vai gastar o dinheiro na viagem do mesmo jeito, e à toa. Ele demora a responder. Depois dita outra carta: que a febre é teimosa, que os monges são bons, e que ela guarde o dinheiro para subir ela mesma no verão. (Presença +0,3.)';
          }
          marcar(s, 'escreveu-a-carta-de-gyu-cheol');
          return 'Ele vira o rosto para a parede assim que você começa a explicar. Você escreve a carta como ele quer, e ele nem pede para ouvir.';
        },
      },
      {
        texto: 'Recusar e pedir a um monge que escreva',
        efeito(s) {
          marcar(s, 'deixou-a-carta-ao-monge');
          return 'O monge que vem escrever é o mesmo que troca as compressas de Gyu-cheol toda noite. Você não fica para saber o que a carta diz.';
        },
      },
    ],
  },
];
