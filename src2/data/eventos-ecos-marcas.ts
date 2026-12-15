import { afeicao, atributo, corromper, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Evento } from './eventos';

/**
 * Lote 6: ecos. Marcas que antes só ficavam na memória do personagem (jurou a Muralha, derrubou a tigela,
 * fingiu não ver a balança...) agora são lidas por um evento que cobra, agradece ou devolve o que foi feito.
 * Todos exigem a marca e algum tempo de vida (semana >= 96), para não colar na escolha original.
 */
const passouTempo = (semana: number) => semana >= 96;

export const EVENTOS_ECOS_MARCAS: Evento[] = [
  {
    id: 'eco-ohak-o-que-a-muralha-gasta',
    regiao: 'ohak',
    titulo: 'O que a Muralha gasta',
    condicao: (s) => tem(s, 'jurou-a-muralha') && passouTempo(s.semana),
    texto: () =>
      'Na escadaria de Ohak, um discípulo de dezessete anos, Han Du-seok, para você com as duas mãos e a cara de quem não dorme há semanas. Ele entrou no círculo da Muralha no inverno passado. "Você segurou a espada por mais tempo que qualquer um de nós e ainda anda em pé", diz. "Como?"',
    opcoes: [
      {
        texto: 'Ensinar a respiração curta que você aprendeu a poupar',
        efeito(s) {
          atributo(s, 'mente', 0.8);
          reputacao(s, 'ohak', 4);
          marcar(s, 'ensinou-du-seok');
          return 'Você mostra como soltar o ar antes que a espada o puxe, e como não olhar para o buraco no meio do círculo. Du-seok repete até acertar. Ensinar o que custou caro obriga você a entender melhor o que fez.';
        },
      },
      {
        texto: 'Dizer a verdade: ninguém sai inteiro, e ele deveria sair do círculo',
        efeito(s) {
          marcar(s, 'disse-a-du-seok-o-preco');
          reputacao(s, 'ohak', -5);
          atributo(s, 'presenca', 0.8);
          return 'Du-seok empalidece mais ainda. "Se eu sair, outro entra no meu lugar", responde, e vai embora sem agradecer. Você fica pensando se falou para ajudá-lo ou para se sentir menos só.';
        },
      },
      {
        texto: 'Dar a ele um dos seus remédios e mandá-lo dormir',
        disponivel: (s) => s.prata >= 15,
        exige: '15 de prata.',
        efeito(s) {
          s.prata -= 15;
          afeicao(s, 'gong', 1);
          reputacao(s, 'ohak', 3);
          return 'Você compra um remédio na barraca da escadaria e entrega nas mãos dele. Du-seok dorme catorze horas seguidas, e na semana seguinte o encarregado do círculo comenta que a fileira dele ficou mais firme.';
        },
      },
    ],
  },
  {
    id: 'eco-ohak-o-fio-que-caiu',
    regiao: 'ohak',
    titulo: 'O fio que caiu',
    condicao: (s) => tem(s, 'recusou-a-muralha') && passouTempo(s.semana),
    texto: () =>
      'Uma mulher de manto cinza espera na curva da trilha, com um fio de seda enrolado no pulso. É a irmã de um discípulo que ocupou o seu lugar no círculo da Muralha depois que você recusou. "Ele ainda respira", diz ela. "Mas não acorda. Eu só quero saber se valeu a pena."',
    opcoes: [
      {
        texto: 'Dizer que recusar foi certo e que o preço do círculo é injusto',
        efeito(s) {
          atributo(s, 'presenca', 0.8);
          reputacao(s, 'ohak', -4);
          return 'Ela escuta até o fim e não responde. Antes de ir, aperta o fio no punho com tanta força que a seda deixa uma marca branca. Você disse o que pensava, e ficou com o peso inteiro dele.';
        },
      },
      {
        texto: 'Pedir perdão e oferecer prata para o tratamento dele',
        disponivel: (s) => s.prata >= 30,
        exige: '30 de prata.',
        efeito(s) {
          s.prata -= 30;
          reputacao(s, 'ohak', 5);
          reputacao(s, 'lamparina', 3);
          return 'Ela aceita a prata sem agradecer e promete levar o irmão ao Mosteiro da Lamparina Fria. "Não é por você", avisa. "É por ele." Trinta moedas pesam menos que o silêncio dela.';
        },
      },
      {
        texto: 'Não dizer nada e acompanhá-la até o portão do mosteiro',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'mente', 0.6);
          reputacao(s, 'lamparina', 2);
          return 'Vocês caminham uma semana sem trocar uma palavra. No portão, os monges levam o doente para dentro, e ela finalmente chora, de costas para você. Algumas perguntas só se respondem ficando ao lado de quem as faz.';
        },
      },
    ],
  },
  {
    id: 'eco-bambuzal-o-rio-lembra',
    regiao: 'bambuzal',
    titulo: 'O rio lembra',
    condicao: (s) => tem(s, 'bebeu-a-grande-tigela') && passouTempo(s.semana),
    texto: () =>
      'No meio da noite, a sede acorda você. Não é sede de água: é uma vontade fria, vinda do peito, de voltar à clareira da grande tigela. Na névoa roxa do Bambuzal, uma voz que parece a de Dok Gu-ryong sussurra seu nome, e os bambus parecem inclinar-se na sua direção.',
    opcoes: [
      {
        texto: 'Resistir de pé até o amanhecer',
        efeito(s) {
          if (teste(s, ['mente', 'corpo'], 12)) {
            atributo(s, 'mente', 1.2);
            return 'A sede vem em ondas. Você conta cada respiração até o céu clarear, e quando o sol toca os bambus a voz some como fumaça. Fica a certeza, nova e desconfortável, de que ela pode voltar.';
          }
          ferir(s, 8);
          corromper(s, 3);
          return 'Você resiste até a madrugada, mas cai de joelhos antes do sol. Quando a névoa sobe, o peito arde e você acorda com a boca roxa e as mãos tremendo.';
        },
      },
      {
        texto: 'Seguir a voz até a clareira e beber de novo',
        efeito(s) {
          corromper(s, 8);
          atributo(s, 'fluxo', 1.5);
          afeicao(s, 'dok', 4);
          return 'A tigela está vazia, mas o fundo guarda um resto de brilho, e você o bebe com os dedos. O rio sobe por dentro, mais fácil dessa vez. Dok observa da borda da clareira e não se aproxima, e isso é a pior parte.';
        },
      },
      {
        texto: 'Descer ao Mosteiro da Lamparina Fria e pedir ajuda ao Abade',
        efeito(s) {
          passar(s, 3);
          s.corrupcao = Math.max(0, s.corrupcao - 6);
          reputacao(s, 'bambuzal', -3);
          reputacao(s, 'lamparina', 4);
          afeicao(s, 'abade', 2);
          return 'A subida dura três semanas e a sede aperta em cada curva. No Mosteiro, o Abade ouve em silêncio e manda você sentar diante da lamparina até o impulso passar. Quando a chama deixa de chamar, a corrupção também recua um pouco.';
        },
      },
    ],
  },
  {
    id: 'eco-bambuzal-a-conta-do-traidor',
    regiao: 'bambuzal',
    titulo: 'A conta do traidor',
    condicao: (s) => tem(s, 'traiu-o-culto') && passouTempo(s.semana),
    texto: () =>
      'Três irmãos de manto escuro esperam você numa trilha estreita do Bambuzal. Não trazem tochas, o que é pior. "Nós ouvimos de Ohak", diz o da frente. "Dok mandou uma palavra: o rio sempre cobra de quem fingiu beber."',
    opcoes: [
      {
        texto: 'Lutar contra o primeiro e abrir caminho',
        efeito(s) {
          iniciarCombate(s, 'rezador-lua', Math.max(2, s.reino), 'O irmão da frente puxa uma faca de osso. Os outros dois fecham a trilha atrás de você.');
          return 'Você desloca o peso para o pé de trás e deixa a mão sobre a arma. Eles não correm: sabem que a trilha é deles.';
        },
      },
      {
        texto: 'Mostrar o selo do capitão de Ohak e ameaçar trazer a Lâmina Serena',
        disponivel: (s) => (s.reputacao.ohak ?? 0) >= 8,
        exige: 'Reputação 8 em Ohak.',
        efeito(s) {
          reputacao(s, 'bambuzal', -3);
          atributo(s, 'presenca', 1);
          return 'O selo é pequeno, de bronze, mas os três reconhecem as duas espadas cruzadas. Eles recuam sem pressa, olhando você até a curva. A trégua é só um adiamento, e você sabe.';
        },
      },
      {
        texto: 'Pagar a conta com prata e uma promessa de não voltar ao Bambuzal',
        disponivel: (s) => s.prata >= 40,
        exige: '40 de prata.',
        efeito(s) {
          s.prata -= 40;
          reputacao(s, 'bambuzal', -5);
          marcar(s, 'prometeu-nao-voltar-ao-bambuzal');
          return 'O da frente pesa a bolsa na mão e assente. "Dok pediu mais do que prata, mas hoje basta." Eles somem entre os bambus, e a promessa pesa mais do que as quarenta moedas.';
        },
      },
    ],
  },
  {
    id: 'eco-yeonseong-a-velha-da-feira',
    regiao: 'yeonseong',
    titulo: 'A velha da feira',
    condicao: (s) => (tem(s, 'denunciou-a-velha') || tem(s, 'fingiu-nao-ver') || tem(s, 'provou-a-balanca')) && passouTempo(s.semana),
    texto: (s) =>
      tem(s, 'denunciou-a-velha')
        ? 'A velha das ervas voltou à feira coberta, com uma balança nova e uma cara velha. Quando você passa, ela estica o braço e segura a sua manga. "Você me custou uma multa e um inverno ruim", diz. "Mas me obrigou a pesar certo. Hoje eu vendo mais do que antes."'
        : 'A velha das ervas chama você pelo nome na feira coberta. Faz tempo que a balança dela não desce torta. "Eu guardo as boas para quem não discute", ela diz, e coloca um embrulho de folhas secas sobre o balcão.',
    opcoes: [
      {
        texto: 'Aceitar o embrulho e agradecer',
        efeito(s) {
          s.saude = Math.min(s.saudeMax, s.saude + 12);
          reputacao(s, 'yeonseong', 2);
          return 'As folhas têm um cheiro de raiz queimada e funcionam melhor que qualquer remédio de loja. A velha não cobra nada e ainda assobia enquanto guarda a balança.';
        },
      },
      {
        texto: 'Perguntar por que ela viciava a balança',
        efeito(s) {
          atributo(s, 'mente', 0.8);
          marcar(s, 'sabe-o-segredo-da-velha');
          return 'Ela demora para responder. "O filho me deve a taxa do fiscal, e o fiscal mede os pesos de cima." Você sai da feira entendendo que a balança era o menor dos problemas da Cidade Murada.';
        },
      },
      {
        texto: 'Pedir que ela ensine a reconhecer erva boa de erva ruim',
        disponivel: (s) => s.prata >= 10,
        exige: '10 de prata.',
        efeito(s) {
          s.prata -= 10;
          atributo(s, 'mente', 0.6);
          atributo(s, 'fluxo', 0.6);
          return 'Por dez moedas, ela passa a tarde cheirando, partindo e mastigando folha com você. Quando acaba, você sabe distinguir pelo menos quatro ervas que antes pareciam capim.';
        },
      },
    ],
  },
  {
    id: 'eco-yeonseong-o-arroz-do-inverno',
    regiao: 'yeonseong',
    titulo: 'O arroz do inverno',
    condicao: (s) => tem(s, 'saqueou-no-incendio') && passouTempo(s.semana),
    texto: () =>
      'Uma menina de cinco anos para na frente de você na rua, segurando a mão de uma mulher que mal consegue andar. "Foi essa pessoa", sussurra a menina, sem apontar. A mulher é a avó do armazém vizinho do fogo. Ela olha sua bolsa, não o seu rosto.',
    opcoes: [
      {
        texto: 'Devolver parte da prata roubada',
        disponivel: (s) => s.prata >= 35,
        exige: '35 de prata.',
        efeito(s) {
          marcar(s, 'devolveu-a-prata-da-avo');
          s.prata -= 35;
          reputacao(s, 'yeonseong', 6);
          atributo(s, 'presenca', 0.6);
          return 'Você coloca as moedas na mão da mulher sem dizer de onde vêm. Ela as conta duas vezes, olha você uma vez, e vai embora puxando a menina. Você não recebe agradecimento, e sente que está em paz com isso.';
        },
      },
      {
        texto: 'Fingir que não é com você e seguir andando',
        efeito(s) {
          reputacao(s, 'yeonseong', -4);
          return 'Você corrige o passo e segue em frente. Atrás, a menina diz, em voz alta e clara: "Vovó, ele fingiu que não ouviu." Na barraca de chá, alguém vira o rosto para você.';
        },
      },
      {
        texto: 'Pagar o arroz do inverno inteiro da família',
        disponivel: (s) => s.prata >= 60,
        exige: '60 de prata.',
        efeito(s) {
          s.prata -= 60;
          reputacao(s, 'yeonseong', 10);
          marcar(s, 'pagou-o-arroz-da-avo');
          return 'Você sobe com elas até o depósito do mercador e paga as sacas. A avó não chora: só segura seu antebraço com a mão fria por um instante longo. Você sabe que a dívida está paga, e que a lembrança fica.';
        },
      },
    ],
  },
  {
    id: 'eco-baixio-a-revanche-de-eun-ho',
    regiao: 'baixio',
    titulo: 'A revanche de Eun-ho',
    condicao: (s) => tem(s, 'perdeu-para-eun-ho') && !tem(s, 'venceu-eun-ho') && passouTempo(s.semana) && s.reino >= 1,
    texto: () =>
      'Eun-ho espera no dique, no mesmo ponto da corrida de anos atrás. Está maior, mais calmo, e dessa vez não sorri. "Você carregou minhas sacas por um mês e nunca reclamou", diz. "Eu lembro. Quero saber se aprendeu alguma coisa."',
    opcoes: [
      {
        texto: 'Aceitar o duelo com varas, sem armas de verdade',
        efeito(s) {
          if (teste(s, ['corpo', 'mente'], 14)) {
            afeicao(s, 'eun-ho', 4);
            marcar(s, 'venceu-eun-ho');
            atributo(s, 'corpo', 0.8);
            return 'Você lê o pé esquerdo dele antes de cada passo, do jeito que anotou naquele verão. A vara roça o ombro de Eun-ho e para. Ele baixa a dele, respira fundo e estende a mão. "Agora sim."';
          }
          ferir(s, 5);
          afeicao(s, 'eun-ho', 2);
          return 'Ele acerta duas vezes antes de você levantar a vara. No chão, você ouve Eun-ho dizer, quase gentil: "Ainda não. Mas está mais perto."';
        },
      },
      {
        texto: 'Dizer que não precisa provar nada a ele',
        efeito(s) {
          afeicao(s, 'eun-ho', -2);
          atributo(s, 'presenca', 0.6);
          return 'Eun-ho aperta a mandíbula. "Então me deixe ganhar sozinho", ele diz, e vai embora sem olhar para trás. Dá para ver que a resposta o irritou mais do que uma derrota.';
        },
      },
    ],
  },
  {
    id: 'eco-cais-o-que-pyo-vendeu',
    regiao: 'cais',
    titulo: 'O que Pyo vendeu',
    condicao: (s) => tem(s, 'pyo-sabe-do-tratado') && passouTempo(s.semana),
    texto: () =>
      'Pyo Dal-su chama você para a ponta do cais, longe das barcaças, e fala baixo. "Eu vi o que a remadora trouxe do fundo. Tem gente do Clã Mok perguntando, e tem gente do Culto perguntando melhor. Posso esquecer o que vi. Ou posso lembrar para quem pagar."',
    opcoes: [
      {
        texto: 'Pagar a Pyo para ele esquecer',
        disponivel: (s) => s.prata >= 50,
        exige: '50 de prata.',
        efeito(s) {
          s.prata -= 50;
          afeicao(s, 'pyo', 2);
          marcar(s, 'pyo-calou');
          return 'O velho barqueiro guarda a prata na manga e bate no peito duas vezes. "O que eu vi afundou de novo." Ele vai manter a palavra, enquanto ninguém pagar mais que você.';
        },
      },
      {
        texto: 'Trabalhar para ele uma temporada e quitar o silêncio em favores',
        efeito(s) {
          passar(s, 4);
          afeicao(s, 'pyo', 3);
          reputacao(s, 'cais', 5);
          atributo(s, 'corpo', 0.8);
          marcar(s, 'pyo-calou');
          return 'Quatro semanas puxando corda e descarregando barcaça. Ao fim, Pyo cospe na água e declara a dívida quitada. Os remadores passam a cumprimentar você pelo nome, o que vale mais que o silêncio.';
        },
      },
      {
        texto: 'Ameaçar Pyo de contar a todos que ele vende informação',
        efeito(s) {
          afeicao(s, 'pyo', -5);
          reputacao(s, 'cais', -4);
          return 'Pyo ri pelo nariz. "Todo mundo no Cais sabe que eu vendo informação. Essa é a graça." O cais inteiro fica sabendo, antes do anoitecer, que você tentou chantagear o velho e não conseguiu.';
        },
      },
    ],
  },
  {
    id: 'eco-lamparina-cinzas-do-tratado',
    regiao: 'lamparina',
    titulo: 'As cinzas do Tratado',
    condicao: (s) => tem(s, 'queimou-tratado') && passouTempo(s.semana),
    texto: () =>
      'O Abade Sem Sombra para à porta da sua cela, com a lamparina na mão e nenhum som nos passos. "Alguém queimou duas metades de papel velho", diz, olhando a chama. "Eu senti o cheiro a três dias de caminhada. Quero saber quem foi, e se foi por medo ou por escolha."',
    opcoes: [
      {
        texto: 'Admitir que foi você, e que foi por medo',
        efeito(s) {
          marcar(s, 'admitiu-as-cinzas');
          afeicao(s, 'abade', 3);
          atributo(s, 'mente', 1);
          return 'O Abade assente devagar. "Medo é honesto. O que me assusta é quem queima por certeza." Ele senta no chão de frente para você e passa a noite ensinando uma respiração que acalma o que o medo remexeu.';
        },
      },
      {
        texto: 'Dizer que foi escolha, que algumas histórias não devem ser lidas',
        efeito(s) {
          afeicao(s, 'abade', -2);
          atributo(s, 'presenca', 1);
          return 'A lamparina não treme. "Então você escolheu pelos que ainda não nasceram", diz o Abade, sem raiva. "Espero que eles concordem." Ele deixa a cela, e você fica com a escolha na garganta a noite toda.';
        },
      },
      {
        texto: 'Negar tudo e perguntar o que ele sabia sobre o Duelo do Rio',
        efeito(s) {
          marcar(s, 'negou-as-cinzas');
          if (teste(s, ['mente', 'presenca'], 13)) {
            afeicao(s, 'abade', 1);
            atributo(s, 'mente', 1.2);
            return 'O Abade deixa a negativa passar e responde, por cortesia, uma única frase: "Os dois estavam de costas um para o outro quando a terra partiu." Isso muda o que você achava saber sobre o golpe final.';
          }
          afeicao(s, 'abade', -3);
          return 'O Abade olha você até o silêncio pesar. "Eu não perguntei o que você sabe. Perguntei o que você fez." Ele sai sem mais uma palavra, e a lamparina leva a luz junto.';
        },
      },
    ],
  },
  {
    id: 'eco-lamparina-a-chama-pede-passagem',
    regiao: 'lamparina',
    titulo: 'A chama pede passagem',
    condicao: (s) => tem(s, 'guardiao-da-chama') && passouTempo(s.semana),
    texto: () =>
      'Numa madrugada de vento, a lamparina do salão alto se inclina na direção da porta e fica assim, quase deitada, sem apagar. Os monges mais velhos acordam um por um e se juntam no corredor. O Abade olha para você: "Ela sempre te obedeceu. Hoje ela quer que você obedeça a ela."',
    opcoes: [
      {
        texto: 'Seguir a chama pelo corredor até onde ela apontar',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'fluxo', 1);
          s.corrupcao = Math.max(0, s.corrupcao - 4);
          return 'A chama aponta a porta do porão, onde o barril de óleo sua uma gota roxa por baixo da tampa. Você a fecha direito, e a lamparina volta a se endireitar como quem suspira. Os monges não dizem nada, mas deixam o corredor um a um com a cabeça um pouco mais baixa.';
        },
      },
      {
        texto: 'Soprar sobre a chama para acalmá-la, como no ano da guarda',
        efeito(s) {
          if (teste(s, ['fluxo', 'mente'], 12)) {
            atributo(s, 'mente', 1);
            afeicao(s, 'abade', 2);
            return 'O sopro sai preciso. A chama se endireita devagar e o Abade fecha os olhos por um instante, aliviado. "Alguns de nós não sabem mais fazer isso", ele diz.';
          }
          ferir(s, 4);
          return 'A chama estala e cospe uma faísca roxa no seu pulso. Ela volta ao lugar, mas o recado ficou: você já não a conhece como conhecia.';
        },
      },
      {
        texto: 'Deixar o Abade decidir e ficar na porta',
        efeito(s) {
          atributo(s, 'presenca', 0.6);
          afeicao(s, 'abade', 1);
          return 'O Abade ajoelha diante da lamparina e fala com ela num tom que você nunca ouviu. A conversa dura a noite inteira. Pela manhã, ninguém conta o que foi dito, e você percebe que aquela conversa nunca foi sua.';
        },
      },
    ],
  },
  {
    id: 'eco-lamparina-o-frasco-que-faltou',
    regiao: 'lamparina',
    titulo: 'O frasco que faltou',
    condicao: (s) => tem(s, 'roubou-o-oleo') && passouTempo(s.semana),
    texto: () =>
      'Irmão Seo-dam espera você no pátio, com as mãos limpas e o rosto seco. "Faltou um frasco de óleo no inventário", diz, sem acusar. "O barril anda mais leve do que a conta. Eu sei quem é, e o Abade ainda não perguntou."',
    opcoes: [
      {
        texto: 'Devolver o frasco e pedir desculpas',
        efeito(s) {
          marcar(s, 'devolveu-o-frasco');
          afeicao(s, 'abade', 2);
          reputacao(s, 'lamparina', 2);
          atributo(s, 'mente', 0.6);
          return 'Seo-dam pega o frasco, confere o nível e assente. "Eu falo ao Abade que o frasco estava no lugar errado." Não é bem uma mentira, e os dois sabem. Proteção assim só funciona para quem aceita ser protegido, e você aceitou.';
        },
      },
      {
        texto: 'Negar tudo e mudar de assunto',
        efeito(s) {
          marcar(s, 'negou-o-frasco');
          afeicao(s, 'abade', -3);
          reputacao(s, 'lamparina', -4);
          return 'Seo-dam não insiste. Faz uma reverência curta e vai embora. No jantar, ninguém senta ao seu lado, e o Abade prova o caldo sem levantar os olhos do prato.';
        },
      },
      {
        texto: 'Pagar o valor do óleo com trabalho no porão',
        efeito(s) {
          marcar(s, 'pagou-o-oleo-no-porao');
          passar(s, 3);
          atributo(s, 'corpo', 0.8);
          s.corrupcao = Math.max(0, s.corrupcao - 3);
          reputacao(s, 'lamparina', 3);
          return 'Três semanas carregando barris e limpando o chão do porão. Ninguém nunca fala do frasco, mas o óleo roxo deixa de aparecer nos seus sonhos, e Seo-dam passa a lhe oferecer o primeiro prato.';
        },
      },
    ],
  },
  {
    id: 'eco-margens-o-eco-responde',
    regiao: 'margens',
    titulo: 'O eco responde',
    condicao: (s) => tem(s, 'falou-com-o-eco') && passouTempo(s.semana),
    texto: (s) =>
      `Na beira do abismo, antes mesmo de você gritar, o eco diz "${s.nome}" em voz baixa, quase com carinho. Depois, uma frase que não é sua: "O terceiro golpe ainda não foi dado." Um caçador, a vinte passos, não escutou nada, mas treme com o ar.`,
    opcoes: [
      {
        texto: 'Perguntar ao eco quem o ensinou a falar',
        efeito(s) {
          const c = corromper(s, 3);
          atributo(s, 'mente', 1.2);
          marcar(s, 'ouviu-o-terceiro-golpe');
          return `A resposta chega fragmentada: "Dois... de costas... segurando." O resto vira vento. Você sai com mais perguntas do que veio e a corrupção sobe ${c} ponto${c === 1 ? '' : 's'}, mas nunca esteve tão perto do que o Abade guarda.`;
        },
      },
      {
        texto: 'Anotar a frase e ir embora sem responder',
        efeito(s) {
          atributo(s, 'mente', 0.8);
          marcar(s, 'ouviu-o-terceiro-golpe');
          return 'Você escreve a frase na palma da mão com carvão, de trás para frente, só por precaução. O caçador a vinte passos pergunta o que foi aquilo e você diz que foi o vento. Nenhum dos dois acredita.';
        },
      },
      {
        texto: 'Recuar e jurar nunca mais gritar perto do abismo',
        efeito(s) {
          s.qi += 8;
          reputacao(s, 'margens', 2);
          return 'O eco não insiste. Você recua com a respiração presa, e o caçador, que viu a sua cara, dá um tapinha no seu ombro e oferece o cantil. Do abismo, ninguém volta com tudo o que perguntou.';
        },
      },
    ],
  },
  {
    id: 'eco-margens-a-filha-do-febril',
    regiao: 'margens',
    titulo: 'A filha do homem da colher',
    condicao: (s) => tem(s, 'deixou-o-febril') && passouTempo(s.semana),
    texto: () =>
      'Uma moça magra sobe a trilha com uma colher de madeira entalhada na mão. "Meu pai cantava uma canção de ninar quando saiu de casa", diz. "Disseram que um viajante o viu nas Margens, andando em linha reta. Foi você a última pessoa a vê-lo?"',
    opcoes: [
      {
        texto: 'Contar a verdade: você o deixou seguir e ouviu o fim',
        efeito(s) {
          atributo(s, 'presenca', 0.8);
          reputacao(s, 'margens', 2);
          marcar(s, 'contou-a-filha-do-febril');
          return 'Ela escuta com a colher apertada na mão. Quando você termina, ela diz apenas: "Pelo menos ele andou sem medo." Pede que você a leve até a pedra de onde o pai caiu, e vocês passam o resto da tarde lá, em silêncio.';
        },
      },
      {
        texto: 'Dizer que ele foi levado à Lamparina Fria e está bem',
        efeito(s) {
          marcar(s, 'mentiu-a-filha-do-febril');
          reputacao(s, 'margens', -3);
          atributo(s, 'mente', 0.4);
          return 'Ela sorri pela primeira vez, e você sente o sorriso como uma faca. Uma semana depois, ouve dizer que ela subiu a trilha até o mosteiro, e que no portão ninguém sabia de nenhum febril.';
        },
      },
      {
        texto: 'Oferecer-se para acompanhá-la na procura, sem prometer nada',
        efeito(s) {
          passar(s, 2);
          atributo(s, 'corpo', 0.6);
          reputacao(s, 'margens', 4);
          return 'Vocês cruzam duas pontes de corda e três cristas antes de ela aceitar que a busca acabou. Você carrega a colher o resto do caminho, a pedido dela. "Alguém precisa guardar", diz.';
        },
      },
    ],
  },
  {
    id: 'eco-estepe-o-silencio-depois-da-carga',
    regiao: 'estepe',
    titulo: 'O silêncio depois da carga',
    condicao: (s) => (tem(s, 'ficou-na-retaguarda') || tem(s, 'na-primeira-linha')) && passouTempo(s.semana),
    texto: (s) =>
      tem(s, 'na-primeira-linha')
        ? 'Uma viúva de cavaleiro para o cavalo na frente do seu. Ela não traz lança nem queixa. "Meu homem foi ao seu lado na colina", diz. "Disseram que você viu como ele caiu. Eu quero saber."'
        : 'Uma viúva de cavaleiro para o cavalo na frente do seu. Ela não traz lança nem queixa. "Você ficou com os velhos e as crianças na carga", diz. "Eu estava lá. Quero saber o que você diria a meu filho, se ele perguntasse."',
    opcoes: [
      {
        texto: 'Contar a verdade, sem enfeitar',
        efeito(s) {
          marcar(s, 'contou-a-viuva-sem-enfeite');
          atributo(s, 'presenca', 0.8);
          reputacao(s, 'estepe', 3);
          return 'Você descreve a poeira, o galope e o momento. Ela escuta de olhos fechados e, no fim, agradece por não ouvir mentira. Antes de partir, amarra uma fita de crina no seu braço, como os cavaleiros fazem entre si.';
        },
      },
      {
        texto: 'Inventar um fim digno e bonito',
        efeito(s) {
          marcar(s, 'enfeitou-a-morte-para-a-viuva');
          afeicao(s, 'khan', 1);
          reputacao(s, 'estepe', 1);
          atributo(s, 'mente', -0.3);
          return 'A viúva chora de alívio, e você guarda para si o que de fato houve. Algo no seu estômago se contrai, e você descobre que a mentira bondosa também cobra juros.';
        },
      },
      {
        texto: 'Pagar a sela e a ração do primeiro ano do filho dela',
        disponivel: (s) => s.prata >= 25,
        exige: '25 de prata.',
        efeito(s) {
          s.prata -= 25;
          reputacao(s, 'estepe', 6);
          afeicao(s, 'khan', 2);
          return 'Você paga a sela e a ração do primeiro ano. A viúva aceita sem fazer discurso. "Ele vai ter um cavalo bom e um nome para carregar", ela diz, e o khan, ao saber, bate a lança no chão três vezes quando você passa.';
        },
      },
    ],
  },
  {
    id: 'eco-estepe-o-pedido-de-paz-volta',
    regiao: 'estepe',
    titulo: 'O vento que não era surdo',
    condicao: (s) => tem(s, 'pediu-a-paz') && passouTempo(s.semana),
    texto: () =>
      'Um mensageiro de Yeonseong chega à tenda do khan com uma fita branca no braço, e o khan, para surpresa de todos, o recebe sentado. Quando o homem fala em paz, Tae Ma-seok vira devagar o rosto para você. "Foi você quem pediu primeiro", diz. "Venha ouvir as condições."',
    opcoes: [
      {
        texto: 'Entrar na tenda e ajudar a redigir os termos',
        efeito(s) {
          passar(s, 2);
          atributo(s, 'presenca', 1.2);
          reputacao(s, 'estepe', 4);
          reputacao(s, 'yeonseong', 6);
          marcar(s, 'redigiu-a-paz');
          return 'Duas semanas de tinta, chá e discussão. O khan cede em quase tudo menos na terra do sul, e a paz sai manca, mas sai. Ninguém comemora, e ao fim os dois lados guardam as lanças.';
        },
      },
      {
        texto: 'Avisar o khan de que o mensageiro pode estar mentindo',
        efeito(s) {
          afeicao(s, 'khan', 2);
          atributo(s, 'mente', 0.8);
          reputacao(s, 'yeonseong', -2);
          return 'Tae Ma-seok sorri com um canto da boca. "Eu já tinha pensado nisso", diz, e manda o mensageiro esperar três dias sob guarda. A desconfiança dele fica na tenda, e você sai com a impressão de ter feito o que ele já esperava.';
        },
      },
      {
        texto: 'Recusar o papel e deixar o khan decidir sozinho',
        efeito(s) {
          afeicao(s, 'khan', -1);
          atributo(s, 'mente', 0.4);
          return 'O khan assente devagar. "Cada um carrega o peso que escolhe", diz, e o mensageiro é levado à tenda. Do lado de fora, o vento sopra do norte e você fica contando as lanças da fila até alguém voltar com a notícia.';
        },
      },
    ],
  },
];
