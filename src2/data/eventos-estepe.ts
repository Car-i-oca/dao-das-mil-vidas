import type { Estado } from '../core/estado';
import { afeicao, atributo, ferir, lembrar, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import { qiMax } from '../core/cultivo';
import type { Evento } from './eventos';

/**
 * Estepe de Ferro, lote 2 (2026-12-15). Todas as cenas da Estepe pediam ser do Sétimo Vento ou ter
 * alguma marca antes; quem chegava de fora não encontrava nada. Cinco cenas abertas a todos e duas voltas.
 * Toda marca nova pesa na conduta (conduta-marcas.ts) ou é lida por uma volta deste arquivo.
 */

const idade = (s: Estado) => 15 + Math.floor(s.semana / 48);

export const EVENTOS_ESTEPE: Evento[] = [
  {
    id: 'estepe-as-pedras-de-ima',
    regiao: 'estepe',
    titulo: 'As pedras de ímã',
    texto: () =>
      'No meio do capim seco, três pedras pretas da altura de um homem. A fivela do seu cinto puxa na direção delas, e uma caravana de Yeonseong está parada ao lado, com as rodas de ferro grudadas no chão. Os pastores dizem que quem senta entre as pedras sente o sangue andar ao contrário.',
    opcoes: [
      {
        texto: 'Sentar entre as pedras e meditar até a noite',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['fluxo', 'mente'], 10)) {
            atributo(s, 'fluxo', 0.8);
            s.qi = Math.min(qiMax(s), s.qi + 10);
            marcar(s, 'meditou-nas-pedras');
            return 'Na primeira hora, o Qi puxa para as pedras como água para um ralo. Na terceira, você aprende a segurar. Quando a lua sobe, o Qi corre pelos meridianos mais firme do que antes. (Fluxo +0,8; Qi +10.)';
          }
          ferir(s, 4);
          return 'O Qi escapa pelas mãos e pelos pés, e você não consegue segurar. Acorda no capim, com o nariz sangrando e um pastor de cabras olhando de cima. "Todo mundo tenta uma vez", ele diz, e vai embora.';
        },
      },
      {
        texto: 'Ajudar a caravana a desgrudar as rodas',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'corpo', 0.4);
          s.prata += 6;
          reputacao(s, 'yeonseong', 2);
          return 'O truque é tirar as rodas de ferro e rolar as carroças em toras de capim trançado até o fim da faixa preta. Leva o dia inteiro. O caravaneiro paga 6 de prata e jura que da próxima vez dá a volta pelo norte. (Corpo +0,4.)';
        },
      },
      {
        texto: 'Arrancar as tachas de ferro das caixas enquanto eles discutem',
        efeito(s) {
          if (teste(s, ['mente'], 9)) {
            s.prata += 12;
            marcar(s, 'roubou-a-caravana-presa');
            return 'Enquanto o caravaneiro grita com os carregadores, você solta as tachas de ferro das caixas com uma faca. Ferro bom vale prata em Cheolsan: 12, na primeira forja. A caravana só percebe quando a primeira caixa abre no caminho.';
          }
          ferir(s, 3);
          reputacao(s, 'yeonseong', -3);
          marcar(s, 'roubou-a-caravana-presa');
          return 'O ímã puxa a faca da sua mão, e ela bate na roda com um estalo que todo mundo ouve. O caravaneiro manda um carregador atrás de você até a beira do capim alto. Você escapa com a canela cortada e sem um prego.';
        },
      },
    ],
  },
  {
    id: 'estepe-a-egua-no-temporal',
    regiao: 'estepe',
    titulo: 'A égua no temporal',
    texto: () =>
      'Um temporal seco, só de vento e poeira, cai sobre a pradaria. Num buraco entre duas pedras, uma égua de crina trançada com fitas vermelhas tenta parir deitada, e o potro vem virado. As fitas são de um clã do Sétimo Vento. Não há cavaleiro nenhum à vista.',
    opcoes: [
      {
        texto: 'Desvirar o potro com as mãos',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['corpo', 'mente'], 10)) {
            reputacao(s, 'estepe', 5);
            marcar(s, 'salvou-a-egua');
            return 'Você enfia o braço até o cotovelo, acha as patas e vira o potro na contração seguinte. Ele sai inteiro e já tenta morder. Ao amanhecer, três cavaleiros chegam seguindo o rastro da égua, olham o potro de pé e dividem com você o odre de leite de égua.';
          }
          reputacao(s, 'estepe', 2);
          ferir(s, 3);
          return 'O coice acerta seu ombro antes de você achar as patas. O potro nasce morto, e a égua vive. Os cavaleiros que chegam de manhã não dizem nada; um deles enrola o potro numa manta e o leva atravessado na sela.';
        },
      },
      {
        texto: 'Tirar o potro e levá-lo para vender',
        efeito(s) {
          passar(s, 1);
          s.prata += 25;
          marcar(s, 'roubou-o-potro');
          s.agenda.push({ ano: ano(s) + 2, id: 'estepe-o-cla-do-potro' });
          return 'Você vira o potro só para tirá-lo, deixa a égua deitada no buraco e corta as fitas da crina dela, para ninguém saber de onde ele veio. Leva o potro amarrado até a cidade. Um mercador da Estepe paga 25 de prata sem perguntar e fica um bom tempo passando a mão na crina dele.';
        },
      },
      {
        texto: 'Correr atrás do clã para avisar',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'corpo', 0.3);
          reputacao(s, 'estepe', 3);
          return 'Você corre contra o vento até achar as tendas e um menino que entende os seus gestos. Os cavaleiros saem a galope. Quando você volta a pé, ao meio-dia, a égua e o potro já estão no acampamento, e alguém guardou para você uma tigela de carne seca. (Corpo +0,3.)';
        },
      },
    ],
  },
  {
    id: 'estepe-a-luta-de-cinturao',
    regiao: 'estepe',
    titulo: 'A luta de cinturão',
    condicao: (s) => idade(s) >= 17,
    texto: () =>
      'No fim do verão, os clãs se juntam para trocar cavalos e lutar de cinturão: cada lutador agarra o cinto do outro, e perde quem tocar o chão com qualquer coisa além dos pés. Quem vem de fora também pode entrar. Antes da sua vez, um apostador de Yeonseong cochicha que paga 20 de prata se você cair na segunda rodada.',
    opcoes: [
      {
        texto: 'Lutar para ganhar',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 12)) {
            s.prata += 15;
            reputacao(s, 'estepe', 6);
            marcar(s, 'venceu-o-cinturao');
            return 'Três lutas. Na última, o filho de um chefe de clã, mais pesado que você, tenta levantar você pelo cinto e descobre que não consegue. Você o derruba de lado. O prêmio são 15 de prata e um cinto de couro trançado que os cavaleiros respeitam de longe.';
          }
          ferir(s, 4);
          reputacao(s, 'estepe', 2);
          return 'Você ganha a primeira e perde a segunda com as costas no capim e o ar fora do peito. O vencedor levanta você pelo cinto e bate no seu ombro antes de ir para a próxima luta.';
        },
      },
      {
        texto: 'Aceitar a prata e cair na segunda rodada',
        efeito(s) {
          s.prata += 20;
          marcar(s, 'vendeu-a-luta');
          return 'Você cai de um jeito que parece honesto. O apostador paga 20 de prata atrás das tendas. Mais tarde, o adversário passa por você e diz, baixo: "Você soltou o cinto antes de eu puxar." E segue para a tenda dos chefes.';
        },
      },
      {
        texto: 'Contar aos chefes de clã sobre o apostador',
        efeito(s) {
          reputacao(s, 'estepe', 4);
          reputacao(s, 'yeonseong', -2);
          marcar(s, 'denunciou-o-apostador');
          return 'Os chefes ouvem, mandam buscar o apostador e tiram dele a camisa e a última moeda, na frente de todos. Ele sai da festa a pé, de volta para Yeonseong. Você não luta naquele ano, mas come na tenda dos chefes.';
        },
      },
    ],
  },
  {
    id: 'estepe-o-velho-que-fica',
    regiao: 'estepe',
    titulo: 'O velho que ficou',
    texto: () =>
      'O clã levantou acampamento ao amanhecer, rumo ao sul, onde ainda há capim. Ficou para trás um velho sentado numa manta, com um odre de água, uma lança sem ponta e um cavalo tão velho quanto ele. Na estepe que seca, é o costume: quem não aguenta a viagem escolhe ficar. Ele cumprimenta você como se fosse visita.',
    opcoes: [
      {
        texto: 'Levar o velho e o cavalo até o clã',
        efeito(s) {
          passar(s, 3);
          atributo(s, 'corpo', 0.4);
          reputacao(s, 'estepe', 4);
          marcar(s, 'levou-o-velho-ao-cla');
          s.agenda.push({ ano: ano(s) + 3, id: 'estepe-o-neto-do-velho' });
          return 'Três semanas a pé, puxando o cavalo, com o velho reclamando de cada pedra. No acampamento novo, a filha dele chora, e o chefe do clã não sabe se agradece ou se fica ofendido. Decide agradecer. O velho já está reclamando da tenda. (Corpo +0,4.)';
        },
      },
      {
        texto: 'Sentar com ele e ouvir o que ele sabe',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'mente', 0.6);
          atributo(s, 'presenca', 0.3);
          return 'Ele fala de três guerras, de dois khans e de uma mulher de Ohak que lutava com uma espada de madeira. Ensina como se lê o vento pelo capim e onde a lança entra num cavaleiro de armadura. Quando você vai embora, ele já está cochilando. (Mente +0,6; Presença +0,3.)';
        },
      },
      {
        texto: 'Levar o cavalo, que ele não vai mais usar',
        efeito(s) {
          s.prata += 10;
          reputacao(s, 'estepe', -4);
          marcar(s, 'levou-o-cavalo-do-velho');
          return 'O velho não reage. Só segura a lança sem ponta no colo. O cavalo vale 10 de prata num mercado de Cheolsan, e o mercador repara na marca do clã e baixa o preço por causa dela. Na estepe, a notícia chega antes de você.';
        },
      },
    ],
  },
  {
    id: 'estepe-o-mensageiro-morto',
    regiao: 'estepe',
    titulo: 'A carta do mensageiro',
    texto: () =>
      'Um cavalo de sela vazia pasta na beira da estrada. A cem passos, o cavaleiro: um mensageiro de Yeonseong com uma flecha nas costas. No bornal dele, uma carta selada do magistrado para um chefe de clã chamado Byeon Dal-ho, prometendo prata e terra se ele deixar a fronteira aberta na próxima lua.',
    opcoes: [
      {
        texto: 'Levar a carta ao khan Tae Ma-seok',
        efeito(s) {
          passar(s, 2);
          reputacao(s, 'estepe', 7);
          reputacao(s, 'yeonseong', -4);
          afeicao(s, 'khan', 4);
          lembrar(s, 'khan', 'trouxe a carta do magistrado para Byeon Dal-ho');
          marcar(s, 'levou-a-carta-ao-khan');
          return 'O khan lê a carta duas vezes, dobra e guarda dentro da bota. Não diz nada sobre Byeon Dal-ho. Uma lua depois, você ouve que o clã dele foi mandado vigiar o deserto do norte, onde não há fronteira nenhuma para abrir.';
        },
      },
      {
        texto: 'Entregar a carta a Byeon Dal-ho, como manda o selo',
        efeito(s) {
          passar(s, 1);
          s.prata += 15;
          reputacao(s, 'yeonseong', 3);
          marcar(s, 'entregou-a-carta-a-byeon-dal-ho');
          return 'Byeon Dal-ho lê a carta na porta da tenda, olha para você e entende tudo: que você leu, que sabe e que pode contar. Dá 15 de prata "pela viagem" e um aperto de mão que não solta enquanto ele não termina de falar do tempo.';
        },
      },
      {
        texto: 'Enterrar o mensageiro e queimar a carta',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'presenca', 0.3);
          return 'A carta queima rápido; o mensageiro demora mais para enterrar, porque o chão da estepe é duro. Você fica com o cavalo de sela por uma semana, depois solta perto de um clã. O que quer que o magistrado quisesse, ninguém na fronteira vai saber por você. (Presença +0,3.)';
        },
      },
    ],
  },
  // ——— voltas ———
  {
    id: 'estepe-o-cla-do-potro',
    regiao: 'estepe',
    soAgenda: true,
    titulo: 'As fitas vermelhas',
    condicao: (s) => tem(s, 'roubou-o-potro'),
    texto: () =>
      'Três cavaleiros com fitas vermelhas na crina dos cavalos cercam você no capim. O mais novo puxa pela rédea um cavalo baio de dois anos, que você reconhece pelo jeito de mexer as orelhas. "Tivemos que comprar de volta do mercador o que já era nosso. Ele disse quem vendeu. A égua ainda manca do parto."',
    opcoes: [
      {
        texto: 'Pagar o preço do potro (30 de prata)',
        disponivel: (s) => s.prata >= 30,
        exige: '30 de prata.',
        efeito(s) {
          s.prata -= 30;
          reputacao(s, 'estepe', 2);
          marcar(s, 'pagou-o-potro');
          return 'Você conta 30 de prata na mão do mais velho, que conta de novo, devagar. Ele guarda a prata no bornal e vira o cavalo sem se despedir. O mais novo ainda olha para trás duas vezes antes de sumir no capim.';
        },
      },
      {
        texto: 'Lutar com o mais novo pela dívida',
        efeito(s) {
          iniciarCombate(s, 'batedor-vento', Math.max(1, s.reino), 'O cavaleiro mais novo desmonta e tira a lança das costas. Os outros dois abrem espaço no capim.');
          return 'Os dois mais velhos desmontam também, mas só para assistir.';
        },
      },
      {
        texto: 'Dizer que o potro foi achado abandonado',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 13)) {
            marcar(s, 'mentiu-ao-cla-do-potro');
            return 'Você conta a história com tanto detalhe, a égua fugindo e o temporal, que o mais velho hesita. Eles vão embora sem a prata, discutindo entre si na língua dos clãs.';
          }
          reputacao(s, 'estepe', -6);
          ferir(s, 4);
          marcar(s, 'mentiu-ao-cla-do-potro');
          return 'O mais velho tira do bornal as fitas vermelhas que você cortou da crina da égua. Você as largou no buraco das pedras, e um pastor achou. A lança dele bate de lado no seu ombro, com força para doer e não para matar.';
        },
      },
    ],
  },
  {
    id: 'estepe-o-neto-do-velho',
    regiao: 'estepe',
    soAgenda: true,
    titulo: 'A lança sem ponta',
    condicao: (s) => tem(s, 'levou-o-velho-ao-cla'),
    texto: () =>
      'Um rapaz alcança você a galope e desmonta sem parar o cavalo. Traz a lança sem ponta do velho, agora com ponta nova de ferro de Cheolsan. "Meu avô morreu no inverno, na tenda, com a família. Pediu que isto fosse para quem o trouxe. E pediu que eu aprendesse com você o que ele não teve tempo de ensinar."',
    opcoes: [
      {
        texto: 'Treinar o rapaz por uma estação',
        efeito(s) {
          passar(s, 12);
          atributo(s, 'corpo', 0.5);
          atributo(s, 'presenca', 0.6);
          reputacao(s, 'estepe', 5);
          marcar(s, 'treinou-o-neto-do-velho');
          return 'Uma estação inteira no capim. Ele cai do cavalo menos a cada semana, e você descobre, explicando, por que os seus golpes saem do jeito que saem. Quando ele volta ao clã, os cavaleiros mais velhos param para ver como ele monta. (Corpo +0,5; Presença +0,6.)';
        },
      },
      {
        texto: 'Aceitar a lança e mandar o rapaz de volta',
        efeito(s) {
          atributo(s, 'corpo', 0.2);
          reputacao(s, 'estepe', 2);
          return 'A lança tem o peso certo, e o cabo está liso de sessenta anos de mão. O rapaz não esconde a decepção, mas monta e vai. Você treina com ela até o fim do ano, e os golpes de estocada ficam um palmo mais longos. (Corpo +0,2.)';
        },
      },
    ],
  },
];
