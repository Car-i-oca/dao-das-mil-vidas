import { afeicao, atributo, corromper, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import { qiMax } from '../core/cultivo';
import type { Evento } from './eventos';

/** Margens da Fenda: 10 eventos de penhasco, ruína, besta e caça. */
export const EVENTOS_MARGENS: Evento[] = [
  {
    id: 'margens-fogueira-dos-cacadores',
    regiao: 'margens',
    titulo: 'A fogueira dos caçadores',
    texto: () =>
      'Numa saliência de pedra protegida do vento, cinco caçadores dividem um coelho assado e um odre de aguardente de arroz. Um deles reconhece você de longe e faz um gesto largo: "Quem anda aqui sem companhia, ou perdeu o juízo ou deve dinheiro. Senta."',
    opcoes: [
      {
        texto: 'Sentar e ouvir as histórias da noite',
        efeito(s) {
          atributo(s, 'mente', 0.8);
          reputacao(s, 'margens', 3);
          passar(s, 1);
          return 'Você descobre que as bestas descem pela mesma trilha toda lua cheia e que os caçadores mais velhos nunca olham para dentro do abismo. Nenhum deles sabe explicar por quê.';
        },
      },
      {
        texto: 'Pagar uma rodada de aguardente para comprar uma pista',
        disponivel: (s) => s.prata >= 6,
        exige: '6 de prata.',
        efeito(s) {
          s.prata -= 6;
          marcar(s, 'pista-do-ninho');
          return 'Por seis de prata, o mais bêbado deles desenha no chão o caminho de uma ruína onde as bestas fazem ninho. "Mas não diga que fui eu."';
        },
      },
      {
        texto: 'Propor uma caçada ao amanhecer, com você na frente',
        efeito(s) {
          reputacao(s, 'margens', 4);
          iniciarCombate(s, 'lobo-nevoa', Math.max(1, s.reino), 'Ao raiar do dia, um lobo sem pelo salta de um vão entre as pedras. Os caçadores recuam um passo, de propósito: quem propôs a caçada vai na frente.');
          return 'Os caçadores aceitam, com um sorriso torto, e ninguém jura que vai ajudar.';
        },
      },
    ],
  },
  {
    id: 'margens-ninho-na-ruina',
    regiao: 'margens',
    titulo: 'O ninho na ruína',
    condicao: (s) => tem(s, 'pista-do-ninho') || s.reino >= 1,
    texto: () =>
      'Entre colunas quebradas de um posto antigo, três ovos do tamanho de cabeças de criança descansam num ninho de escamas e cinza. Estão mornos, e a casca pulsa, devagar, em roxo. A mãe saiu para caçar, mas pelo cheiro não vai demorar.',
    opcoes: [
      {
        texto: 'Levar um dos ovos para vender em Yeonseong',
        efeito(s) {
          s.prata += 55;
          const c = corromper(s, 4);
          marcar(s, 'roubou-ovo-de-besta');
          s.agenda.push({ ano: ano(s) + 3, id: 'margens-a-ninhada-cobra' });
          return `Um mercador de curiosidades paga cinquenta e cinco de prata e não faz perguntas. O Qi do ovo grudou na sua bolsa.`;
        },
      },
      {
        texto: 'Quebrar os três ovos antes que nasçam',
        efeito(s) {
          atributo(s, 'corpo', 0.7);
          reputacao(s, 'margens', 5);
          marcar(s, 'quebrou-o-ninho');
          s.agenda.push({ ano: ano(s) + 2, id: 'eco-a-mae-do-ninho' });
          return 'Você esmaga as cascas com o calcanhar, uma a uma, e o Qi selvagem escorre pela pedra até sumir numa rachadura. Quando os caçadores souberem, vão pagar a sua aguardente por um ano.';
        },
      },
      {
        texto: 'Deixar tudo como está e sair em silêncio',
        efeito(s) {
          atributo(s, 'mente', 0.6);
          marcar(s, 'poupou-o-ninho');
          s.agenda.push({ ano: ano(s) + 4, id: 'eco-a-sombra-que-lembra' });
          return 'No caminho de volta, uma sombra enorme passa sobre você e segue seu rumo sem baixar o voo. Você começa a achar que uma fera poupada também sabe lembrar.';
        },
      },
    ],
  },
  {
    id: 'margens-eco-do-abismo',
    regiao: 'margens',
    titulo: 'O eco que sabe seu nome',
    condicao: (s) => s.reino >= 1,
    texto: (s) =>
      `Você grita para testar o abismo e, no fim do eco, escuta uma voz que não é a sua dizendo "${s.nome}". Não é uma pergunta. Soa como alguém lendo um nome num livro de contas.`,
    opcoes: [
      {
        texto: 'Responder em voz alta, de igual para igual',
        efeito(s) {
          if (teste(s, ['mente', 'presenca'], 11)) {
            atributo(s, 'mente', 1);
            marcar(s, 'falou-com-o-eco');
            return 'A voz repete o nome mais uma vez, mais baixa, e depois ri, um riso de água. Você sente que passou num teste que não sabia que existia.';
          }
          const c = corromper(s, 4);
          ferir(s, 4);
          return `A voz responde com a sua própria voz, e dentro dela há uma coisa que não é gente. Você cai de joelhos com o nariz sangrando.`;
        },
      },
      {
        texto: 'Jogar uma pedra para ver o que acontece',
        efeito(s) {
          passar(s, 1);
          s.prata += 3;
          return 'A pedra cai por um tempo longo demais. Quando ela para de cair, nada responde, e três moedas de cobre de dois séculos atrás rolam até seus pés, quente, como se alguém a tivesse devolvido.';
        },
      },
      {
        texto: 'Tapar os ouvidos e recuar até a pedra firme',
        efeito(s) {
          s.qi = Math.min(qiMax(s), s.qi + 5);
          return 'Você recua de costas, respirando pelo nariz, até o eco virar vento. No peito, a respiração fica mais funda do que quando você chegou.';
        },
      },
    ],
  },
  {
    id: 'margens-veio-de-cristal',
    regiao: 'margens',
    titulo: 'O veio de cristal',
    texto: () =>
      'Num paredão de rocha negra, uma veia de cristal roxo corre como um relâmpago congelado. Zumbe de leve, no mesmo tom de quando você respira devagar. Um caçador comenta que o Clã Mok pagaria por cada lasca, e que quem demora perto demais fica "doce da cabeça".',
    opcoes: [
      {
        texto: 'Quebrar uma lasca a golpes de pedra e levar',
        efeito(s) {
          s.prata += 40;
          const c = corromper(s, 5);
          marcar(s, 'marcou-o-veio');
          s.agenda.push({ ano: ano(s) + 2, id: 'margens-mok-pergunta-do-veio' });
          return `A lasca vale quarenta de prata em Yeonseong, e a mão que a segurou continua formigando horas depois.`;
        },
      },
      {
        texto: 'Sentar diante do cristal e meditar no zumbido',
        efeito(s) {
          const c = corromper(s, 3);
          atributo(s, 'fluxo', 1.3);
          passar(s, 2);
          return `Duas semanas de zumbido e silêncio. Seu Qi aprende o ritmo do cristal, e você aprende a pagar o preço dele.`;
        },
      },
      {
        texto: 'Anotar a posição do veio e seguir sem tocar',
        efeito(s) {
          atributo(s, 'mente', 0.7);
          marcar(s, 'sabe-do-veio');
          return 'Você desenha a pedra, a curva do paredão e a distância até a ponte, com a precisão de quem pensa em voltar.';
        },
      },
    ],
  },
  {
    id: 'margens-ponte-do-seok',
    regiao: 'margens',
    titulo: 'A ponte nova',
    condicao: (s) => s.reino >= 1,
    texto: (s) =>
      tem(s, 'salvou-cacador')
        ? 'Uma ponte nova, de cordas ainda amarelas, liga duas bordas que ontem só tinham o vazio. No meio dela, Do Seok, o caçador que você puxou do abismo, amarra o último nó e acena como quem espera por você há semanas.'
        : 'Uma ponte de corda nova, de cordas ainda amarelas, liga duas bordas que ontem só tinham o vazio. Um caçador de mãos calejadas amarra o último nó e cobra uma moeda de quem quiser atravessar.',
    opcoes: [
      {
        texto: 'Atravessar e apertar a mão dele',
        efeito(s) {
          if (tem(s, 'salvou-cacador')) {
            s.prata += 15;
            reputacao(s, 'margens', 4);
            return 'Do Seok recusa o pagamento, dá uma risada de dentes tortos e entrega a você um embrulho de carne seca e quinze moedas: "Dívida de vida não se paga em cobre. Tome pelo menos isso."';
          }
          s.prata = Math.max(0, s.prata - 1);
          reputacao(s, 'margens', 1);
          return 'Você paga a moeda, se tiver uma, e atravessa com o vento batendo no manto. O caçador não é de conversa, mas assobia uma melodia curta quando você chega do outro lado.';
        },
      },
      {
        texto: 'Testar as cordas antes, em busca de um defeito',
        efeito(s) {
          atributo(s, 'mente', 0.5);
          passar(s, 1);
          return 'Você encontra um nó mal dado no terceiro vão. O caçador bufa, corrige o nó e, resmungando, admite que o serviço ficou melhor depois de você.';
        },
      },
      {
        texto: 'Cortar uma corda só por provocação',
        efeito(s) {
          reputacao(s, 'margens', -5);
          ferir(s, 3);
          return 'A ponte balança como um bicho, o caçador xinga em três dialetos e você quase cai. Do outro lado, um olhar longo grava o seu rosto.';
        },
      },
    ],
  },
  {
    id: 'margens-febril-vagando',
    regiao: 'margens',
    titulo: 'O febril que ainda anda',
    texto: () =>
      'Um homem de roupa rasgada caminha em linha reta pelo penhasco, sem olhar onde pisa. As veias do pescoço brilham em roxo, e ele cantarola uma canção de ninar. Se você o seguir, ele vai cair. Se você o parar, ele vai tentar morder.',
    opcoes: [
      {
        texto: 'Segurá-lo pelos braços e levar até a Lamparina Fria',
        efeito(s) {
          if (teste(s, ['corpo'], 9)) {
            reputacao(s, 'lamparina', 5);
            afeicao(s, 'abade', 2);
            passar(s, 3);
            return 'Três semanas arrastando um homem que reza e morde, e uma subida que cobra cada fôlego. No portão do mosteiro, o Abade olha, balança a cabeça e manda abrir.';
          }
          ferir(s, 9);
          corromper(s, 2);
          passar(s, 2);
          return 'Ele crava os dentes no seu antebraço e escapa, rindo, rumo ao abismo. A mordida arde, e o gosto de ferro sobe junto.';
        },
      },
      {
        texto: 'Dar a ele um fim limpo, rápido, sem sofrimento',
        efeito(s) {
          atributo(s, 'mente', 0.4);
          reputacao(s, 'margens', 3);
          return 'O golpe é seco e os olhos dele se acalmam antes de fechar. Você carrega o corpo até um vão de pedra e o enterra sob um monte de pedras e põe no topo o único objeto dele, uma colher de madeira.';
        },
      },
      {
        texto: 'Deixar o homem seguir o próprio caminho',
        efeito(s) {
          marcar(s, 'deixou-o-febril');
          s.agenda.push({ ano: ano(s) + 3, id: 'eco-o-irmao-do-febril' });
          return 'Você fica olhando até a figura sumir num dobrar de pedra. Depois, escuta o ruído seco, e não se vira.';
        },
      },
    ],
  },
  {
    id: 'margens-cartografo-de-mok',
    regiao: 'margens',
    titulo: 'O cartógrafo do Clã Mok',
    texto: () =>
      'Um homem de óculos de vidro grosso e luvas verdes mede o penhasco com uma corda de nós e uma tábua de desenho. Está sozinho, longe demais de qualquer abrigo. "Trabalho para uma família que paga bem por mapas honestos", ele diz. "Quanto vale o seu conhecimento do lugar?"',
    opcoes: [
      {
        texto: 'Vender o que você sabe das trilhas',
        efeito(s) {
          s.prata += 28;
          reputacao(s, 'yeonseong', 2);
          marcar(s, 'vendeu-trilhas-aos-mok');
          s.agenda.push({ ano: ano(s) + 3, id: 'eco-as-trilhas-vendidas' });
          return 'Você descreve as trilhas, as pontes, o veio e as colunas. O cartógrafo anota tudo e paga em moedas e em silêncio.';
        },
      },
      {
        texto: 'Dar a ele um mapa errado, de propósito',
        efeito(s) {
          if (teste(s, ['mente', 'presenca'], 10)) {
            reputacao(s, 'margens', 5);
            atributo(s, 'mente', 0.8);
            marcar(s, 'enganou-o-cartografo');
            return 'Os traços errados parecem seguros demais para serem suspeitos. O cartógrafo agradece e sobe pelo caminho que levará os Mok a um beco sem saída. Os caçadores, quando ficam sabendo, passam a pagar a sua aguardente.';
          }
          reputacao(s, 'yeonseong', -4);
          return 'Ele ergue os olhos de trás dos óculos e dá um sorriso triste: "Eu já passei por ali ontem, criança." Risca uma cruz ao lado do seu nome, na margem do mapa.';
        },
      },
      {
        texto: 'Escoltá-lo até o fim da trilha, protegendo o homem',
        efeito(s) {
          iniciarCombate(s, 'lobo-nevoa', Math.max(1, s.reino), 'Um lobo sem pelo sai da neblina, atraído pelo cheiro de tinta fresca. O cartógrafo se esconde atrás de você e sussurra: "Eu pago depois."');
          s.prata += 10;
          afeicao(s, 'harin', 2);
          return 'O cartógrafo adianta dez moedas e promete falar bem de você à herdeira Mok. Mal a trilha começa, algo se mexe no escuro.';
        },
      },
    ],
  },
  {
    id: 'margens-silhueta-do-duelo',
    regiao: 'margens',
    titulo: 'A silhueta na pedra',
    condicao: (s) => s.reino >= 2,
    texto: () =>
      'Na lateral de uma rocha lisa, a erosão desenhou uma figura: alguém de braço esticado e pés abertos, no instante de um golpe. Quando o sol bate de certo jeito, a pedra em volta fica fria, e a silhueta parece segurar uma espada que não está lá. Os caçadores dizem que é um marco do Duelo do Rio.',
    opcoes: [
      {
        texto: 'Copiar a postura, pé por pé, até acertar',
        efeito(s) {
          atributo(s, 'corpo', 1.2);
          passar(s, 2);
          return 'A silhueta exige que o peso fique no pé de trás e o ombro caia um dedo além do que parece natural. Depois de duas semanas, seu corpo aprendeu e o ombro cai sem esforço.';
        },
      },
      {
        texto: 'Encostar a mão na pedra para sentir o que ficou dela',
        efeito(s) {
          const c = corromper(s, 4);
          atributo(s, 'fluxo', 1.4);
          marcar(s, 'tocou-a-silhueta');
          return `A pedra devolve um eco de Qi antigo, seco e fino como lâmina, que passa pelo seu braço e sai pelas costas. Você não esquece o gosto de metal na boca.`;
        },
      },
      {
        texto: 'Desenhar a figura num papel e guardar',
        efeito(s) {
          atributo(s, 'mente', 1);
          marcar(s, 'desenho-da-silhueta');
          s.agenda.push({ ano: ano(s) + 2, id: 'eco-o-desenho-e-o-abade' });
          return 'O traço sai tremido, mas fiel. Você guarda a folha na bolsa para um dia mostrar a quem entenda.';
        },
      },
    ],
  },
  {
    id: 'margens-chuva-roxa',
    regiao: 'margens',
    titulo: 'A chuva roxa',
    texto: () =>
      'O céu das Margens escurece depressa e a chuva que cai é morna, leitosa, com um brilho roxo. Onde ela encosta na pedra, a pedra assobia. Uma família de caçadores se encolhe numa gruta pequena e faz sinal para você entrar.',
    opcoes: [
      {
        texto: 'Entrar na gruta e dividir o espaço com a família',
        efeito(s) {
          reputacao(s, 'margens', 3);
          s.saude = Math.min(s.saudeMax, s.saude + 6);
          passar(s, 1);
          return 'A chuva cai a noite inteira e os caçadores dividem a sopa de raiz com você sem perguntar o nome. A avó conta uma história sobre o rio antes da Fenda e você dorme ouvindo.';
        },
      },
      {
        texto: 'Coletar a água da chuva em frascos para vender',
        efeito(s) {
          s.prata += 22;
          const c = corromper(s, 5);
          return `Você enche o cantil e todos os frascos que cabem na bolsa. Em Yeonseong, a água da chuva vale vinte e duas de prata a quem não tem escrúpulo.`;
        },
      },
      {
        texto: 'Ficar na chuva, de pé, deixando o Qi passar por você',
        efeito(s) {
          const c = corromper(s, 6);
          s.qi = Math.min(qiMax(s), s.qi + 25);
          return `Você abre o peito e deixa a chuva roxa lavar o rosto. O Qi sobe por baixo da pele como um segundo coração. Mas a pele, depois, parece fina demais.`;
        },
      },
    ],
  },
  {
    id: 'margens-feira-de-ossos',
    regiao: 'margens',
    titulo: 'A feira de ossos',
    texto: () =>
      'Numa plataforma de tábuas sobre o vazio, um mercador de dentes de ouro estende peles, garras e fêmures de bestas. Cada peça tem uma tira de papel com o nome da fera e a data da morte. Ele fala baixo, como quem tem medo de ser ouvido por algo embaixo.',
    opcoes: [
      {
        texto: 'Comprar uma presa de lobo da névoa para amuleto',
        disponivel: (s) => s.prata >= 20,
        exige: '20 de prata.',
        efeito(s) {
          s.prata -= 20;
          atributo(s, 'corpo', 0.8);
          marcar(s, 'presa-de-lobo');
          s.agenda.push({ ano: ano(s) + 3, id: 'eco-a-nevoa-dos-lobos' });
          return 'A presa fica pendurada no seu pescoço, fria como uma moeda. Quando você a segura, o corpo parece lembrar como é correr com quatro patas.';
        },
      },
      {
        texto: 'Oferecer a garra de uma besta que você matou',
        disponivel: (s) => ['venceu:cobra-canal', 'venceu:lobo-nevoa', 'venceu:besta-fenda', 'venceu:guardiao-abismo', 'venceu:serpente-leito'].some((m) => s.marcas.includes(m)),
        exige: 'Ter vencido uma besta.',
        efeito(s) {
          s.prata += 35;
          reputacao(s, 'margens', 2);
          return 'O mercador examina sua garra com uma lupa de bronze, concorda que é autêntica e paga trinta e cinco de prata. Prega a sua data na tira de papel e a coloca numa fileira de outras.';
        },
      },
      {
        texto: 'Roubar uma garra enquanto o mercador discute com um freguês',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 10)) {
            s.prata += 15;
            marcar(s, 'roubou-na-feira');
            s.agenda.push({ ano: ano(s) + 2, id: 'eco-o-mercador-de-ossos' });
            return 'A garra some para dentro da manga com uma mão que parece ter vontade própria. Ninguém repara, e você vende a peça duas pedras adiante por quinze de prata.';
          }
          reputacao(s, 'margens', -6);
          ferir(s, 4);
          return 'O mercador não grita: assobia, e dois ajudantes surgem de baixo da plataforma. Você sai com a garra, mas com as costelas doídas e o nome numa lista.';
        },
      },
    ],
  },
];
