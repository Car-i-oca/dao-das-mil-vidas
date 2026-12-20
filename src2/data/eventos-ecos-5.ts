import { afeicao, atributo, corromper, faz, ferir, lembrar, marcar, reputacao, tem, teste } from '../core/efeitos';
import { passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Estado } from '../core/estado';
import type { Evento } from './eventos';

/**
 * Lote 5 de ecos (20/12/2026): as escolhas do lote 3 (18/12) que só deixavam marca voltam anos
 * depois. Cada evento exige a marca feita há alguns anos (faz) e não repete o desfecho original.
 */
const poderSeita = (s: Estado, id: string, delta: number) => {
  const e = s.mundo.seitas[id];
  if (e && !e.destruida) e.poder = Math.max(0, Math.min(100, e.poder + delta));
};
const aliviar = (s: Estado, n: number) => {
  const antes = s.corrupcao;
  s.corrupcao = Math.max(0, s.corrupcao - n);
  return antes - s.corrupcao;
};

export const EVENTOS_ECOS_5: Evento[] = [
  {
    id: 'eco5-cais-o-favor-de-pyo',
    regiao: 'cais',
    titulo: 'O favor de Pyo',
    condicao: (s) => faz(s, 'pyo-deve', 2),
    texto: () =>
      'Um feitor dos Mok anda pelo Cais perguntando quem afundou a barcaça dos Mok anos atrás. Ninguém sabe de nada, e todo mundo sabe que foi Pyo quem mandou o Cais esquecer. À noite, o velho chama você para o barco dele: "Seu nome não saiu da minha boca. Agora eu preciso de um par de mãos."',
    opcoes: [
      {
        texto: 'Ajudar Pyo a tirar um rapaz do Cais',
        efeito(s) {
          passar(s, 2);
          afeicao(s, 'pyo', 4);
          reputacao(s, 'cais', 5);
          lembrar(s, 'pyo', 'levou um rapaz do Cais para longe dos Mok');
          return 'O feitor procura um culpado, e o culpado da vez é o sobrinho de um remador. Você rema duas noites seguidas com o rapaz deitado sob uma lona rio acima, para longe do Cais. Pyo não agradece; manda peixe seco para você o resto da estação. (Reputação no Cais +5.)';
        },
      },
      {
        texto: 'Falar com o feitor no lugar de Pyo',
        efeito(s) {
          if (teste(s, ['presenca'], 11)) {
            reputacao(s, 'cais', 3);
            afeicao(s, 'pyo', 2);
            afeicao(s, 'harin', 1);
            return 'Você conta ao feitor que viu a barcaça descer sem ninguém no leme e afundar na curva do rio. Ele anota, desconfiado, e vai embora com uma história que dá para levar aos patrões. Pyo ri, coisa rara nele. (Reputação no Cais +3.)';
          }
          iniciarCombate(s, 'capanga-mok', Math.max(1, s.reino), 'O feitor ouve você até o fim, depois faz sinal para o capanga que estava encostado na pilha de sacos.');
          return 'O feitor não engole a história e não perde tempo discutindo.';
        },
      },
      {
        texto: 'Lembrar a Pyo que você não pediu nada',
        efeito(s) {
          afeicao(s, 'pyo', -5);
          reputacao(s, 'cais', -3);
          return 'Pyo escuta, assente e volta para o leme. Não discute. Na semana seguinte, o barco dele passa por você no rio sem parar os remos. (Reputação no Cais −3.)';
        },
      },
    ],
  },
  {
    id: 'eco5-cais-os-frascos-vendidos',
    regiao: 'cais',
    titulo: 'O rapaz de olhos roxos',
    condicao: (s) => faz(s, 'roubou-mok', 2),
    texto: () =>
      'Um carregador de catorze anos treme encostado num poste do Cais, com o branco dos olhos roxo. Bebeu, por desafio, um dos frascos que você vendeu da carga dos Mok, e que passou por tantas mãos que ninguém sabe mais de onde veio. Só você sabe.',
    opcoes: [
      {
        texto: 'Levar o rapaz à velha Gong, no Baixio',
        disponivel: (s) => s.prata >= 15 && !tem(s, 'denunciou-gong'),
        efeito(s) {
          s.prata -= 15;
          reputacao(s, 'cais', 3);
          afeicao(s, 'gong', 1);
          return 'Gong cobra quinze e não pergunta de onde veio o frasco, o que é o jeito dela de perguntar. Em um mês, o rapaz volta ao Cais carregando sacos, ainda com uma mancha roxa no canto de um olho. (Prata −15; reputação no Cais +3.)';
        },
      },
      {
        texto: 'Puxar para você o Qi selvagem dele',
        efeito(s) {
          const c = corromper(s, 4);
          reputacao(s, 'cais', 4);
          afeicao(s, 'pyo', 2);
          return `Você encosta a palma na nuca do rapaz e chama o Qi selvagem para fora, até o roxo sair dos olhos dele e entrar nos seus meridianos. Ele dorme no chão do armazém. Pyo cobre o menino com a própria manta. (Corrupção +${c}; reputação no Cais +4.)`;
        },
      },
      {
        texto: 'Seguir caminho como quem não sabe',
        efeito(s) {
          reputacao(s, 'cais', -2);
          atributo(s, 'mente', 0.3);
          return 'Você passa. Mesmo assim, por muito tempo, você conta frascos de Qi selvagem em cada mesa de mercado que vê. (Reputação no Cais −2.)';
        },
      },
    ],
  },
  {
    id: 'eco5-yeonseong-a-bolinha-de-cera',
    regiao: 'yeonseong',
    titulo: 'A bolinha de cera',
    condicao: (s) => faz(s, 'ladrao-do-leilao', 2),
    texto: () =>
      'Na casa de chá, a sua tigela chega com uma bolinha de cera vermelha no fundo, do tamanho de um olho de peixe. Ao lado, um bilhete de caligrafia fina: "O salão de leilões aceita devolução. O preço não mudou. — H."',
    opcoes: [
      {
        texto: 'Pagar ao Clã Mok o lance que você não deu',
        disponivel: (s) => s.prata >= 60,
        efeito(s) {
          s.prata -= 60;
          reputacao(s, 'yeonseong', 6);
          afeicao(s, 'harin', 3);
          lembrar(s, 'harin', 'pagou a pílula do leilão anos depois');
          return 'Você deixa sessenta de prata embrulhados na tigela e sai sem terminar o chá. No dia seguinte, os guardas dos Mok param de barrar você no portão. (Prata −60; reputação em Yeonseong +6.)';
        },
      },
      {
        texto: 'Oferecer a Ha-rin uma estação de trabalho',
        efeito(s) {
          passar(s, 12);
          afeicao(s, 'harin', 1);
          atributo(s, 'presenca', 0.5);
          reputacao(s, 'yeonseong', 2);
          return 'Ha-rin aceita sem sorrir. Por uma estação, você escolta carroças dos Mok até o Cais e de volta, sempre com um contador ao lado anotando cada parada. Quando termina, ela devolve a bolinha de cera. (Presença +0,5; reputação em Yeonseong +2.)';
        },
      },
      {
        texto: 'Fingir que não entendeu o bilhete',
        efeito(s) {
          afeicao(s, 'harin', -4);
          ferir(s, 4);
          reputacao(s, 'yeonseong', -2);
          return 'Você come a cera junto com o chá, por teimosia. Na semana seguinte, três guardas dos Mok revistam você no portão, devagar e com força. (Reputação em Yeonseong −2.)';
        },
      },
    ],
  },
  {
    id: 'eco5-bambuzal-o-bosque-que-volta',
    regiao: 'bambuzal',
    titulo: 'O bosque que volta',
    condicao: (s) => (faz(s, 'queimou-o-bambu', 3) || faz(s, 'viu-colheita', 3)) && !s.mundo.seitas['lua-afogada']?.destruida,
    texto: (s) =>
      tem(s, 'queimou-o-bambu')
        ? 'Onde você pôs fogo, o bambu cresceu de novo, mais alto e mais escuro, e agora tem guardas. A seiva voltou a escorrer, e na lua nova sobem carroças para buscar os potes.'
        : 'A caverna onde os rezadores fervem a seiva ganhou uma porta de ferro e, na porta, o selo de agulha cruzada dos Mok. Carroças sobem cheias de potes vazios e descem cheias de frascos lacrados, sempre na lua nova.',
    opcoes: [
      {
        texto: 'Levar o que você sabe à Lâmina Serena',
        efeito(s) {
          passar(s, 3);
          reputacao(s, 'ohak', 4);
          poderSeita(s, 'lua-afogada', -2);
          return 'Em Ohak, um ancião escuta, desenha o caminho num pano e manda doze discípulos descerem na lua nova seguinte. Eles voltam com potes quebrados e dois feridos. Ninguém chama você para ir junto. (Reputação em Ohak +4; poder da Lua Afogada −2.)';
        },
      },
      {
        texto: 'Voltar à noite e cortar o que der',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 12)) {
            poderSeita(s, 'lua-afogada', -3);
            reputacao(s, 'bambuzal', -3);
            atributo(s, 'fluxo', 0.4);
            return 'Você entra pelo lado escuro, longe dos guardas, racha o que alcança e sai antes de alguém gritar. De manhã, os rezadores encontram metade dos potes quebrados e não sabem a quem culpar. (Poder da Lua Afogada −3.)';
          }
          iniciarCombate(s, 'rezador-lua', Math.max(2, s.reino), 'Um grito corre pela trilha. Quando você se vira, um rezador já está entre você e a saída.');
          return 'Você pisa num galho seco, e alguém responde com um grito.';
        },
      },
      {
        texto: 'Só contar as carroças e ir embora',
        efeito(s) {
          atributo(s, 'mente', 0.5);
          return 'Você conta da beira da estrada, numa lua nova: nove carroças, sempre as mesmas mulas. Os números não salvam ninguém, mas não saem mais da sua cabeça. (Mente +0,5.)';
        },
      },
    ],
  },
  {
    id: 'eco5-estepe-o-cavalo-do-khan',
    regiao: 'estepe',
    titulo: 'O cavalo do khan',
    condicao: (s) => faz(s, 'verdade-ao-khan', 2) && !s.mundo.seitas['setimo-vento']?.destruida,
    texto: () =>
      'Um batedor do Sétimo Vento chega puxando um cavalo baio já arreado. "Tae Ma-seok manda dizer que quem fala a verdade na tenda dele cavalga ao lado dele. Os cavaleiros descem para o sul quando o capim secar."',
    opcoes: [
      {
        texto: 'Aceitar o cavalo e cavalgar com eles',
        efeito(s) {
          const novo = !tem(s, 'cavalo');
          marcar(s, 'cavalo');
          passar(s, 12);
          afeicao(s, 'khan', 4);
          reputacao(s, 'estepe', 4);
          reputacao(s, 'yeonseong', -4);
          return `Uma estação inteira de capim e poeira. Os cavaleiros param a um dia de Yeonseong, olham a muralha e voltam: o khan só queria ver se você ia junto. O cavalo fica com você. (${novo ? 'Viagem mais rápida; ' : ''}reputação na Estepe +4, em Yeonseong −4.)`;
        },
      },
      {
        texto: 'Aceitar o cavalo, mas não a guerra',
        efeito(s) {
          const novo = !tem(s, 'cavalo');
          marcar(s, 'cavalo');
          afeicao(s, 'khan', -2);
          return `O batedor solta as rédeas na sua mão e vai embora sem discutir. Na estepe, aceitar o presente e recusar o pedido também é resposta.${novo ? ' (Viagem mais rápida.)' : ''}`;
        },
      },
      {
        texto: 'Devolver o cavalo com um agradecimento',
        efeito(s) {
          afeicao(s, 'khan', 1);
          reputacao(s, 'estepe', 2);
          return '"Diga ao khan que eu falei a verdade de graça." O batedor ri, monta o baio e leva o recado ao galope. (Reputação na Estepe +2.)';
        },
      },
    ],
  },
  {
    id: 'eco5-estepe-a-mentira-descoberta',
    regiao: 'estepe',
    titulo: 'A muralha que caiu',
    condicao: (s) => faz(s, 'enganou-khan', 2) && !s.mundo.seitas['setimo-vento']?.destruida,
    texto: () =>
      'Um batedor do Sétimo Vento bloqueia a trilha com o cavalo de lado. "Os nossos voltaram de Yeonseong. A muralha que nunca ia cair tem uma rachadura que um potro pula. O khan quer saber se você mentiu por medo ou por amor à cidade."',
    opcoes: [
      {
        texto: 'Ir à tenda e responder ao khan',
        efeito(s) {
          if (teste(s, ['presenca'], 13)) {
            afeicao(s, 'khan', 3);
            reputacao(s, 'estepe', 3);
            return 'Você diz a verdade desta vez: mentiu para dar tempo à cidade. O khan escuta e manda servir leite. "Mentir por alguém é melhor do que mentir por si. Ainda assim é mentir." Você sai da tenda sem um arranhão, e isso já é muito. (Reputação na Estepe +3.)';
          }
          ferir(s, 8);
          afeicao(s, 'khan', -3);
          return 'Você começa a explicar e o khan levanta a mão. A segunda mentira, para ele, é pior que a primeira. Os cavaleiros deixam você na beira da estrada, sem cavalo e sem água.';
        },
      },
      {
        texto: 'Enfrentar o batedor ali mesmo',
        efeito(s) {
          iniciarCombate(s, 'batedor-vento', Math.max(1, s.reino), 'O batedor desce do cavalo devagar e tira a lança da sela.');
          return 'Você responde com a mão no cabo da arma.';
        },
      },
      {
        texto: 'Voltar para Yeonseong sem responder',
        efeito(s) {
          passar(s, 2);
          s.regiao = 'yeonseong';
          reputacao(s, 'estepe', -4);
          reputacao(s, 'yeonseong', 2);
          return 'Você dá as costas e segue para o sul. Em Yeonseong, conta a um capitão da muralha onde fica a rachadura. Ele não pergunta como você sabe; no dia seguinte, os pedreiros sobem. (Reputação na Estepe −4, em Yeonseong +2.)';
        },
      },
    ],
  },
  {
    id: 'eco5-yeonseong-a-seda-da-caravana',
    regiao: 'yeonseong',
    titulo: 'A seda reconhecida',
    condicao: (s) => faz(s, 'saqueou-caravana', 2),
    texto: () =>
      'No mercado de Yeonseong, o mercador da caravana presa no ímã para na sua frente e passa o dedo na barra da seda que você levou da caravana presa. "Eu mandei tingir esse azul", diz, alto o bastante para a rua inteira ouvir. "E perdi três carros por causa dele."',
    opcoes: [
      {
        texto: 'Pagar o que você levou',
        disponivel: (s) => s.prata >= 35,
        efeito(s) {
          s.prata -= 35;
          reputacao(s, 'estepe', 4);
          reputacao(s, 'yeonseong', 1);
          return 'Você conta trinta e cinco de prata na mão dele, moeda por moeda, com a rua olhando. Ele guarda tudo sem agradecer e vai embora resmungando que o azul valia mais. (Prata −35; reputação na Estepe +4.)';
        },
      },
      {
        texto: 'Dizer que comprou a seda de um mascate',
        efeito(s) {
          if (teste(s, ['presenca'], 12)) {
            atributo(s, 'presenca', 0.3);
            reputacao(s, 'estepe', -1);
            return 'Você descreve o mascate com tanto detalhe que começa a acreditar nele. O mercador hesita, olha a seda e vai embora praguejando contra todos os mascates do mundo.';
          }
          reputacao(s, 'yeonseong', -4);
          reputacao(s, 'estepe', -2);
          return 'A história desmonta na segunda pergunta. O mercador chama um guarda, que não prende ninguém, mas decora o seu rosto e conta para os outros guardas. (Reputação em Yeonseong −4.)';
        },
      },
      {
        texto: 'Mandar o mercador sair da sua frente',
        efeito(s) {
          reputacao(s, 'estepe', -3);
          reputacao(s, 'yeonseong', -1);
          return 'Ele sai, porque não tem como fazer outra coisa. Meses depois, nas tendas da estepe, contam que quem saqueou os carros presos no ímã ainda anda de seda azul. (Reputação na Estepe −3.)';
        },
      },
    ],
  },
  {
    id: 'eco5-lamparina-a-cancao-de-gyeol',
    regiao: 'lamparina',
    titulo: 'A canção de Gyeol',
    condicao: (s) => faz(s, 'cancao-do-gyeol', 2) || faz(s, 'tirou-a-febre', 2),
    texto: (s) =>
      tem(s, 'tirou-a-febre')
        ? 'O velho febril que cantava volta ao mosteiro, lúcido, de bengala nova. Não lembra mais de nenhum verso. "Diziam que eu cantava todas as noites", conta, "e eu queria saber o que era. A febre levou a canção junto." Ele olha para você como se a resposta estivesse do seu lado. Você nunca aprendeu a canção. Mas, desde a noite em que puxou a febre dele, os versos sobem nas suas meditações, do primeiro ao último.'
        : 'No pátio dos febris, um menino de seis anos cantarola a canção do velho febril, com metade dos versos trocados. Os monges não sabem de onde ele tirou aquilo. O velho morreu no inverno passado, e quem sabe a letra inteira agora é você.',
    opcoes: [
      {
        texto: 'Cantar a canção inteira no pátio',
        efeito(s) {
          atributo(s, 'presenca', 0.5);
          reputacao(s, 'lamparina', 3);
          const n = aliviar(s, 3);
          return `Você canta devagar, verso por verso, do jeito que ouviu. Os febris ficam quietos até o fim, o que quase nunca acontece. Na última estrofe, a das mãos abertas embaixo da espada, até o Qi do pátio parece baixar. (Presença +0,5; corrupção −${n}.)`;
        },
      },
      {
        texto: 'Escrever a letra para o Abade guardar',
        efeito(s) {
          atributo(s, 'mente', 0.6);
          afeicao(s, 'abade', 3);
          lembrar(s, 'abade', 'escreveu a canção de Gyeol para a biblioteca');
          return 'O Abade lê a folha duas vezes e a guarda numa caixa de laca, com outras folhas amareladas. "Já houve outras versões desta canção", diz. "Nenhuma tinha esse último verso." (Mente +0,6.)';
        },
      },
    ],
  },
  {
    id: 'eco5-lamparina-o-sino-afinado',
    regiao: 'lamparina',
    titulo: 'O sino que você afinou',
    condicao: (s) => faz(s, 'sino-afinado', 3),
    texto: () =>
      'O sino que você afinou com o próprio Qi soa toda manhã, e só você percebe que ele soa no tom da sua respiração. Hoje, o Abade espera você debaixo dele. "Quando este mosteiro ainda não tinha nome, alguém afinou um sino assim", diz. "Também achava que era só um sino."',
    opcoes: [
      {
        texto: 'Perguntar quem era essa pessoa',
        efeito(s) {
          atributo(s, 'mente', 0.6);
          afeicao(s, 'abade', 3);
          lembrar(s, 'abade', 'perguntou por quem afinou o sino antes dele');
          return 'O Abade conta de um monge jovem que respirava junto com o sino e que um dia desceu às Margens da Fenda e não voltou. Não diz o nome. Diz só que, desde então, o sino nunca tinha soado tão limpo. (Mente +0,6.)';
        },
      },
      {
        texto: 'Meditar ao toque do sino por uma estação',
        efeito(s) {
          passar(s, 12);
          atributo(s, 'fluxo', 0.8);
          const n = aliviar(s, 4);
          return `Doze semanas de pernas cruzadas no pátio, um toque por manhã. No fim, o sino e a sua respiração já não se distinguem, e o Qi selvagem que você carrega sai um pouco a cada toque. (Fluxo +0,8; corrupção −${n}.)`;
        },
      },
    ],
  },
  {
    id: 'eco5-bambuzal-as-lanternas-do-poco',
    regiao: 'bambuzal',
    titulo: 'As lanternas do poço',
    condicao: (s) => faz(s, 'deixou-no-poco', 2),
    texto: () =>
      'A trilha passa de novo pelo poço onde a menina estava amarrada. Naquele ano ele era seco; agora tem água até a metade, parada e roxa, refletindo um pedaço de céu. Não há lanternas, não há rezador, não há sinal dela.',
    opcoes: [
      {
        texto: 'Descer o poço até a água',
        efeito(s) {
          const c = corromper(s, 3);
          atributo(s, 'mente', 0.4);
          return `A água do fundo é roxa e morna. Presa numa pedra, uma fita de cabelo desbotada. Você sobe com a fita na mão e não sabe o que fazer com ela, então guarda. (Corrupção +${c}; Mente +0,4.)`;
        },
      },
      {
        texto: 'Perguntar aos rezadores o que houve',
        efeito(s) {
          if (teste(s, ['presenca'], 11)) {
            atributo(s, 'presenca', 0.4);
            reputacao(s, 'bambuzal', 1);
            return 'Um rezador velho conta, sem pressa, que a menina foi levada para o rio na lua cheia daquele ano e que "o rio a aceitou". Ele fala disso como quem fala da colheita. Você não pergunta mais nada.';
          }
          reputacao(s, 'bambuzal', -2);
          return 'Os rezadores trocam olhares e não respondem. Na saída do Bambuzal, alguém amarrou uma fita roxa no galho por onde você ia passar.';
        },
      },
      {
        texto: 'Deixar uma oferenda na borda',
        disponivel: (s) => s.prata >= 5,
        efeito(s) {
          s.prata -= 5;
          reputacao(s, 'bambuzal', 2);
          return 'Você deixa cinco moedas e um bolinho de arroz na borda do poço. Não sabe para quem é. Na volta, as moedas sumiram e o bolinho continua lá. (Prata −5.)';
        },
      },
    ],
  },
];
