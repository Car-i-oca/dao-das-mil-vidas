import type { Estado } from '../core/estado';
import { afeicao, atributo, ferir, lembrar, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, estacao, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Evento } from './eventos';

/**
 * Montes de Ohak e Cais dos Remadores, lote 2 (2026-12-15). Quem chegava a Ohak sem ser da Lâmina Serena
 * via duas cenas, e no Cais, quatro. Três cenas novas em cada lugar e uma volta para cada.
 * Toda marca nova pesa na conduta (conduta-marcas.ts) ou é lida por uma volta deste arquivo.
 * Depois, na mesma tarde: a espera no pé da escadaria e o lote recusado da ferreira Dang Mi-ok.
 */

const idade = (s: Estado) => 15 + Math.floor(s.semana / 48);

export const EVENTOS_OHAK_CAIS: Evento[] = [
  // ——— Montes de Ohak ———
  {
    id: 'ohak-o-copista',
    regiao: 'ohak',
    titulo: 'O copista da biblioteca',
    condicao: (s) => s.seita !== 'lamina-serena',
    texto: () =>
      'Num pavilhão de pedra abaixo do portão, o copista Noh Do-gyeom passa a vida copiando os manuais da Lâmina Serena, porque o papel velho esfarela. Ele tem a vista cansada e as mãos manchadas de tinta. "Preciso de alguém que moa a tinta e não faça perguntas. Pago em comida e no que você conseguir ler por cima do meu ombro."',
    opcoes: [
      {
        texto: 'Moer tinta para ele por um mês',
        efeito(s) {
          passar(s, 4);
          atributo(s, 'mente', 0.8);
          atributo(s, 'fluxo', 0.3);
          reputacao(s, 'ohak', 2);
          return 'Um mês moendo bastão de tinta em pedra molhada. Por cima do ombro dele, você lê sobre a respiração antes do corte, a postura dos pés e a frase que abre todo manual da seita: "A lâmina não tem pressa". No último dia, Do-gyeom finge não ver que você decorou uma página inteira. (Mente +0,8; Fluxo +0,3.)';
        },
      },
      {
        texto: 'Copiar uma página às escondidas para vender em Yeonseong',
        efeito(s) {
          passar(s, 4);
          if (teste(s, ['mente', 'presenca'], 10)) {
            s.prata += 30;
            atributo(s, 'mente', 0.4);
            marcar(s, 'vendeu-a-pagina-da-lamina');
            s.agenda.push({ ano: ano(s) + 2, id: 'ohak-a-pagina-no-mercado' });
            return 'À noite, com a lamparina do copista, você copia a página da respiração antes do corte. Um agente dos Mok paga 30 de prata na casa de chá e guarda o papel dentro do forro da manga. Do-gyeom nunca percebe. (Mente +0,4.)';
          }
          reputacao(s, 'ohak', -5);
          marcar(s, 'tentou-copiar-a-lamina');
          return 'Do-gyeom acorda no meio da noite para beber água e encontra você com o pincel dele na mão e o manual aberto. Sem levantar a voz, ele pega o papel ainda molhado, rasga em quatro e aponta a escadaria. Antes do meio-dia, o portão inteiro sabe.';
        },
      },
      {
        texto: 'Recusar e seguir escadaria acima',
        efeito(s) {
          atributo(s, 'presenca', 0.2);
          return 'Do-gyeom dá de ombros e volta ao pincel. Na metade da escadaria você olha para trás e vê a lamparina dele acesa no pavilhão, a única luz da encosta.';
        },
      },
    ],
  },
  {
    id: 'ohak-o-aguadeiro',
    regiao: 'ohak',
    titulo: 'O aguadeiro dos mil degraus',
    texto: () =>
      'Toda água que a Lâmina Serena bebe sobe os mil degraus em baldes, no ombro de aguadeiros contratados em Yeonseong. Na curva do degrau seiscentos, um deles, um homem grisalho chamado Hyeon Jae-man, está sentado com as pernas tremendo e os dois baldes no chão. Se a água não chegar ao pátio antes do sino, ele perde o pagamento da semana.',
    opcoes: [
      {
        texto: 'Levar os baldes dele até o pátio',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['corpo'], 10)) {
            atributo(s, 'corpo', 0.6);
            reputacao(s, 'ohak', 2);
            marcar(s, 'subiu-a-agua-de-jae-man');
            return 'Quatrocentos degraus com um balde em cada mão, quase sem derramar água. Você chega ao pátio junto com o sino. O discípulo que recebe a água nem olha para o seu rosto. Jae-man chega meia hora depois e divide com você o bolinho de arroz do almoço. (Corpo +0,6.)';
          }
          ferir(s, 3);
          marcar(s, 'subiu-a-agua-de-jae-man');
          return 'No degrau oitocentos, um balde escorrega e rola meia escadaria, batendo em cada pedra. Você chega ao pátio com um balde só, depois do sino. Jae-man perde metade da semana, e não a semana inteira. Ele agradece assim mesmo.';
        },
      },
      {
        texto: 'Mostrar a ele a trilha de pastor pelo lado do pinheiral',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['mente'], 10)) {
            atributo(s, 'mente', 0.4);
            marcar(s, 'abriu-a-trilha-dos-aguadeiros');
            s.agenda.push({ ano: ano(s) + 1, id: 'ohak-a-trilha-dos-aguadeiros' });
            return 'Do alto dá para ver: um caminho de cabras corta pelo pinheiral e sai atrás da cozinha da seita, sem um degrau. Jae-man chega antes do sino. Na semana seguinte, os outros aguadeiros já sobem por ali. (Mente +0,4.)';
          }
          ferir(s, 2);
          return 'O caminho de cabras some numa pedreira solta, e vocês voltam pelo mesmo caminho, com as canelas arranhadas. Jae-man perde a semana e desce o resto da encosta calado, alguns passos à frente.';
        },
      },
      {
        texto: 'Passar por ele e seguir subindo',
        efeito(s) {
          atributo(s, 'corpo', 0.2);
          return 'Você passa por ele no degrau seiscentos. Do pátio, mais tarde, ouve o sino e vê Jae-man chegar com os dois baldes, quando já não adianta. O discípulo da cozinha desconta a semana dele num caderno.';
        },
      },
    ],
  },
  {
    id: 'ohak-a-neve-fora-de-tempo',
    regiao: 'ohak',
    condicao: (s) => s.seita !== 'lamina-serena' && estacao(s) === 'Outono',
    titulo: 'A neve fora de tempo',
    texto: () =>
      'Neva em pleno outono. No meio da escadaria, uma família de peregrinos (pai, mãe e uma menina de colo) que subia para pedir a bênção da seita está encolhida debaixo de um pinheiro. A neve já cobre os degraus, e o pai pergunta, batendo os dentes, se é mais perto subir ou descer.',
    opcoes: [
      {
        texto: 'Guiar a família escadaria acima até o portão',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['corpo', 'fluxo'], 11)) {
            reputacao(s, 'ohak', 5);
            marcar(s, 'guiou-os-peregrinos-na-neve');
            return 'Você leva a menina debaixo do casaco e conta os degraus em voz alta para o pai não parar. No portão, o guarda olha a família, olha a neve até a sua cintura e manda abrir sem pedir nome. A mãe deixa uma fita de oração amarrada no seu punho.';
          }
          ferir(s, 5);
          reputacao(s, 'ohak', 3);
          marcar(s, 'guiou-os-peregrinos-na-neve');
          return 'Você escorrega duas vezes e, na segunda, protege a menina com o próprio corpo. Chegam ao portão de madrugada, todos vivos. Você passa três dias na enfermaria da seita, onde ninguém pergunta quem você é.';
        },
      },
      {
        texto: 'Levar a família de volta para Yeonseong',
        efeito(s) {
          passar(s, 2);
          atributo(s, 'mente', 0.3);
          reputacao(s, 'yeonseong', 2);
          return 'Descer é mais longo e mais seguro. Lá embaixo a neve vira chuva, e a família chega a Yeonseong molhada, mas inteira. O pai promete voltar a Ohak na primavera. A menina dormiu o caminho todo. (Mente +0,3.)';
        },
      },
      {
        texto: 'Dizer que é mais perto subir e seguir na frente',
        efeito(s) {
          marcar(s, 'deixou-os-peregrinos-na-neve');
          return 'Você sobe no seu passo. Na neve, com uma criança no colo, o passo da família é outro, e na terceira curva você já não os vê. No portão, conta ao guarda que há gente na escadaria. Ele manda dois discípulos descerem com uma lanterna.';
        },
      },
    ],
  },
  // ——— Cais dos Remadores ———
  {
    id: 'cais-a-greve',
    regiao: 'cais',
    titulo: 'O cais parado',
    condicao: (s) => idade(s) >= 16,
    texto: () =>
      'Os carregadores cruzaram os braços: o Clã Mok baixou o pagamento por saco pela segunda vez no ano. Doze barcaças esperam no rio com arroz apodrecendo. O capataz dos Mok sobe num caixote e oferece o dobro a quem pegar no saco hoje. Os carregadores olham para quem se mexe.',
    opcoes: [
      {
        texto: 'Sentar junto com os carregadores',
        efeito(s) {
          passar(s, 2);
          reputacao(s, 'cais', 5);
          reputacao(s, 'yeonseong', -2);
          marcar(s, 'ficou-com-os-carregadores');
          return 'Duas semanas de cais parado, comendo o que a Irmandade divide. No décimo terceiro dia, o arroz das barcaças custa mais do que o corte no pagamento, e o capataz volta ao caixote com o preço antigo. Ninguém comemora alto. No dia seguinte, todo mundo carrega.';
        },
      },
      {
        texto: 'Carregar pelo dobro',
        efeito(s) {
          s.prata += 16;
          atributo(s, 'corpo', 0.3);
          reputacao(s, 'cais', -6);
          marcar(s, 'furou-a-greve');
          s.agenda.push({ ano: ano(s) + 1, id: 'cais-a-conta-da-greve' });
          return 'Você e mais três carregam uma barcaça inteira até a noite. O capataz paga 16 de prata, moeda por moeda, na frente da fila. Quando você passa pela fila dos carregadores, ninguém diz nada, e um deles cospe perto do seu pé. (Corpo +0,3.)';
        },
      },
      {
        texto: 'Subir no caixote ao lado do capataz e negociar',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 12)) {
            reputacao(s, 'cais', 6);
            afeicao(s, 'pyo', 3);
            lembrar(s, 'pyo', 'falou pelos carregadores quando o cais parou');
            marcar(s, 'falou-pelos-carregadores');
            return 'Você faz a conta em voz alta: quanto apodrece por dia nas doze barcaças e quanto o corte economiza. O capataz faz a mesma conta e não gosta do resultado. O pagamento volta ao antigo antes do anoitecer. De longe, o velho Pyo faz um sinal com o queixo.';
          }
          passar(s, 2);
          reputacao(s, 'cais', 1);
          return 'O capataz deixa você falar até o fim e depois pergunta, com a voz alta, qual das barcaças é sua. A fila inteira ri. A greve dura mais duas semanas, sem você no caixote.';
        },
      },
    ],
  },
  {
    id: 'cais-a-velha-das-redes',
    regiao: 'cais',
    titulo: 'A velha das redes',
    texto: () =>
      'Na ponta do cais, a velha Chu Sun-deok remenda redes que ninguém mais usa: desde que fecharam a última represa do desvio, não há peixe que preste nesta água. Ela tem quase noventa anos e lembra do leito velho ainda molhado. "Eu tinha sete anos. Ainda corria um fio de água verde do outro lado."',
    opcoes: [
      {
        texto: 'Remendar redes com ela uma tarde e ouvir',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'mente', 0.6);
          return 'Ela ensina o nó de pescador com uma mão só e, enquanto isso, conta: o dia em que fecharam a última represa, os barcos virados no barro, os remadores enterrando peixe em valas. "A minha avó dizia, que ouviu da avó dela, que o rio caiu do céu porque dois mestres brigaram lá em cima. Eu só lembro do cheiro." (Mente +0,6.)';
        },
      },
      {
        texto: 'Comprar o pano bordado com o rio antigo (10 de prata)',
        disponivel: (s) => s.prata >= 10,
        exige: '10 de prata.',
        efeito(s) {
          s.prata -= 10;
          atributo(s, 'mente', 0.8);
          reputacao(s, 'cais', 1);
          return 'Um pano velho, bordado pela mãe dela: o rio antigo, com as curvas e os vaus de antes. Você reconhece a curva onde hoje fica o Cais, só que o rio passava do outro lado. Ela dobra o pano com cuidado antes de entregar. (Mente +0,8.)';
        },
      },
      {
        texto: 'Perguntar se ela conhece o velho Pyo',
        efeito(s) {
          afeicao(s, 'pyo', 2);
          lembrar(s, 'pyo', 'ouviu de Chu Sun-deok como ele era menino');
          return 'Ela ri sem dentes. "Dal-su? Ele roubava peixe da minha mãe com essa cara de santo." Conta que Pyo foi o último menino a atravessar o rio antigo a nado. Na próxima vez que você vê o velho Pyo, ele já sabe que vocês conversaram.';
        },
      },
    ],
  },
  {
    id: 'cais-a-travessia',
    regiao: 'cais',
    titulo: 'A travessia da correnteza',
    condicao: (s) => idade(s) >= 16,
    texto: () =>
      'Uma vez por ano, os remadores apostam corrida de canoa de uma margem à outra, atravessando a correnteza do canal de desvio, a única água que ainda corre forte no Cais. Falta um remador na canoa do grupo de Man-bok, um rapaz de dentes separados. As apostas já correm, e um homem de chapéu de palha oferece 10 de prata a quem quebrar um remo da canoa favorita.',
    opcoes: [
      {
        texto: 'Remar na canoa de Man-bok',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 12)) {
            s.prata += 10;
            reputacao(s, 'cais', 5);
            marcar(s, 'remou-com-gu-bong');
            return 'Vocês saem atrás, pegam a correnteza por dentro, como Man-bok manda, e encostam na outra margem meio barco à frente. O prêmio é dividido em cinco: 10 de prata para cada. Man-bok passa a cumprimentar você de longe, com a mão aberta.';
          }
          ferir(s, 3);
          reputacao(s, 'cais', 2);
          return 'No meio da correnteza o seu remo bate no de Man-bok e a canoa gira. Vocês chegam por último, encharcados. No cais, os remadores riem e ajudam a puxar a canoa. Man-bok diz que você rema torto, mas rema.';
        },
      },
      {
        texto: 'Rachar o remo da canoa favorita',
        efeito(s) {
          if (teste(s, ['mente', 'presenca'], 10)) {
            s.prata += 10;
            marcar(s, 'rachou-o-remo');
            return 'Uma lasca de faca na pá do remo, onde não se vê. Na metade da correnteza, o remo parte, e a canoa favorita roda de lado. O homem de chapéu de palha paga 10 de prata atrás de um armazém e some. O remador do remo quebrado passa o resto da tarde examinando a ponta.';
          }
          reputacao(s, 'cais', -6);
          marcar(s, 'rachou-o-remo');
          iniciarCombate(s, 'brigao-do-cais', undefined, 'O dono da canoa favorita pega você com a faca encostada no remo e não espera explicação.');
          return 'Você ainda está junto às canoas, com a faca na mão.';
        },
      },
      {
        texto: 'Apostar na canoa de Man-bok (5 de prata)',
        disponivel: (s) => s.prata >= 5,
        exige: '5 de prata.',
        efeito(s) {
          s.prata -= 5;
          if (teste(s, ['mente'], 11)) {
            s.prata += 15;
            return 'Você olhou os remadores antes: os da canoa favorita remam com força, e os de Man-bok, com um primo dele no lugar vago, remam no mesmo tempo. Na correnteza, a canoa de Man-bok passa a favorita por meio barco. Você recolhe 15 de prata.';
          }
          return 'A canoa de Man-bok perde por dois barcos. O homem das apostas recolhe as suas 5 moedas e já grita as apostas do ano seguinte.';
        },
      },
    ],
  },
  // ——— voltas ———
  {
    id: 'ohak-a-pagina-no-mercado',
    regiao: 'yeonseong',
    soAgenda: true,
    titulo: 'A página no mercado',
    condicao: (s) => tem(s, 'vendeu-a-pagina-da-lamina'),
    texto: () =>
      'No mercado de Yeonseong, um vendedor de livros oferece aos gritos "a respiração secreta da Lâmina Serena", copiada em papel barato, a dois de prata a folha. Uma discípula de túnica cinza compra todas as cópias e pergunta de onde veio a primeira. O vendedor diz que comprou de um homem dos Mok. O homem dos Mok, sentado na casa de chá ao lado, aponta para você com a xícara.',
    opcoes: [
      {
        texto: 'Contar a verdade à discípula',
        efeito(s) {
          reputacao(s, 'ohak', -4);
          marcar(s, 'confessou-a-pagina');
          return 'Você conta tudo: o copista, a lamparina, o agente dos Mok. A discípula escuta sem mudar o rosto e diz que Noh Do-gyeom foi tirado da biblioteca no inverno, por desconfiança. Ela sobe para Ohak no mesmo dia. Um mês depois, você ouve que o copista voltou ao pavilhão.';
        },
      },
      {
        texto: 'Dizer que comprou a página do próprio copista',
        efeito(s) {
          if (teste(s, ['presenca'], 11)) {
            marcar(s, 'culpou-o-copista');
            return 'A discípula anota o nome Noh Do-gyeom num papel e agradece com uma inclinação curta. Você nunca mais ouve falar do copista. Dizem em Yeonseong que o pavilhão de pedra está fechado.';
          }
          reputacao(s, 'ohak', -8);
          marcar(s, 'culpou-o-copista');
          return 'A discípula pergunta em que dia, a que horas e por quanto, e você erra duas das três respostas. Ela não discute. Volta para Ohak com as cópias e com o seu nome, que nos Montes passa a ser dito junto da palavra ladrão.';
        },
      },
      {
        texto: 'Sair do mercado pela rua dos curtumes',
        efeito(s) {
          reputacao(s, 'ohak', -3);
          reputacao(s, 'yeonseong', -1);
          return 'Você some entre os varais de couro antes que ela chegue à banca. Ela não corre atrás. Só guarda as cópias na manga e fica olhando a rua dos curtumes por um bom tempo.';
        },
      },
    ],
  },
  {
    id: 'ohak-a-trilha-dos-aguadeiros',
    regiao: 'ohak',
    soAgenda: true,
    titulo: 'A trilha dos aguadeiros',
    condicao: (s) => tem(s, 'abriu-a-trilha-dos-aguadeiros'),
    texto: () =>
      'A trilha do pinheiral virou caminho: os aguadeiros sobem por ali em metade do tempo, e o preço da água da seita caiu. Mas a trilha sai atrás da cozinha, por onde ninguém vigia, e o mestre da cozinha descobriu quem a mostrou primeiro. Ele manda chamar você. Jae-man espera na porta, torcendo o chapéu.',
    opcoes: [
      {
        texto: 'Defender a trilha diante do mestre da cozinha',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 11)) {
            reputacao(s, 'ohak', 4);
            return 'Você mostra a conta: metade do tempo, menos baldes perdidos, água mais barata. O mestre da cozinha escuta, coça a barba e manda pôr um discípulo de guarda no fim da trilha. A trilha fica. Jae-man sai sorrindo.';
          }
          reputacao(s, 'ohak', -2);
          return 'O mestre da cozinha escuta até a metade e manda fechar a trilha com pedras. Os aguadeiros voltam aos mil degraus. Jae-man não reclama, mas, quando você o vê na escadaria, ele desvia o olhar.';
        },
      },
      {
        texto: 'Ensinar os discípulos a vigiar a saída da trilha',
        efeito(s) {
          passar(s, 2);
          atributo(s, 'mente', 0.4);
          reputacao(s, 'ohak', 3);
          return 'Duas semanas mostrando aos discípulos de onde a trilha pode ser vista e onde um vigia sozinho cobre tudo. O mestre da cozinha não agradece, mas passa a servir a sua tigela antes das outras. (Mente +0,4.)';
        },
      },
    ],
  },
  {
    id: 'cais-a-conta-da-greve',
    regiao: 'cais',
    soAgenda: true,
    titulo: 'A conta da greve',
    condicao: (s) => tem(s, 'furou-a-greve'),
    texto: () =>
      'Você precisa atravessar o rio, e nenhum remador do Cais aceita levar você. Nem por três vezes o preço. Na ponta do cais, um carregador que estava na fila naquele dia, Cha Deok-pal, encosta na pilastra e diz, de modo que o cais inteiro escute: "Quem carrega pelo dobro, rema pelo dobro também."',
    opcoes: [
      {
        texto: 'Pedir desculpas em voz alta, na frente da fila',
        efeito(s) {
          reputacao(s, 'cais', 4);
          marcar(s, 'pediu-desculpas-aos-carregadores');
          return 'Você fala na frente de todos, sem enfeite: que carregou pelo dobro porque precisava, e que não devia. Deok-pal olha um tempo e depois vira para a fila. "Alguém leva?" Um remador velho levanta a mão sem dizer nada.';
        },
      },
      {
        texto: 'Devolver ao fundo da Irmandade a prata daquele dia (16)',
        disponivel: (s) => s.prata >= 16,
        exige: '16 de prata.',
        efeito(s) {
          s.prata -= 16;
          reputacao(s, 'cais', 6);
          marcar(s, 'pediu-desculpas-aos-carregadores');
          return 'Você deixa 16 de prata no pote da Irmandade, onde cai o dinheiro dos carregadores feridos. Deok-pal conta as moedas e guarda o pote. Naquela tarde, você atravessa o rio sem pagar.';
        },
      },
      {
        texto: 'Encarar Deok-pal',
        efeito(s) {
          reputacao(s, 'cais', -2);
          iniciarCombate(s, 'brigao-do-cais', undefined, 'Cha Deok-pal desencosta da pilastra e enrola as mangas. A fila abre uma roda.');
          return 'Deok-pal cospe na mão antes de fechar o punho.';
        },
      },
    ],
  },
  {
    id: 'ohak-a-espera-no-pe-da-escadaria',
    regiao: 'ohak',
    titulo: 'A espera no pé da escadaria',
    condicao: (s) => s.seita !== 'lamina-serena',
    texto: () =>
      'É dia de prova na Lâmina Serena, e no pé dos mil degraus as famílias dos candidatos esperam sentadas nas pedras, com trouxas de comida que ninguém come. A viúva No Sun-ok, de Yeonseong, com as mãos rachadas de lavar roupa, espera o filho, Dong-min, desde antes de o sol nascer. Quem reprova desce no mesmo dia, e quase todos já desceram. Dong-min não, e lá de cima só mandam a lista ao anoitecer.',
    opcoes: [
      {
        texto: 'Subir até o portão e perguntar por Dong-min',
        efeito(s) {
          passar(s, 1);
          marcar(s, 'subiu-para-perguntar-por-dong-min');
          if (teste(s, ['presenca', 'corpo'], 11)) {
            reputacao(s, 'ohak', 1);
            return 'Mil degraus para subir e uma hora de conversa com o guarda até ele mandar um menino olhar a lista. Dong-min passou. Está lavando o pátio com os outros novatos e só desce na lua cheia. Lá embaixo, Sun-ok escuta sem dizer nada, desamarra a trouxa e divide com você o bolinho de arroz que guardou para ele.';
          }
          return 'O guarda do portão não abre a lista para quem não é da seita e manda você descer antes que ele chame alguém. Lá embaixo, Sun-ok vê a sua cara e não pergunta nada. Ela fica até o último candidato descer e vai embora com a trouxa fechada.';
        },
      },
      {
        texto: 'Sentar com ela e esperar até escurecer',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'mente', 0.3);
          marcar(s, 'esperou-com-sun-ok');
          return 'Ela conta de Dong-min carregando cestos de roupa molhada pela ladeira para ter as pernas fortes, e você conta da sua casa. Ao anoitecer, um discípulo de túnica cinza desce com uma lanterna e uma lista. Dong-min passou. Sun-ok agradece a tarde. (Mente +0,3.)';
        },
      },
      {
        texto: 'Dizer que ele passou, sem saber, e cobrar pela notícia',
        efeito(s) {
          s.prata += 5;
          marcar(s, 'vendeu-noticia-falsa-a-sun-ok');
          reputacao(s, 'ohak', -1);
          return 'Ela paga cinco de prata pela notícia e desce a estrada contente. À noite, na estalagem do pé do monte, alguém comenta que dois candidatos de Yeonseong caíram na escadaria e foram levados para a enfermaria. Você não pergunta os nomes.';
        },
      },
    ],
  },
  {
    id: 'ohak-o-lote-recusado',
    regiao: 'ohak',
    titulo: 'O lote recusado',
    condicao: (s) => s.seita !== 'lamina-serena',
    texto: () =>
      'A ferreira Dang Mi-ok forja as espadas de treino da Lâmina Serena há vinte anos, numa forja encostada no primeiro degrau. Esta semana, uma das trinta espadas do lote rachou no primeiro golpe contra o poste, e o intendente da seita mandou descer as trinta de volta, sem pagar nenhuma. Ela jura que o aço é o mesmo de sempre. Diz que o carvão é que veio úmido de Yeonseong, e que só as espadas da última fornada têm defeito. Mas o intendente não quis ouvir.',
    opcoes: [
      {
        texto: 'Testar as trinta espadas, uma a uma, no poste de pinheiro da forja',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['corpo', 'fluxo'], 11)) {
            reputacao(s, 'ohak', 2);
            atributo(s, 'corpo', 0.3);
            s.prata += 3;
            marcar(s, 'separou-as-espadas-de-mi-ok');
            return 'Você bate com cada espada até o braço tremer. Quatro cantam diferente no golpe, um som baixo e sujo, e as quatro são da última fornada. Mi-ok refunde as quatro e sobe com as outras vinte e seis e um papel com o número de cada uma. O intendente paga o lote inteiro. Ela faz questão de lhe dar três de prata do pagamento. (Corpo +0,3, prata +3.)';
          }
          ferir(s, 2);
          return 'Na vigésima espada, o golpe volta torto e abre a palma da sua mão no cabo. Mi-ok enfaixa a mão em silêncio e guarda as espadas que faltam para testar sozinha.';
        },
      },
      {
        texto: 'Subir com ela e falar com o intendente',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['presenca', 'mente'], 12)) {
            reputacao(s, 'ohak', 3);
            atributo(s, 'presenca', 0.3);
            marcar(s, 'falou-pelo-lote-de-mi-ok');
            return 'O intendente recebe vocês no pátio de baixo, de pé, como quem não vai demorar. Você pede só uma coisa: que ele mesmo escolha três espadas do lote e as teste na frente de todos. Ele escolhe, testa, e nenhuma racha. Paga as trinta e manda Mi-ok refundir a última fornada por conta dela. (Presença +0,3.)';
          }
          reputacao(s, 'ohak', -1);
          return 'O intendente interrompe antes de você terminar. Na Lâmina Serena, diz ele, quem entrega espada rachada não entrega a segunda. Mi-ok desce os degraus calada, e você desce atrás dela.';
        },
      },
      {
        texto: 'Ajudar a refundir o lote inteiro na forja',
        efeito(s) {
          passar(s, 4);
          atributo(s, 'corpo', 0.5);
          reputacao(s, 'ohak', 1);
          marcar(s, 'refundiu-o-lote-com-mi-ok');
          return 'Um mês de fole, martelo e carvão comprado de novo, agora de uma carvoaria de Ohak. Mi-ok fala pouco e corrige a sua mão no martelo sem pedir licença. O lote novo sobe completo. O intendente paga sem testar. Mi-ok guarda o dinheiro e volta para a forja. (Corpo +0,5.)';
        },
      },
    ],
  },
];
