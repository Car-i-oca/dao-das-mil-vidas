import type { Estado } from '../core/estado';
import { atributo, faz, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { estacao, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Evento } from './eventos';

/**
 * Bambuzal, Estepe e Seoha, lote 2 (2026-12-15): mais uma cena livre em cada região, para quem é de fora.
 * A noviça no cesto de brotos, o professor de letras dos clãs e o sino do mercado de Seoha.
 * Depois, na mesma tarde: o sal dos cavalos, na Estepe, fora do inverno, e a volta dele quatro anos depois.
 */
const idade = (s: Estado) => 15 + Math.floor(s.semana / 48);

export const EVENTOS_BAMBUZAL_ESTEPE_SEOHA: Evento[] = [
  {
    id: 'bambuzal-o-cesto-de-brotos',
    regiao: 'bambuzal',
    titulo: 'O cesto de brotos',
    condicao: (s) => estacao(s) === 'Primavera' && s.seita !== 'lua-afogada',
    texto: () =>
      'Na primavera, as velhas da beira do Bambuzal cortam brotos para vender em Yeonseong. Sung Bun-i, a mais velha delas, pede ajuda para carregar o cesto até a estrada. O cesto pesa demais para ser só broto. Lá dentro, debaixo das folhas, uma menina de uns nove anos, de cabeça raspada, segura a respiração. Na trilha de trás, dois rezadores da Lua Afogada perguntam de casa em casa por uma noviça que fugiu na véspera do primeiro gole da tigela.',
    opcoes: [
      {
        texto: 'Carregar o cesto até a estrada como se fosse só broto',
        efeito(s) {
          passar(s, 1);
          marcar(s, 'tirou-a-novica-do-bambuzal');
          if (teste(s, ['presenca', 'corpo'], 11)) {
            return 'Você passa pelos rezadores com o cesto nas costas, reclamando do peso dos brotos deste ano. Um deles ainda enfia a mão nas folhas de cima e tira um broto. Na estrada, Bun-i entrega a menina a uma carroça de arroz que desce para Yeonseong e volta para casa com o cesto vazio.';
          }
          reputacao(s, 'bambuzal', -2);
          iniciarCombate(s, 'rezador-lua', Math.max(2, s.reino), 'O rezador enfia a mão no cesto e encontra um braço. A menina grita, e Bun-i corre para a estrada com ela.');
          return 'Você firma os pés na trilha, com o cesto ainda nas costas.';
        },
      },
      {
        texto: 'Avisar os rezadores onde está a noviça',
        efeito(s) {
          s.prata += 12;
          reputacao(s, 'bambuzal', 3);
          marcar(s, 'entregou-a-novica');
          return 'Os rezadores tiram a menina do cesto pelo braço. Um deles põe doze de prata na sua mão e diz que a Lua lembra de quem ajuda. Bun-i despeja os brotos no chão, um por um, e não fala mais com você.';
        },
      },
      {
        texto: 'Ensinar a Bun-i a trilha do brejo, longe dos rezadores',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'mente', 0.2);
          marcar(s, 'tirou-a-novica-do-bambuzal');
          return 'Você desenha na terra, com um graveto, a trilha do brejo, que sai na estrada sem passar pelas casas, onde os rezadores não pisam por causa das sanguessugas. Bun-i apaga o desenho com o pé depois de olhar e sai antes de escurecer, com o cesto nas costas. Na manhã seguinte, os rezadores ainda batem de porta em porta. (Mente +0,2.)';
        },
      },
    ],
  },
  {
    id: 'estepe-o-professor-de-letras',
    regiao: 'estepe',
    titulo: 'O professor de letras',
    condicao: (s) => estacao(s) === 'Inverno' && s.seita !== 'setimo-vento',
    texto: () =>
      'Numa tenda de feltro do acampamento de inverno, um escrivão de Yeonseong chamado Ga Jeong-hun ensina as crianças dos clãs a ler, riscando letras numa tábua com carvão. Ele cobra em queijo e lã. Hoje de manhã, um capitão do khan derrubou a tábua com a ponta da lança. "Criança que aprende letra de Yeonseong acaba vendendo cavalo para Yeonseong." Jeong-hun junta o carvão do chão e pede ajuda para dar aula até o fim do inverno.',
    opcoes: [
      {
        texto: 'Dar aula com ele o resto do inverno',
        efeito(s) {
          passar(s, 12);
          atributo(s, 'mente', 0.6);
          reputacao(s, 'estepe', 3);
          marcar(s, 'ensinou-as-letras-na-estepe');
          return 'Vocês mudam a aula para a tenda da avó mais velha do acampamento, onde nenhum capitão entra sem ser convidado. No fim do inverno, onze crianças sabem ler os números de um papel, e uma delas lê para o pai o preço que um comprador de Yeonseong escreveu pelos cavalos dele: a metade do que tinha dito em voz alta. (Mente +0,6.)';
        },
      },
      {
        texto: 'Falar com o capitão em nome das famílias',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 11)) {
            reputacao(s, 'estepe', 5);
            atributo(s, 'presenca', 0.4);
            marcar(s, 'ensinou-as-letras-na-estepe');
            return 'Você leva ao capitão três mães e um avô que vendeu o rebanho por um papel que não sabia ler. Ele escuta de braços cruzados. No fim, manda pôr a tábua de pé e avisa que, se alguma criança for vender cavalo em Yeonseong, o professor responde por ela. (Presença +0,4.)';
          }
          reputacao(s, 'estepe', -1);
          iniciarCombate(s, 'batedor-vento', Math.max(1, s.reino), 'O capitão não quer ouvir gente de fora. Ele aponta para você com o queixo, e um dos batedores desce do cavalo para resolver a questão no chão.');
          return 'Você começa a falar pelas famílias na frente da tenda do capitão. Ganhe ou perca, a tábua continua no chão.';
        },
      },
      {
        texto: 'Acompanhar Jeong-hun de volta a Yeonseong',
        efeito(s) {
          passar(s, 4);
          s.regiao = 'yeonseong';
          reputacao(s, 'estepe', -2);
          s.prata += 6;
          return 'Ele vai calado o caminho todo, com a tábua amarrada nas costas. Na porta de Yeonseong, paga a sua companhia com seis de prata e diz que vai procurar trabalho na banca de algum escrevedor da praça.';
        },
      },
    ],
  },
  {
    id: 'estepe-o-sal-dos-cavalos',
    regiao: 'estepe',
    titulo: 'O sal dos cavalos',
    condicao: (s) => estacao(s) !== 'Inverno' && s.seita !== 'setimo-vento',
    texto: () =>
      'Os cavalos de uma família de pastores lambem as estacas da tenda, o couro das selas e até a mão de quem chega. A pedra de sal que pendia do mastro acabou na primavera, e o mascate que vendia sal não passou este ano. A avó Ham Geum-rye explica, sem pressa, que cavalo sem sal fica fraco das pernas em poucas semanas. O neto dela, Gu-hwan, quer ir sozinho ao leito seco do lago, a dois dias de cavalo, onde o sal brota do chão. Ela não deixa.',
    opcoes: [
      {
        texto: 'Ir com Gu-hwan ao leito seco do lago',
        efeito(s) {
          passar(s, 2);
          if (teste(s, ['corpo', 'fluxo'], 11)) {
            reputacao(s, 'estepe', 3);
            atributo(s, 'corpo', 0.4);
            marcar(s, 'trouxe-o-sal-de-geum-rye');
            return 'O leito do lago é branco até onde a vista alcança e queima os olhos ao meio-dia. Vocês cortam o sal em placas com a machadinha, de madrugada, antes de o sol esquentar a crosta. Na volta, os cavalos sentem o cheiro do sal ainda longe do acampamento e vêm ao encontro de vocês sem que ninguém chame. (Corpo +0,4.)';
          }
          ferir(s, 3);
          return 'No segundo dia, a crosta cede debaixo do seu pé e a lama salgada entra numa ferida velha. Gu-hwan puxa você para fora e traz o sal sozinho no próprio cavalo. A avó agradece aos dois e serve o chá primeiro ao neto.';
        },
      },
      {
        texto: 'Comprar sal para eles na próxima feira',
        disponivel: (s) => s.prata >= 5,
        exige: '5 de prata.',
        efeito(s) {
          s.prata -= 5;
          passar(s, 1);
          reputacao(s, 'estepe', 2);
          marcar(s, 'trouxe-o-sal-de-geum-rye');
          return 'Na feira da divisa, o sal de Yeonseong custa o dobro do ano passado, e o vendedor jura que a culpa é das chuvas. Você volta com dois sacos. Geum-rye pendura um no mastro e guarda o outro debaixo da cama, sem dizer para quê.';
        },
      },
      {
        texto: 'Ferver a água salobra do poço velho até sobrar sal no fundo da panela',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['mente', 'fluxo'], 11)) {
            reputacao(s, 'estepe', 3);
            atributo(s, 'mente', 0.4);
            marcar(s, 'ensinou-a-ferver-o-sal');
            return 'O poço velho foi abandonado porque a água amargava. Você passa dois dias limpando o poço e a panela grande, e depois deixa o fogo de esterco queimando a noite inteira debaixo da panela grande, e de manhã há uma crosta cinzenta no fundo. Os cavalos a lambem como se fosse mel. Geum-rye manda o neto aprender a manter o fogo baixo. (Mente +0,4.)';
          }
          return 'A água ferve a noite toda e deixa no fundo uma lama escura e amarga que os cavalos cheiram e recusam. Gu-hwan não diz nada, mas no dia seguinte começa a preparar o cavalo para o lago.';
        },
      },
    ],
  },
  {
    id: 'estepe-o-sal-de-gu-hwan',
    regiao: 'estepe',
    titulo: 'O sal de Gu-hwan',
    condicao: (s) => faz(s, 'trouxe-o-sal-de-geum-rye', 4) || faz(s, 'ensinou-a-ferver-o-sal', 4),
    texto: (s) =>
      (tem(s, 'ensinou-a-ferver-o-sal')
        ? 'No poço velho, onde você deixou uma panela fervendo a noite inteira anos atrás, agora há seis panelas e um telheiro de feltro. '
        : 'Na beira do leito seco do lago, aonde Gu-hwan queria ir sozinho anos atrás, há agora uma trilha batida de carroças. ') +
      'Gu-hwan tem barba e três ajudantes, e vende sal aos clãs pela metade do preço da feira da divisa. A avó Geum-rye já não monta, mas ainda conta os sacos. Hoje chegou um mercador de Yeonseong, Gye Deok-bae, que quer comprar todo o sal do ano de uma vez, por mais prata do que Gu-hwan já viu de uma vez só. Gu-hwan pede a sua opinião antes de responder.',
    opcoes: [
      {
        texto: 'Aconselhar que ele venda tudo ao mercador',
        efeito(s) {
          s.prata += 5;
          reputacao(s, 'estepe', -2);
          marcar(s, 'aconselhou-gu-hwan-a-vender');
          return 'Gu-hwan vende e insiste em lhe dar cinco de prata pelo conselho. Com o resto, compra um rebanho. No inverno seguinte, os clãs que compravam de Gu-hwan passam a comprar de Deok-bae, pelo preço que ele quiser. Na tenda de Geum-rye, ninguém fala disso na sua frente. (Prata +5.)';
        },
      },
      {
        texto: 'Aconselhar que ele continue vendendo aos clãs',
        efeito(s) {
          reputacao(s, 'estepe', 3);
          atributo(s, 'presenca', 0.3);
          marcar(s, 'aconselhou-gu-hwan-a-ficar');
          return 'Ele manda o mercador embora com um saco de presente, para não fazer inimigo. Deok-bae aceita o saco e diz que volta no ano que vem com um preço maior. Geum-rye serve o chá com sal a você antes do neto. (Presença +0,3.)';
        },
      },
      {
        texto: 'Ir com a caravana dele até a feira da divisa e vender lá, sem atravessador',
        efeito(s) {
          passar(s, 3);
          if (teste(s, ['corpo', 'presenca'], 12)) {
            reputacao(s, 'estepe', 2);
            atributo(s, 'corpo', 0.3);
            s.prata += 4;
            marcar(s, 'aconselhou-gu-hwan-a-ficar');
            return 'Três semanas de estrada com quatro carroças. Na feira, os vendedores de Yeonseong baixam o preço no segundo dia para não perder freguês, e o sal da estepe acaba antes do deles. Gu-hwan divide o lucro e lhe dá quatro de prata. (Corpo +0,3, prata +4.)';
          }
          ferir(s, 3);
          reputacao(s, 'estepe', -1);
          return 'Na segunda noite, uma carroça tomba num barranco e você fica embaixo da carga até os ajudantes cavarem. Gu-hwan volta com metade do sal e manda chamar Deok-bae no dia seguinte.';
        },
      },
    ],
  },
  {
    id: 'seoha-o-sino-do-mercado',
    regiao: 'seoha',
    titulo: 'O sino do mercado',
    condicao: (s) => idade(s) >= 16,
    texto: () =>
      'No alto da torre do mercado de Seoha ainda pende o sino de bronze que marcava a abertura das bancas. Três saqueadores armaram uma roldana e querem descer o sino para vender o bronze. Um rapaz magro, Yook Dal-bong, neto do último sineiro, está sentado no degrau da torre com uma barra de ferro no colo. "Meu avô tocou esse sino até a febre levar ele, no ano 61."',
    opcoes: [
      {
        texto: 'Ajudar os saqueadores a descer o sino, por uma parte',
        efeito(s) {
          passar(s, 1);
          s.prata += 18;
          reputacao(s, 'seoha', -4);
          marcar(s, 'vendeu-o-sino-de-seoha');
          return 'O sino desce em meio dia, com você e os três puxando a corda da roldana. Dal-bong não levanta do degrau. Um carroceiro que compra metal das ruínas carrega o bronze na mesma noite e paga a sua parte: dezoito de prata.';
        },
      },
      {
        texto: 'Ficar ao lado de Dal-bong no degrau da torre',
        efeito(s) {
          reputacao(s, 'seoha', 3);
          marcar(s, 'guardou-o-sino-de-seoha');
          iniciarCombate(s, 'saqueador-ruinas', Math.max(1, s.reino), 'O maior dos saqueadores larga a corda da roldana e vem com um pé de cabra na mão.');
          return 'Você sobe dois degraus e se senta ao lado de Dal-bong.';
        },
      },
      {
        texto: 'Subir a torre e tocar o sino antes que ele desça',
        efeito(s) {
          passar(s, 1);
          marcar(s, 'guardou-o-sino-de-seoha');
          if (teste(s, ['presenca', 'corpo'], 11)) {
            atributo(s, 'presenca', 0.3);
            reputacao(s, 'seoha', 3);
            return 'Você sobe pela escada de dentro e puxa a corda com as duas mãos. O som rola por cima das casas vazias, e os Velados do templo ao lado saem para a praça, um atrás do outro, como faziam na hora das bancas. Os saqueadores largam a roldana e vão embora. Dal-bong passa a noite no alto da torre. (Presença +0,3.)';
          }
          reputacao(s, 'seoha', 1);
          iniciarCombate(s, 'saqueador-ruinas', Math.max(1, s.reino), 'Um saqueador sobe a escada da torre atrás de você e agarra o seu tornozelo antes que você alcance a corda.');
          return 'Você corre para a escada de dentro da torre.';
        },
      },
    ],
  },
];
