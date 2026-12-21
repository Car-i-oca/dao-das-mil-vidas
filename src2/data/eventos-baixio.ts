import type { Estado } from '../core/estado';
import { afeicao, atributo, corromper, ferir, lembrar, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import { qiMax } from '../core/cultivo';
import type { Evento } from './eventos';

/**
 * Baixio das Garças, lote 2 (2026-12-15). Três das cinco origens começam aqui e a região só tinha quatro cenas soltas,
 * então o começo da vida se repetia. Seis cenas novas e três que voltam anos depois.
 * Toda marca nova pesa na conduta (conduta-marcas.ts) ou é lida por uma volta deste arquivo.
 */

const idade = (s: Estado) => 15 + Math.floor(s.semana / 48);

export const EVENTOS_BAIXIO: Evento[] = [
  {
    id: 'baixio-a-garca-ferida',
    regiao: 'baixio',
    titulo: 'A garça de asa roxa',
    texto: () =>
      'No meio do arrozal, uma garça bate uma asa só. A outra está dura, com as penas tingidas de roxo até o ombro: ela pescou na água da Fenda. Quando você chega perto, ela não foge. Fica olhando, com o bico entreaberto, como quem espera para ver o que você vai fazer.',
    opcoes: [
      {
        texto: 'Prender a asa com uma tala de bambu',
        efeito(s) {
          passar(s, 2);
          if (teste(s, ['fluxo', 'mente'], 10)) {
            marcar(s, 'curou-a-garca');
            reputacao(s, 'baixio', 2);
            s.agenda.push({ ano: ano(s) + 2, id: 'baixio-a-garca-volta' });
            return 'Duas semanas trocando a tala e espremendo o roxo da pena com os dedos. No décimo quarto dia ela abre as duas asas, dá três passos pela lama e sobe. As crianças do dique juram que ela passou por cima da sua palafita antes de sumir.';
          }
          const c = corromper(s, 2);
          marcar(s, 'curou-a-garca');
          s.agenda.push({ ano: ano(s) + 2, id: 'baixio-a-garca-volta' });
          return `A tala sai torta e o roxo passa da pena para os seus dedos, que formigam por dias. A garça manca pelo arrozal uma semana inteira e, numa manhã, já não está lá. Ninguém viu se ela voou ou se a água levou. (Corrupção +${c}.)`;
        },
      },
      {
        texto: 'Torcer o pescoço e assar a garça',
        efeito(s) {
          const c = corromper(s, 4);
          atributo(s, 'corpo', 0.6);
          reputacao(s, 'baixio', -3);
          marcar(s, 'comeu-a-garca');
          return `A carne tem gosto de ferro e deixa a língua dormente. Durante a noite, o seu corpo esquenta como se tivesse corrido até o moinho e voltado. No dia seguinte, a velha do arrozal vizinho cospe no chão quando você passa: garça não se come no Baixio. (Corpo +0,6; corrupção +${c}.)`;
        },
      },
      {
        texto: 'Arrancar as penas roxas e vender em Yeonseong',
        efeito(s) {
          s.prata += 12;
          reputacao(s, 'baixio', -1);
          marcar(s, 'vendeu-as-penas-roxas');
          return 'Um comprador de Yeonseong paga 12 de prata pelas penas, sem perguntar de onde vieram, e as embrulha em papel encerado como se fossem queimar a mão. A garça fica no arrozal, careca de um lado. A velha do arrozal vizinho viu você arrancando as penas e conta para quem quiser ouvir.';
        },
      },
    ],
  },
  {
    id: 'baixio-o-dique-rachado',
    regiao: 'baixio',
    titulo: 'A rachadura no dique',
    condicao: (s) => idade(s) >= 16,
    texto: () =>
      'Faltam três semanas para as chuvas e o dique do lado do moinho começou a chorar: um fio de água escorre por uma rachadura da largura de um dedo. O chefe da aldeia juntou sacas de areia no pé do barranco e pediu braços. Ninguém do magistrado veio ver.',
    opcoes: [
      {
        texto: 'Carregar sacas a noite inteira',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['corpo'], 9)) {
            atributo(s, 'corpo', 0.5);
            reputacao(s, 'baixio', 5);
            marcar(s, 'fechou-o-dique');
            return 'Ao amanhecer a rachadura está coberta por um muro de sacas, e as suas costas não querem mais dobrar. O chefe da aldeia manda o filho levar arroz cozido até a sua porta durante uma semana. (Corpo +0,5.)';
          }
          ferir(s, 5);
          reputacao(s, 'baixio', 3);
          marcar(s, 'fechou-o-dique');
          return 'Na terceira hora, uma saca encharcada escorrega do seu ombro e leva você barranco abaixo. Você volta, com a perna esfolada, e carrega até o fim mancando. O dique aguenta, e quem estava lá viu você voltar.';
        },
      },
      {
        texto: 'Ir a Yeonseong cobrar o magistrado',
        efeito(s) {
          passar(s, 2);
          if (teste(s, ['presenca', 'mente'], 11)) {
            reputacao(s, 'baixio', 4);
            reputacao(s, 'yeonseong', 3);
            marcar(s, 'cobrou-o-magistrado');
            return 'Você espera dois dias na porta do escrivão e recita o que pode afundar com o dique: o arroz que paga o imposto dele. No terceiro dia descem quatro pedreiros com cal. O chefe da aldeia não acredita até ver as carroças.';
          }
          reputacao(s, 'yeonseong', -2);
          return 'O escrivão anota o seu nome, depois o nome do Baixio, e guarda o papel numa pilha da altura de um homem. Você volta para casa a tempo de ver os vizinhos terminarem o serviço sem você.';
        },
      },
      {
        texto: 'Vender umas sacas para um barqueiro de passagem',
        efeito(s) {
          s.prata += 10;
          marcar(s, 'vendeu-as-sacas-do-dique');
          s.agenda.push({ ano: ano(s) + 1, id: 'baixio-o-dique-cede' });
          return 'Um barqueiro de passagem paga 10 de prata por vinte sacas. Você ajuda a carregar no escuro. No dia seguinte, o chefe da aldeia coça a cabeça diante da pilha menor e acha que contou errado.';
        },
      },
    ],
  },
  {
    id: 'baixio-o-cobrador',
    regiao: 'baixio',
    titulo: 'O cobrador e a leitoa',
    texto: () =>
      'Um cobrador do magistrado, de chapéu de palha engomado, puxa pela corda a única leitoa da viúva Na. "Imposto de três luas atrasado." A viúva segura o outro lado da corda com as duas mãos e não diz nada. O filho dela, um menino de uns oito anos, olha para você.',
    opcoes: [
      {
        texto: 'Pagar o imposto da viúva (15 de prata)',
        disponivel: (s) => s.prata >= 15,
        exige: '15 de prata.',
        efeito(s) {
          s.prata -= 15;
          reputacao(s, 'baixio', 4);
          marcar(s, 'pagou-pela-viuva-na');
          s.agenda.push({ ano: ano(s) + 4, id: 'baixio-o-filho-da-viuva' });
          return 'Você conta 15 de prata na mão do cobrador, que morde uma das moedas e solta a corda. A viúva Na não agradece; vai para dentro com a leitoa. O menino fica parado na porta, decorando o seu rosto.';
        },
      },
      {
        texto: 'Segurar a corda e encarar o cobrador',
        efeito(s) {
          if (teste(s, ['corpo', 'presenca'], 12)) {
            reputacao(s, 'baixio', 5);
            reputacao(s, 'yeonseong', -3);
            marcar(s, 'enfrentou-o-cobrador');
            s.agenda.push({ ano: ano(s) + 4, id: 'baixio-o-filho-da-viuva' });
            return 'Você enrola a corda no punho e não diz nada. O cobrador mede o seu braço, mede os vizinhos que foram saindo das palafitas e decide que o imposto pode esperar a próxima lua. Ajeita o chapéu e vai embora sem a leitoa.';
          }
          marcar(s, 'enfrentou-o-cobrador');
          s.agenda.push({ ano: ano(s) + 4, id: 'baixio-o-filho-da-viuva' });
          iniciarCombate(s, 'carregador-do-cobrador', undefined, 'O cobrador larga a corda e chama o carregador que veio com ele, um homem do tamanho de uma porta.');
          return 'O cobrador não recua. Assobia, e o carregador dele larga o cesto e vem andando. Se você ganhar, a leitoa fica.';
        },
      },
      {
        texto: 'Seguir caminho, que não é problema seu',
        efeito(s) {
          atributo(s, 'mente', 0.3);
          marcar(s, 'deixou-levarem-a-leitoa');
          return 'Você passa. Atrás de você, a corda estala quando a viúva finalmente solta. À noite, na palafita, você calcula sem querer quanto rende uma leitoa na feira de Yeonseong, e o número não sai da cabeça.';
        },
      },
    ],
  },
  {
    id: 'baixio-eun-ho-no-pilar',
    regiao: 'baixio',
    titulo: 'A forma roubada',
    // Antes de Eun-ho subir para Ohak: o rival começa a vida já marcado como da Lâmina, então a cena não pode pedir que ele esteja sem seita.
    condicao: (s) => idade(s) <= 16 && !s.seita && !!s.mundo.rivais.find((r) => r.id === 'eun-ho' && r.vivo && r.reino === 0),
    texto: (s) =>
      `De madrugada, debaixo das palafitas, Cha Eun-ho bate com uma vara num pilar, sempre na mesma sequência de sete golpes. ${
        (s.npcs['eun-ho'] ?? 0) >= 3 ? 'Ele vê você e não para.' : 'Quando vê você, ele para com a vara no ar.'
      } "Vi os discípulos da Lâmina fazendo isto na estrada de Ohak. Escondido no capim, quatro manhãs." No quinto golpe, o pé dele erra sempre o mesmo lugar.`,
    opcoes: [
      {
        texto: 'Pegar outra vara e treinar junto',
        efeito(s) {
          passar(s, 4);
          atributo(s, 'corpo', 0.5);
          atributo(s, 'fluxo', 0.4);
          afeicao(s, 'eun-ho', 4);
          lembrar(s, 'eun-ho', 'treinou a forma roubada com ele debaixo das palafitas');
          marcar(s, 'treinou-com-eun-ho');
          return 'Um mês de madrugadas. O pilar fica liso de tanto apanhar, e vocês dois descobrem, juntos, que a forma tem oito golpes e não sete: o oitavo é a volta do pé. Eun-ho diz que descobriu sozinho. Você deixa. (Corpo +0,5; Fluxo +0,4.)';
        },
      },
      {
        texto: 'Mostrar onde o pé dele erra',
        efeito(s) {
          if (teste(s, ['mente'], 7)) {
            afeicao(s, 'eun-ho', 2);
            atributo(s, 'mente', 0.5);
            lembrar(s, 'eun-ho', 'mostrou o erro do pé na forma da Lâmina');
            marcar(s, 'corrigiu-eun-ho');
            return 'Você aponta o pé esquerdo dele no quinto golpe. Eun-ho repete, erra, repete e acerta. Fica um tempo quieto. "Você enxerga as coisas", diz, como se fosse uma acusação. Depois volta ao pilar.';
          }
          afeicao(s, 'eun-ho', -2);
          lembrar(s, 'eun-ho', 'quis ensinar a forma a ele e errou');
          return 'Você aponta o lugar errado com toda a confiança. Eun-ho tenta do seu jeito e quase quebra o tornozelo. "Volta a dormir", ele diz, e você volta.';
        },
      },
      {
        texto: 'Contar aos discípulos quem anda espiando',
        efeito(s) {
          passar(s, 1);
          s.prata += 8;
          reputacao(s, 'ohak', 4);
          afeicao(s, 'eun-ho', -8);
          lembrar(s, 'eun-ho', 'contou à Lâmina Serena que ele espiava o treino');
          marcar(s, 'entregou-eun-ho-a-lamina');
          return 'Os discípulos da estrada de Ohak dão 8 de prata pelo nome e passam uma tarde no Baixio procurando um órfão de vara na mão. Não acham. Na manhã seguinte, o pilar debaixo da sua palafita tem sete marcas novas, bem fundas.';
        },
      },
    ],
  },
  {
    id: 'baixio-o-afogado-roxo',
    regiao: 'baixio',
    titulo: 'O que o canal trouxe',
    texto: () =>
      'Um homem desce o canal de bruços, preso num tronco. A pele dele está roxa nos dedos e nos lábios, e na cintura leva uma bolsa amarrada com nó de marinheiro. Dentro, um frasco de vidro com o selo dos Mok e um líquido que brilha sozinho no escuro. Não há mais ninguém na margem.',
    opcoes: [
      {
        texto: 'Puxar o corpo e enterrar no alto do dique',
        efeito(s) {
          passar(s, 1);
          reputacao(s, 'baixio', 3);
          marcar(s, 'enterrou-o-afogado');
          return 'Você enterra o homem com o frasco junto, onde a água não chega, e marca o lugar com uma pedra chata. Ninguém sabe o nome dele. A velha do arrozal vizinho, que viu de longe, deixa um punhado de arroz em cima da pedra.';
        },
      },
      {
        texto: 'Beber o frasco',
        efeito(s) {
          const c = corromper(s, 7);
          atributo(s, 'fluxo', 1.2);
          s.qi = Math.min(qiMax(s), s.qi + 15);
          marcar(s, 'bebeu-o-frasco-do-afogado');
          return `O líquido desce frio. O seu Qi enche de uma vez, como um canal na cheia, e você passa a noite sem conseguir fechar os olhos. De manhã as unhas estão roxas na raiz, como as do afogado. (Fluxo +1,2; Qi +15; corrupção +${c}.)`;
        },
      },
      {
        texto: 'Levar o frasco para a velha Gong',
        efeito(s) {
          afeicao(s, 'gong', 3);
          atributo(s, 'mente', 0.6);
          lembrar(s, 'gong', 'levou a ela o frasco dos Mok achado num afogado');
          marcar(s, 'levou-o-frasco-a-gong');
          return 'Gong segura o frasco contra a lamparina e fica muito tempo calada. "Os Mok estão cortando com resto de fundo de tonel. Esse homem morreu do que bebeu, antes de cair na água." Ela ensina você a reconhecer o brilho falso e quebra o frasco no quintal. (Mente +0,6.)';
        },
      },
    ],
  },
  {
    id: 'baixio-a-festa-das-lanternas',
    regiao: 'baixio',
    titulo: 'A festa das lanternas',
    condicao: (s) => idade(s) >= 16,
    texto: () =>
      'Fim da colheita. O Baixio solta lanternas de papel nos canais, uma por morto do ano, e depois come, bebe e luta na palafita grande, com vara, até alguém cair na água. Este ano o prêmio é um porco inteiro. A filha do moleiro serve vinho de arroz e conta quantas lanternas faltam soltar.',
    opcoes: [
      {
        texto: 'Entrar na luta de vara',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 13)) {
            s.prata += 8;
            reputacao(s, 'baixio', 4);
            marcar(s, 'venceu-a-festa');
            return 'Você derruba três na água e o quarto desiste antes de subir. O porco vai para a sua palafita, e você vende metade por 8 de prata. Até o fim do inverno, as crianças brincam de ser você com cabo de vassoura.';
          }
          ferir(s, 3);
          reputacao(s, 'baixio', 1);
          return 'Você cai na água na segunda luta, com um galo na testa e o Baixio inteiro rindo. Um velho estende a mão para tirar você do canal e conta que caiu do mesmo jeito há quarenta anos, na primeira festa dele.';
        },
      },
      {
        texto: 'Soltar uma lanterna por alguém',
        efeito(s) {
          atributo(s, 'mente', 0.3);
          atributo(s, 'presenca', 0.3);
          reputacao(s, 'baixio', 2);
          return 'Você compra uma lanterna, escreve um nome nela e solta no canal. A filha do moleiro, que conta as lanternas, chega perto para ver o nome. Vocês ficam um tempo olhando a luz descer até a curva, sem falar nada. (Mente +0,3; Presença +0,3.)';
        },
      },
      {
        texto: 'Aproveitar a festa para tirar das bolsas',
        efeito(s) {
          if (teste(s, ['mente', 'presenca'], 10)) {
            s.prata += 14;
            marcar(s, 'roubou-na-festa');
            return 'Com o Baixio inteiro olhando para a luta, ninguém olha para as próprias bolsas. Você volta para casa com 14 de prata em moedas miúdas e não dorme direito, ouvindo a aldeia procurar o ladrão de palafita em palafita.';
          }
          reputacao(s, 'baixio', -6);
          marcar(s, 'roubou-na-festa');
          return 'O dono da terceira bolsa segura o seu pulso no ar e grita. Ninguém bate em você. Devolvem as moedas aos donos e, depois daquela noite, as conversas param quando você chega.';
        },
      },
    ],
  },
  // ——— voltas ———
  {
    id: 'baixio-a-garca-volta',
    regiao: 'baixio',
    soAgenda: true,
    condicao: (s) => tem(s, 'curou-a-garca'),
    titulo: 'A garça voltou',
    texto: () =>
      'Uma garça de uma asa mais escura que a outra pousa no telhado da sua palafita e não vai embora. Quando você desce, ela desce junto, e anda pelo arrozal sempre na frente, parando para olhar para trás. Está levando você para algum lugar, para o lado do canal velho, onde ninguém planta.',
    opcoes: [
      {
        texto: 'Seguir a garça até o canal velho',
        efeito(s) {
          passar(s, 1);
          s.prata += 25;
          atributo(s, 'fluxo', 0.5);
          return 'No canal velho, debaixo das taboas, está um barco de contrabandista afundado até a borda, com uma caixa de cobre que a água não abriu: 25 de prata e um maço de cartas que ninguém mais vai ler. A garça pesca ali do lado, como se não tivesse nada a ver com isso. (Fluxo +0,5.)';
        },
      },
      {
        texto: 'Espantar a garça do telhado',
        efeito(s) {
          reputacao(s, 'baixio', -1);
          return 'Você joga uma pedra e erra de propósito. A garça sobe, dá uma volta grande sobre o arrozal e vai embora para o lado do canal velho. Depois disso, nunca mais pousa no seu telhado. As crianças dizem que você espantou a sorte.';
        },
      },
    ],
  },
  {
    id: 'baixio-o-dique-cede',
    regiao: 'baixio',
    soAgenda: true,
    condicao: (s) => tem(s, 'vendeu-as-sacas-do-dique'),
    titulo: 'O dique cedeu',
    texto: () =>
      'Nas chuvas seguintes, o dique do moinho cede justo onde faltava areia. A água entra em quatro palafitas e leva o arroz guardado de três famílias. O chefe da aldeia passa o dia diante da rachadura, contando sacas com os dedos, e à noite diz em voz alta que alguém vendeu areia do dique.',
    opcoes: [
      {
        texto: 'Contar que foi você e pagar o arroz perdido',
        disponivel: (s) => s.prata >= 25,
        exige: '25 de prata.',
        efeito(s) {
          s.prata -= 25;
          reputacao(s, 'baixio', -2);
          marcar(s, 'confessou-as-sacas');
          return 'Você fala na frente de todo mundo e deixa 25 de prata na mesa do chefe. Ninguém agradece. Uma das três famílias não fala mais com você, e as outras duas aceitam o arroz e voltam a cumprimentar depois de um inverno inteiro.';
        },
      },
      {
        texto: 'Trabalhar de graça nas palafitas alagadas',
        efeito(s) {
          passar(s, 8);
          atributo(s, 'corpo', 0.6);
          reputacao(s, 'baixio', 2);
          marcar(s, 'reparou-as-palafitas');
          return 'Dois meses tirando lama de dentro das casas e levantando assoalho. Ninguém pergunta por que você trabalha tanto de graça, e você também não explica. O chefe da aldeia, uma vez, fica um tempo olhando você trabalhar e não diz nada. (Corpo +0,6.)';
        },
      },
      {
        texto: 'Culpar o barqueiro que passou no ano anterior',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 11)) {
            marcar(s, 'culpou-o-barqueiro');
            return 'Você lembra, alto e com detalhes, de um barqueiro estranho carregando sacas no escuro. É verdade, quase toda. O Baixio inteiro passa a odiar um homem que nunca mais volta, e você dorme mal por um mês.';
          }
          reputacao(s, 'baixio', -8);
          marcar(s, 'culpou-o-barqueiro');
          return 'O filho do chefe da aldeia lembra de ter visto você ajudando a carregar o barco. Não há gritaria. A notícia corre o Baixio em dois dias, e daí em diante, quando falam de você nas palafitas, é como quem roubou a areia do dique.';
        },
      },
    ],
  },
  {
    id: 'baixio-o-filho-da-viuva',
    regiao: 'baixio',
    soAgenda: true,
    condicao: (s) => tem(s, 'pagou-pela-viuva-na') || tem(s, 'enfrentou-o-cobrador') || tem(s, 'enganou-o-cobrador'),
    titulo: 'O filho da viúva Na',
    texto: (s) =>
      `Um rapaz magro e de pés rachados espera você na porta. É o filho da viúva Na, que já não é menino. ${
        tem(s, 'pagou-pela-viuva-na')
          ? '"A mãe diz que a leitoa deu três ninhadas. Isso é seu. E eu queria aprender a me defender, se você ensinar."'
          : tem(s, 'enganou-o-cobrador')
            ? '"Lembro de você falando com o cobrador até ele soltar a corda. Eu não sei falar assim. Pelo menos me ensina a firmar os pés."'
            : '"Lembro de você segurando a corda do cobrador. Quero aprender a segurar assim."'
      } Ele estende uma trouxa amarrada com cuidado.`,
    opcoes: [
      {
        texto: 'Aceitar o presente',
        efeito(s) {
          s.prata += tem(s, 'pagou-pela-viuva-na') ? 18 : 10;
          reputacao(s, 'baixio', 2);
          return tem(s, 'pagou-pela-viuva-na')
            ? 'Na trouxa, 18 de prata em moedas velhas, contadas e recontadas. A viúva vendeu um leitão de cada ninhada e guardou a sua parte. O rapaz vai embora correndo antes que você pense em devolver.'
            : 'Na trouxa, 10 de prata e um pano bordado com uma garça. O rapaz fica, esperando uma resposta sobre o que pediu.';
        },
      },
      {
        texto: 'Ensinar o rapaz a firmar os pés e segurar uma vara',
        efeito(s) {
          passar(s, 6);
          atributo(s, 'mente', 0.5);
          atributo(s, 'presenca', 0.5);
          reputacao(s, 'baixio', 4);
          marcar(s, 'ensinou-o-filho-da-viuva');
          return 'Um mês e meio de tardes no canal: como pôr o peso no pé de trás, como segurar uma vara sem medo dela. Nas primeiras semanas ele cai no canal quase todo dia. Na última, é você quem cai. (Mente +0,5; Presença +0,5.)';
        },
      },
    ],
  },
];
