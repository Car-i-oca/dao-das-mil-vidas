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

export const EVENTOS_ECOS: Evento[] = [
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
          return 'Vocês caminham uma semana sem trocar uma palavra. No portão, os monges levam o doente para dentro, e ela finalmente chora, de costas para você. Você aprende que há perguntas que só se respondem estando presente.';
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
          return 'A tigela está vazia, mas o fundo guarda um resto de brilho, e você o bebe com os dedos. O rio sobe por dentro, mais fácil dessa vez. Dok observa da borda da clareira, sem dizer uma palavra, e isso é a pior parte.';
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
          iniciarCombate(s, 'rezador-lua', Math.max(2, s.reino), 'O irmão da frente puxa uma faca de osso. Os outros dois fecham a trilha atrás de você sem pressa.');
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
      'Uma menina de cinco anos para na frente de você na rua, segurando a mão de uma mulher que mal consegue andar. "É ele", sussurra a menina, sem apontar. A mulher é a avó do armazém vizinho do fogo. Ela olha sua bolsa, não o seu rosto.',
    opcoes: [
      {
        texto: 'Devolver parte da prata roubada',
        disponivel: (s) => s.prata >= 35,
        exige: '35 de prata.',
        efeito(s) {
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
          return 'Você corrige o passo e segue em frente. Atrás, a menina diz, em voz alta e clara: "Mamãe, ele fingiu que não ouviu." Na barraca de chá, alguém vira o rosto para você.';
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
          return 'Pyo ri sem alegria. "Todo mundo no Cais sabe que eu vendo informação. Essa é a graça." O cais inteiro fica sabendo, antes do anoitecer, que você tentou chantagear o velho e não conseguiu.';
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
];
