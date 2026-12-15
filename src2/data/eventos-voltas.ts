import { afeicao, atributo, corromper, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Evento } from './eventos';

/**
 * Lote 5: consequências que voltam anos depois. Todos só acontecem quando agendados por uma escolha
 * anterior (soAgenda) e, como os outros eventos agendados, esperam o jogador voltar à região.
 */
export const EVENTOS_VOLTAS: Evento[] = [
  {
    id: 'margens-a-ninhada-cobra',
    regiao: 'margens',
    soAgenda: true,
    titulo: 'O que nasceu do ovo roubado',
    texto: () =>
      'Um caçador desce a trilha das Margens com más notícias: o mercador que comprou o ovo da ruína morreu numa noite de gritos, e uma coisa de escamas roxas anda rondando a ponte de corda, farejando alguém. Ele aponta para você com o queixo.',
    opcoes: [
      {
        texto: 'Esperar a criatura na ruína e enfrentá-la sozinho',
        efeito(s) {
          iniciarCombate(s, 'besta-fenda', Math.max(1, s.reino), 'A criatura sai do escuro já crescida, de escamas roxas e olhos de brasa. Ela fareja o ar uma vez e vem direto até você, sem hesitar.');
          return 'Você escolhe um trecho de pedra firme, planta os pés e espera. O caçador volta para a trilha, de propósito, deixando a briga para quem a causou.';
        },
      },
      {
        texto: 'Subir o penhasco com a criatura atrás e deixá-la na borda do abismo',
        efeito(s) {
          if (teste(s, ['corpo', 'mente'], 12)) {
            atributo(s, 'mente', 1);
            reputacao(s, 'margens', 6);
            return 'Você a atrai por uma crista estreita onde o bicho, grande demais, perde o apoio e despenca de volta à Fenda, sem um som. Contar os passos de cada pedra, na subida, ensina você a pensar com os pés. Os caçadores batem a lança no chão à sua passagem.';
          }
          ferir(s, 10);
          corromper(s, 3);
          return 'A cobra adivinha o truque e arranca um pedaço do seu flanco com uma dentada antes de escorregar para o abismo. Você volta mancando, o ferimento brilhando em roxo.';
        },
      },
      {
        texto: 'Pagar um caçador para cuidar do problema',
        disponivel: (s) => s.prata >= 40,
        exige: '40 de prata.',
        efeito(s) {
          s.prata -= 40;
          reputacao(s, 'margens', -4);
          return 'O caçador pega a prata, olha você por muito tempo e vai embora sem dizer nada. A criatura aparece morta três dias depois, mas na ponte de corda os homens passam a olhar para o outro lado quando você chega.';
        },
      },
    ],
  },
  {
    id: 'margens-mok-pergunta-do-veio',
    regiao: 'margens',
    soAgenda: true,
    titulo: 'Os Mok perguntam do cristal',
    texto: () =>
      'Um homem de luvas verdes aparece na sua fogueira nas Margens, sem armas e sem pressa. "Mok Ha-rin quer saber de onde veio aquele cristal", ele diz. "Paga bem por um mapa, paga melhor por uma escolta."',
    opcoes: [
      {
        texto: 'Mostrar o veio e cobrar a escolta',
        efeito(s) {
          s.prata += 70;
          afeicao(s, 'harin', 3);
          marcar(s, 'guiou-os-mok-ao-veio');
          passar(s, 1);
          return 'Vocês passam uma semana pelas pedras, e o homem das luvas mede o veio com uma corda de nós. O pagamento vem em prata, setenta moedas, e em um silêncio de quem agora tem uma dívida com você.';
        },
      },
      {
        texto: 'Dizer que não lembra, e despistar o homem',
        efeito(s) {
          afeicao(s, 'harin', -3);
          atributo(s, 'mente', 0.8);
          return 'Você oferece sopa de raiz e muda de assunto sempre que ele volta ao cristal. Manter a mentira de pé exige atenção a cada frase. No fim, ele aceita a sopa e vai embora com cara de quem anotou as duas.';
        },
      },
      {
        texto: 'Levar o homem a um veio falso, longe do verdadeiro',
        efeito(s) {
          if (teste(s, ['mente', 'presenca'], 11)) {
            atributo(s, 'mente', 1);
            reputacao(s, 'margens', 3);
            marcar(s, 'enganou-os-mok');
            s.agenda.push({ ano: ano(s) + 3, id: 'eco-o-veio-de-mica' });
            return 'Você o leva a uma pedra comum, de brilho de mica, e fala com convicção do "cristal dos antigos". Ele mede, anota, agradece e parte. O veio verdadeiro continua seu e dos caçadores.';
          }
          afeicao(s, 'harin', -6);
          reputacao(s, 'yeonseong', -3);
          return 'O homem pega um grão de mica, esfrega entre os dedos e sorri sem calor. "Boa tentativa", ele diz. A herdeira Mok vai saber da história antes de você chegar a Yeonseong, e os comerciantes de lá vão repetir.';
        },
      },
    ],
  },
  {
    id: 'cais-o-menino-cresceu',
    regiao: 'cais',
    soAgenda: true,
    titulo: 'O menino do cais, já rapaz',
    texto: (s) =>
      tem(s, 'alimentou-o-menino')
        ? 'Passaram-se quatro anos, e um rapaz de ombros largos para na sua frente no cais. É o menino da sopa, agora chefe de um bando de recados. "Eu disse que ia me lembrar", ele diz, e põe uma moeda de cobre na sua mão: a primeira informação, de graça.'
        : tem(s, 'pagou-o-menino')
          ? 'Passaram-se quatro anos, e um rapaz de ombros largos para na sua frente no cais. É o menino das informações, agora dono de uma rede de recados. "Você me pagou antes de todo mundo", ele diz, sorrindo. "Hoje eu tenho um preço, mas para o senhor ele é mais baixo."'
          : 'Passaram-se quatro anos, e um rapaz de ombros largos para na sua frente no cais. É o menino que você mandou embora, agora dono de uma rede de vigias. "Não guardo mágoa", ele diz. "Mas guardo tudo."',
    opcoes: [
      {
        texto: 'Ouvir o que o rapaz tem a dizer e pagar o preço dele',
        disponivel: (s) => tem(s, 'enxotou-o-menino') ? s.prata >= 20 : true,
        exige: '20 de prata.',
        efeito(s) {
          if (tem(s, 'enxotou-o-menino')) {
            s.prata -= 20;
            atributo(s, 'mente', 1);
            return 'O preço é pesado, e o rapaz sabe que você sabe o motivo. A informação, porém, é boa: um carregamento de Qi engarrafado vai passar pela foz do rio sem vigilância, e você aprende a ler no cais quem avisa e quem vende.';
          }
          s.prata += 15;
          atributo(s, 'mente', 0.8);
          return 'O rapaz conta de um barqueiro que quer vender uma carga sem registro da Irmandade, e você revende a notícia a um comprador do outro lado do cais. A conta fecha com quinze de lucro.';
        },
      },
      {
        texto: 'Contratar o rapaz como seus olhos no cais, por dez de prata',
        disponivel: (s) => s.prata >= 10,
        exige: '10 de prata.',
        efeito(s) {
          marcar(s, 'contratou-o-rapaz');
          s.agenda.push({ ano: ano(s) + 2, id: 'eco-os-olhos-do-cais' });
          reputacao(s, 'cais', 5);
          s.prata -= 10;
          atributo(s, 'presenca', 0.7);
          return 'Um acordo de aperto de mão, e os dez de prata mudam de bolso na hora. Ele já conta, de saída, quem chegou ontem e quem deixou de pagar. Pyo balança a bengala em aprovação, de longe.';
        },
      },
      {
        texto: 'Dar um conselho e seguir adiante, sem acordo nenhum',
        efeito(s) {
          atributo(s, 'mente', 0.5);
          reputacao(s, 'cais', 2);
          return 'Você diz que quem vende o que sabe deve escolher a quem vende. Ele ouve com seriedade excessiva e, na hora de se despedir, faz uma reverência de remador.';
        },
      },
    ],
  },
  {
    id: 'yeonseong-a-divida-do-armazem',
    regiao: 'yeonseong',
    soAgenda: true,
    titulo: 'A menina do armazém',
    texto: () =>
      'Três anos depois do incêndio, uma menina de oito anos espera diante da sua hospedagem em Yeonseong, com um embrulho de pano nas mãos. Atrás dela, a avó, de olhos úmidos, faz um sinal para que ela entre. "Minha neta não esqueceu o seu rosto. Eu também não."',
    opcoes: [
      {
        texto: 'Aceitar o embrulho e comer com a família',
        efeito(s) {
          s.saude = Math.min(s.saudeMax, s.saude + 8);
          reputacao(s, 'yeonseong', 4);
          atributo(s, 'presenca', 0.6);
          return 'Dentro do pano, um bolo de arroz e uma tigela de ervas. A família conta como reconstruiu o armazém tábua por tábua e como a menina ainda tem medo de fumaça. Você come tudo e escuta o resto.';
        },
      },
      {
        texto: 'Recusar a oferta e devolver o embrulho para a mesa deles',
        efeito(s) {
          reputacao(s, 'yeonseong', 2);
          atributo(s, 'mente', 0.4);
          return 'Você diz que aquela casa precisa mais do arroz do que você precisa de agradecimento, e a avó insiste, e você insiste mais. No fim, o embrulho volta para a mesa e a menina, escondida atrás da avó, dá um risinho.';
        },
      },
      {
        texto: 'Pedir à avó que apresente você ao fornecedor do armazém',
        efeito(s) {
          s.prata += 25;
          reputacao(s, 'yeonseong', 3);
          marcar(s, 'conhece-o-fornecedor');
          return 'A avó leva você ao dono de uma casa de comércio que vende arroz ao armazém desde os tempos do pai dela. Ele paga vinte e cinco de prata adiantados por um recado que você leva à outra margem do rio.';
        },
      },
    ],
  },
  {
    id: 'lamparina-o-rapaz-de-ohak',
    regiao: 'lamparina',
    soAgenda: true,
    titulo: 'O rapaz que fugiu de Ohak',
    condicao: (s) => tem(s, 'escondeu-o-fugitivo'),
    texto: () =>
      'Três anos depois do refúgio, um espadachim de túnica cinza com o selo da Lâmina Serena inteiro no peito bate à porta do mosteiro. É o rapaz que você escondeu no depósito de lenha. Ele parece mais velho do que o tempo explica, e traz um cabo de espada embrulhado em seda.',
    opcoes: [
      {
        texto: 'Receber o rapaz e ouvir o que aconteceu em Ohak',
        efeito(s) {
          reputacao(s, 'ohak', 4);
          atributo(s, 'mente', 0.8);
          return 'Ele conta que voltou à Lâmina Serena e cumpriu o castigo: dois anos de joelhos nos degraus. Hoje ensina a primeira postura aos novatos, e a história de quem o escondeu já circula entre os discípulos. "Lembrei do seu nome o tempo todo", ele diz.';
        },
      },
      {
        texto: 'Aceitar o cabo de espada como lembrança e trocar uma lição',
        efeito(s) {
          atributo(s, 'corpo', 1);
          passar(s, 2);
          return 'Duas semanas de madrugadas no pátio: ele ensina a você um corte curto que raramente aparece nos manuais, e você ensina a ele um jeito de respirar que o acalma. Quando se despedem, o cabo de espada fica pendurado na parede do seu alojamento.';
        },
      },
      {
        texto: 'Pedir que ele leve uma carta sua para o mestre da Lâmina Serena',
        efeito(s) {
          reputacao(s, 'ohak', 6);
          marcar(s, 'carta-ao-mestre-yeom');
          return 'O rapaz guarda a carta no peito com cuidado de mensageiro. Quando ele desce a montanha, você já sabe qual vai ser a resposta, em duas linhas secas, no estilo de Yeom Sa-hyeon: "Recebida. Agradecido."';
        },
      },
    ],
  },
  {
    id: 'lamparina-o-tropeiro-volta',
    regiao: 'lamparina',
    soAgenda: true,
    titulo: 'O tropeiro e o menino',
    texto: () =>
      'Uma caravana de três mulas sobe o planalto devagar, em dia limpo. À frente, um tropeiro de rosto queimado e um menino de oito anos que acena como quem reconhece um velho amigo. "Foi o senhor que abriu o portão para nós", diz o menino, e o tropeiro aperta os lábios para não rir.',
    opcoes: [
      {
        texto: 'Comprar do tropeiro um odre de óleo de qualidade para o mosteiro',
        disponivel: (s) => s.prata >= 12,
        exige: '12 de prata.',
        efeito(s) {
          s.prata -= 12;
          reputacao(s, 'lamparina', 5);
          return 'O óleo chega ao salão alto no mesmo dia, e Irmão Seo-dam, que raramente comenta algo, aceita o odre com um aceno curto de cabeça.';
        },
      },
      {
        texto: 'Ensinar o menino a segurar uma corda sem machucar a mão',
        efeito(s) {
          atributo(s, 'presenca', 0.7);
          reputacao(s, 'lamparina', 2);
          passar(s, 1);
          return 'A lição se estica por uma semana de tardes, com nós e voltas de corda, e o menino aprende rápido. Na hora de partir, ele deixa um nó de pastor no seu pulso, de presente.';
        },
      },
      {
        texto: 'Pedir ao tropeiro notícias do mundo lá embaixo',
        efeito(s) {
          atributo(s, 'mente', 0.9);
          marcar(s, 'ouviu-o-tropeiro');
          return 'O tropeiro fala a tarde inteira: a Fenda largou três palmos em um ano, o preço do arroz subiu, as seitas andam se olhando de lado. Você anota tudo e vai dormir sabendo mais do que sabia.';
        },
      },
    ],
  },
  {
    id: 'lamparina-o-silencio-responde',
    regiao: 'lamparina',
    soAgenda: true,
    titulo: 'O monge que voltou a falar',
    texto: (s) =>
      tem(s, 'quebrou-o-silencio')
        ? 'Passaram-se quatro anos desde que você o provocou, e o monge do voto de silêncio procura você no claustro. Pela primeira vez desde aquele dia, fala com voz baixa e firme: "Eu devia isto a quem me fez abrir a boca, mesmo pelo motivo errado."'
        : 'Passaram-se quatro anos desde o bilhete sob a vassoura, e o monge do voto de silêncio deixa uma pedrinha lisa no seu degrau. Depois, com uma voz que parece vir de um poço, diz uma única frase: "Obrigado pelo papel."',
    opcoes: [
      {
        texto: 'Escutar o monge sem interromper',
        efeito(s) {
          atributo(s, 'fluxo', 1);
          s.corrupcao = Math.max(0, s.corrupcao - 4);
          return 'Ele conta o que o voto guardava: o nome de um irmão que morreu de febre sob os seus cuidados, e que ele jurou não repetir. Pôr aquilo em voz alta alivia o monge, e parte do peso que você carregava desde o Bambuzal escorre junto, deixando o claustro mais leve.';
        },
      },
      {
        texto: 'Devolver ao monge a pedrinha, para que ele a guarde',
        disponivel: (s) => tem(s, 'bilhete-do-silencio'),
        exige: 'Ter deixado o bilhete.',
        efeito(s) {
          atributo(s, 'presenca', 0.6);
          reputacao(s, 'lamparina', 3);
          return 'Ele pega a pedra, aperta na mão e a leva ao peitoril da cela, onde há outra, igual. As duas ficam lado a lado, e ele diz que elas estavam esperando.';
        },
      },
      {
        texto: 'Pedir perdão pela provocação',
        disponivel: (s) => tem(s, 'quebrou-o-silencio'),
        exige: 'Ter provocado o monge.',
        efeito(s) {
          atributo(s, 'presenca', 0.6);
          reputacao(s, 'lamparina', 3);
          return 'O monge ouve o pedido até o fim. "Foi mal feito e fez bem", responde. "Fique com os dois."';
        },
      },
      {
        texto: 'Pedir que ele ensine um pouco do que sabe de silêncio',
        efeito(s) {
          atributo(s, 'mente', 1);
          passar(s, 3);
          return 'Três semanas de aulas sem palavras: observar, respirar, repetir. O monge corrige você com um dedo no ombro e um olhar. No fim, o silêncio vira ferramenta, e você sabe afiá-la.';
        },
      },
    ],
  },
  {
    id: 'bambuzal-yoo-seul-volta',
    regiao: 'bambuzal',
    soAgenda: true,
    titulo: 'A carta de Yoo-seul',
    condicao: (s) => tem(s, 'salvou-yoo-seul'),
    texto: () =>
      'Três anos depois da noite no poço, um mensageiro entrega uma carta de papel de arroz, escrita em letra apressada: "Estou fora do Culto, numa aldeia de tecelãs ao norte. Voltei a dormir. Não esqueci quem segurou minha cabeça. Se algum dia precisar de uma cama, a minha tem espaço."',
    opcoes: [
      {
        texto: 'Responder com uma carta e seis moedas',
        disponivel: (s) => s.prata >= 6,
        exige: '6 de prata.',
        efeito(s) {
          s.prata -= 6;
          reputacao(s, 'bambuzal', 3);
          atributo(s, 'presenca', 0.5);
          return 'Você escreve três linhas e as manda com o mensageiro, junto de seis moedas de cobre num lenço. É pouco, mas ela vai saber que você leu.';
        },
      },
      {
        texto: 'Queimar a carta, para que o Culto não a ache',
        efeito(s) {
          atributo(s, 'mente', 0.6);
          return 'O papel de arroz some em segundos, e a fumaça cheira a bambu. Você guarda cada palavra de cabeça, e a aldeia das tecelãs fica só na sua memória.';
        },
      },
      {
        texto: 'Visitar Yoo-seul e levar notícias do Bambuzal',
        efeito(s) {
          atributo(s, 'fluxo', 0.8);
          s.corrupcao = Math.max(0, s.corrupcao - 3);
          passar(s, 3);
          return 'A viagem e a estadia levam três semanas. A aldeia de tecelãs tem cheiro de lã molhada, e Yoo-seul, magra e de olhar limpo, ensina você a tecer. O ritmo do tear acalma o seu Qi, e a corrupção cede um pouco. Ela põe um pano pequeno no seu bolso: o primeiro que fez sem tremer.';
        },
      },
    ],
  },
  {
    id: 'ohak-o-guarda-agora-capitao',
    regiao: 'ohak',
    soAgenda: true,
    titulo: 'O guarda que subiu de posto',
    condicao: (s) => s.seita !== 'lamina-serena',
    texto: (s) =>
      'Três anos depois, o guarda do portão de Ohak, agora com a faixa de capitão da guarda externa, para você no meio da escadaria. "Me lembro de você", ele diz, sem aspereza. ' +
      (tem(s, 'subornou-o-guarda')
        ? '"Cinco moedas num portão me ensinaram a ficar de olho em quem tem pressa. Não escapou da minha lista."'
        : tem(s, 'trocou-golpes-com-o-guarda')
          ? '"A pancada no cotovelo, o toque no ombro. Eu me lembro dos dois."'
          : '"Você quis ver como se treina. Eu também gostaria de saber o que viu."'),
    opcoes: [
      {
        texto: 'Contar o que fez desde então, sem esconder nada',
        efeito(s) {
          marcar(s, 'contou-ao-capitao');
          reputacao(s, 'ohak', 5);
          atributo(s, 'presenca', 0.8);
          return 'Você narra em voz baixa as lutas e as perdas. O capitão anota com carvão numa tábua de cera e, no fim, devolve a tábua: "Pode apagar o que quiser. Só não esqueça."';
        },
      },
      {
        texto: 'Pedir ao capitão que o apresente a um mestre da Lâmina',
        efeito(s) {
          marcar(s, 'apresentado-a-ohak');
          reputacao(s, 'ohak', 3);
          atributo(s, 'mente', 0.6);
          passar(s, 1);
          return 'O capitão balança a cabeça e promete falar com o mestre de postura. Uma semana depois, chega o recado: uma hora de conversa, sentado no pátio externo, vendo o treino de uma posição que o mestre faz questão de explicar.';
        },
      },
      {
        texto: 'Propor ao capitão uma troca de golpes de madeira',
        efeito(s) {
          if (teste(s, ['corpo'], 11)) {
            atributo(s, 'corpo', 0.8);
            reputacao(s, 'ohak', 4);
            return 'O toque no ombro dele é seu e limpo, e o capitão ri alto, algo que raramente faz diante de discípulos.';
          }
          ferir(s, 5);
          return 'Ele corrige sua guarda com uma pancada seca no cotovelo e diz, sem malícia: "Treinou, mas treinou os mesmos erros." A dor ensina mais do que o elogio ensinaria.';
        },
      },
    ],
  },
  {
    id: 'yeonseong-harin-cobra',
    regiao: 'yeonseong',
    soAgenda: true,
    titulo: 'Mok Ha-rin cobra sua parte',
    texto: (s) =>
      tem(s, 'vendeu-a-harin')
        ? 'Dois anos depois da noite no escritório, Mok Ha-rin para diante de você com um selo de cera verde. O tio continua nos negócios, e ela sabe quem o avisou. "Você me deve uma explicação, e uma reparação."'
        : 'Dois anos depois da noite no escritório, Mok Ha-rin aparece diante de você com um selo de cera verde. "O tio saiu dos negócios, e o clã respira. Agora preciso que você faça o que eu preciso."',
    opcoes: [
      {
        texto: 'Ouvir o pedido dela antes de decidir',
        disponivel: (s) => !tem(s, 'vendeu-a-harin'),
        exige: 'Não ter traído Harin.',
        efeito(s) {
          afeicao(s, 'harin', 3);
          atributo(s, 'mente', 0.7);
          return 'Ela quer alguém de confiança nas Margens, com um guia dela, para medir um cristal que o clã encontrou e esconder a localização do resto da família. É um pedido de uma pessoa cansada de confiar só em parentes.';
        },
      },
      {
        texto: 'Recusar, citando o serviço que você já fez',
        disponivel: (s) => !tem(s, 'vendeu-a-harin'),
        exige: 'Não ter traído Harin.',
        efeito(s) {
          afeicao(s, 'harin', -3);
          atributo(s, 'presenca', 0.7);
          return 'Você diz que o que fez foi pago, e que a amizade é outra conta. Ela concorda com a cabeça, devagar, e guarda o selo. A porta ainda fica aberta, mas só um pouco.';
        },
      },
      {
        texto: 'Pedir como pagamento vinte de prata, e nenhuma pergunta',
        disponivel: (s) => !tem(s, 'vendeu-a-harin'),
        exige: 'Não ter traído Harin.',
        efeito(s) {
          marcar(s, 'favor-de-harin');
          s.agenda.push({ ano: ano(s) + 3, id: 'eco-a-caixa-de-harin' });
          afeicao(s, 'harin', 2);
          s.prata += 20;
          return 'Harin sorri com um canto da boca. "Sempre soube que você pensava a longo prazo." Ela conta vinte de prata na mesa, e nenhum dos dois volta ao assunto.';
        },
      },
      {
        texto: 'Confessar a traição e devolver a prata que recebeu do tio',
        disponivel: (s) => tem(s, 'vendeu-a-harin') && s.prata >= 40,
        exige: 'Ter traído Harin e ter 40 de prata.',
        efeito(s) {
          marcar(s, 'confessou-a-harin');
          s.prata -= 40;
          afeicao(s, 'harin', 6);
          reputacao(s, 'yeonseong', 2);
          return 'Você coloca as quarenta moedas na mesa, sem enfeite. Harin conta uma a uma, guarda tudo e diz só: "A próxima mentira custa mais."';
        },
      },
      {
        texto: 'Negar tudo, olhando nos olhos dela',
        disponivel: (s) => tem(s, 'vendeu-a-harin'),
        exige: 'Ter traído Harin.',
        efeito(s) {
          marcar(s, 'negou-a-harin');
          if (teste(s, ['mente', 'presenca'], 12)) {
            atributo(s, 'mente', 0.8);
            afeicao(s, 'harin', 3);
            return 'Você sustenta o olhar até ela baixar o selo. "Então foi outro", ela diz, e a dúvida que fica nos olhos dela já é uma vitória.';
          }
          afeicao(s, 'harin', -6);
          reputacao(s, 'yeonseong', -4);
          return 'Ela sorri sem calor e coloca sobre a mesa a página de um livro de contas com o nome do seu mensageiro. Em Yeonseong, a fama de mentiroso corre depressa.';
        },
      },
    ],
  },
  {
    id: 'estepe-o-escriturario-volta',
    regiao: 'estepe',
    soAgenda: true,
    titulo: 'O escriturário de túnica verde',
    condicao: (s) => s.seita === 'setimo-vento',
    texto: (s) =>
      tem(s, 'soltou-o-cativo')
        ? 'Quatro anos depois de você cortar as cordas, um homem de túnica verde cruza a estepe numa mula, sozinho. É o escriturário de Yeonseong, agora com um selo de magistrado. "Vim agradecer", ele diz. "E avisar de algo que o senhor khan não vai gostar de ouvir."'
        : 'Quatro anos depois da noite na tenda e da coalhada, um homem de túnica verde cruza a estepe numa mula, sozinho. É o escriturário de Yeonseong, agora com um selo de magistrado. "Vim retribuir", ele diz. "E trago uma proposta que o senhor khan não vai gostar de ouvir."',
    opcoes: [
      {
        texto: 'Acompanhar o homem até a tenda do khan e levar o recado',
        efeito(s) {
          afeicao(s, 'khan', 2);
          reputacao(s, 'yeonseong', 3);
          reputacao(s, 'estepe', 3);
          atributo(s, 'presenca', 1);
          return 'O khan escuta de pé, sem convidar o visitante a sentar, e responde por três frases curtas. O escriturário agradece e parte vivo. Você aprende, vendo os dois, a medir uma conversa pelo que não é dito.';
        },
      },
      {
        texto: 'Pedir ao escriturário uma carta de apresentação para a cidade',
        efeito(s) {
          marcar(s, 'salvo-conduto-de-yeonseong');
          s.agenda.push({ ano: ano(s) + 2, id: 'eco-a-carta-no-portao' });
          reputacao(s, 'yeonseong', 4);
          return 'Ele escreve e carimba sem discutir: uma carta de apresentação que os guardas do portão leste de Yeonseong vão ler com atenção, para você e um cavalo.';
        },
      },
      {
        texto: 'Mandar o homem embora sem ouvi-lo',
        efeito(s) {
          reputacao(s, 'yeonseong', -3);
          afeicao(s, 'khan', 1);
          atributo(s, 'presenca', 0.5);
          return 'Você aponta o horizonte e diz que a estepe não tem ouvidos para ele. A mula dá a volta sozinha, e o escriturário sai com a dignidade de quem já esperava. O khan, de longe, assente em sua direção.';
        },
      },
    ],
  },
  {
    id: 'lamparina-a-peregrina-escreve',
    regiao: 'lamparina',
    soAgenda: true,
    titulo: 'A agulha da peregrina',
    texto: () =>
      'Dois anos depois da noite de abrigo, uma gralha pousa no beiral do seu alojamento com um tubo de bambu amarrado à pata. Dentro, um papel dobrado e uma quarta agulha fina: "O Culto deixou de me caçar. Fique com esta, e que ela lhe lembre que alguém a deve."',
    opcoes: [
      {
        texto: 'Guardar a agulha junto do frasco roxo',
        efeito(s) {
          marcar(s, 'agulha-da-peregrina');
          s.agenda.push({ ano: ano(s) + 3, id: 'eco-a-agulha-reconhecida' });
          reputacao(s, 'bambuzal', 4);
          atributo(s, 'mente', 0.6);
          return 'As duas peças ficam lado a lado numa caixa de madeira. Você passa a ser, entre os rezadores que ouvem falar da agulha, aquele que abrigou a fugitiva e não contou a ninguém.';
        },
      },
      {
        texto: 'Mostrar o bilhete ao Abade e pedir conselho',
        efeito(s) {
          afeicao(s, 'abade', 3);
          atributo(s, 'mente', 0.8);
          reputacao(s, 'lamparina', 2);
          return 'O Abade lê duas vezes, devolve o papel e diz, devagar: "Quem abriga uma fugitiva uma vez, abriga dez. Prepare o depósito." Ele sorri o sorriso de quem está contando a si mesmo uma piada antiga.';
        },
      },
      {
        texto: 'Queimar o bilhete e jogar a agulha no fundo do poço',
        efeito(s) {
          s.corrupcao = Math.max(0, s.corrupcao - 2);
          reputacao(s, 'lamparina', 3);
          return 'O poço do mosteiro engole a agulha sem som. Largar o último laço com o Culto alivia o peito, e os monges que vêem você subir o balde notam o seu rosto mais leve.';
        },
      },
    ],
  },
];
