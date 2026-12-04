import type { Estado } from '../core/estado';
import { afeicao, atributo, corromper, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { passar } from '../core/tempo';
import type { RegiaoId } from './regioes';

export interface Opcao {
  texto: string;
  /** Exigência mostrada ao jogador quando a opção está travada. */
  exige?: string;
  disponivel?: (s: Estado) => boolean;
  efeito: (s: Estado) => string;
}

export interface Evento {
  id: string;
  regiao: RegiaoId;
  titulo: string;
  texto: (s: Estado) => string;
  condicao?: (s: Estado) => boolean;
  opcoes: Opcao[];
}

const idade = (s: Estado) => 15 + Math.floor(s.semana / 48);

export const EVENTOS: Evento[] = [
  {
    id: 'cheia-do-baixio',
    regiao: 'baixio',
    titulo: 'A água subiu de noite',
    texto: () =>
      'A Fenda transbordou rio acima. A água chega roxa, morna, cheirando a ferro, e com ela descem coisas de escamas que não deviam existir. Da palafita da família Ok vem um grito. Da casa da velha boticária Gong, um silêncio pior ainda.',
    opcoes: [
      {
        texto: 'Nadar até a palafita dos Ok',
        efeito(s) {
          if (teste(s, ['corpo'], 7)) {
            reputacao(s, 'baixio', 6);
            marcar(s, 'salvou-ok');
            return 'Você arranca as duas crianças dos Ok de cima do telhado. De manhã, o Baixio inteiro sabe seu nome.';
          }
          ferir(s, 8);
          passar(s, 1);
          reputacao(s, 'baixio', 3);
          marcar(s, 'salvou-ok');
          return 'Uma coisa de escamas morde seu ombro no meio do caminho, mas você chega. Salva as crianças e passa uma semana com febre.';
        },
      },
      {
        texto: 'Correr até a casa da velha Gong',
        efeito(s) {
          afeicao(s, 'gong', 6);
          marcar(s, 'salvou-gong');
          return 'A porta está aberta. Gong está de pé na água, com uma espada fina na mão e três bestas mortas boiando em volta. "Não viu nada", ela diz. Você viu tudo.';
        },
      },
      {
        texto: 'Pegar suas coisas e subir para o dique',
        efeito(s) {
          s.prata += 6;
          reputacao(s, 'baixio', -4);
          marcar(s, 'fugiu-da-cheia');
          if (s.npcs['eun-ho'] !== undefined) afeicao(s, 'eun-ho', -4);
          return 'Você salva a si mesmo, e ainda acha um saquinho de prata boiando. Do dique, vê Cha Eun-ho voltar para a água sozinho. Ele não esquece quem ficou no seco.';
        },
      },
    ],
  },
  {
    id: 'corrida-no-dique',
    regiao: 'baixio',
    titulo: 'Cha Eun-ho no dique',
    condicao: (s) => idade(s) >= 16,
    texto: (s) =>
      (s.npcs['eun-ho'] ?? 0) >= 3
        ? 'Eun-ho está sentado no dique, mais magro e mais rápido do que você se lembrava. "Até o moinho e de volta. Quem perder carrega as sacas do outro por um mês."'
        : 'Um rapaz de olhos duros barra seu caminho no dique: Cha Eun-ho, o órfão que todo mundo diz que vai ser alguém. "Dizem que você treina. Prove."',
    opcoes: [
      {
        texto: 'Aceitar a corrida',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 12)) {
            afeicao(s, 'eun-ho', 3);
            marcar(s, 'venceu-eun-ho');
            reputacao(s, 'baixio', 2);
            return 'Você chega ao moinho meio passo à frente. Eun-ho cospe na água, ri e promete revanche. Agora ele treina pensando em você.';
          }
          ferir(s, 3);
          afeicao(s, 'eun-ho', 1);
          marcar(s, 'perdeu-para-eun-ho');
          return 'Ele volta do moinho antes de você chegar lá. Você carrega as sacas dele por um mês e aprende como ele respira quando corre.';
        },
      },
      {
        texto: 'Recusar e seguir caminho',
        efeito(s) {
          afeicao(s, 'eun-ho', -2);
          atributo(s, 'mente', 0.5);
          return 'Você passa reto. Eun-ho grita algo sobre covardia. No caminho, você percebe que ele pisa sempre com o pé esquerdo primeiro, e guarda isso.';
        },
      },
    ],
  },
  {
    id: 'assoalho-da-gong',
    regiao: 'baixio',
    titulo: 'O que a velha Gong esconde',
    condicao: (s) => tem(s, 'salvou-gong') || s.origem === 'boticario',
    texto: () =>
      'Gong tranca a porta, levanta uma tábua do assoalho e tira uma espada embrulhada em seda cinza. "Fui da Lâmina Serena. Me expulsaram por perguntar o que tem no fundo da Fenda. Posso ensinar você a respirar como eles. Ou você pode ir contar para eles onde eu estou. Pagam bem."',
    opcoes: [
      {
        texto: 'Aprender a respiração com ela',
        efeito(s) {
          atributo(s, 'fluxo', 1.5);
          passar(s, 12);
          afeicao(s, 'gong', 4);
          marcar(s, 'aluno-gong');
          marcar(s, 'carta-gong');
          return 'Três meses de madrugadas. No fim, ela escreve uma carta com um selo velho: "Mostre isto no portão de Ohak. Não diga meu nome em voz alta." (Fluxo +1,5; carta de recomendação.)';
        },
      },
      {
        texto: 'Denunciar Gong à Lâmina Serena',
        efeito(s) {
          s.prata += 30;
          afeicao(s, 'gong', -15);
          reputacao(s, 'ohak', 8);
          marcar(s, 'denunciou-gong');
          return 'Dois discípulos de túnica cinza levam Gong em silêncio. Você recebe 30 de prata e um aceno respeitoso nos Montes de Ohak. Ela não olha para trás.';
        },
      },
    ],
  },
  {
    id: 'caixa-do-pyo',
    regiao: 'cais',
    titulo: 'Uma caixa sem perguntas',
    texto: () =>
      'O velho Pyo Dal-su, que manda nos remadores sem nunca levantar a voz, aponta uma caixa lacrada. "Leve até o armazém sete. Não abra. Quinze de prata."',
    opcoes: [
      {
        texto: 'Levar sem abrir',
        efeito(s) {
          s.prata += 15;
          afeicao(s, 'pyo', 4);
          marcar(s, 'serviu-pyo');
          return 'Você entrega a caixa e recebe a prata. Pyo passa a acenar quando você chega ao Cais. Dizem que ele sabe onde está metade de um manual antigo.';
        },
      },
      {
        texto: 'Abrir a caixa e beber de um frasco',
        efeito(s) {
          atributo(s, 'fluxo', 2);
          const c = corromper(s, 14);
          afeicao(s, 'pyo', -6);
          marcar(s, 'bebeu-qi-selvagem');
          return `Frascos de Qi selvagem, engarrafado pelo Clã Mok. Você bebe um. O mundo fica nítido demais e o umbigo arde. (Fluxo +2, corrupção +${c}.) Pyo descobre no mesmo dia.`;
        },
      },
      {
        texto: 'Recusar o serviço',
        efeito(s) {
          atributo(s, 'presenca', 0.5);
          return 'Pyo dá de ombros e chama outro garoto. Você ganha a fama de quem não se mete em sujeira, que no Cais vale pouco e em outros lugares vale muito.';
        },
      },
    ],
  },
  {
    id: 'harin-no-mercado',
    regiao: 'yeonseong',
    titulo: 'A herdeira e os dois homens de preto',
    texto: (s) =>
      `${s.origem === 'mercador' ? 'Você reconhece Mok Ha-rin, a herdeira do clã a quem sua família deve dinheiro.' : 'Uma moça de seda verde atravessa o mercado depressa: Mok Ha-rin, herdeira do Clã Mok.'} Dois homens de preto a seguem, e ela sabe disso.`,
    opcoes: [
      {
        texto: 'Derrubar uma pilha de cestos no caminho deles',
        efeito(s) {
          afeicao(s, 'harin', 6);
          marcar(s, 'ajudou-harin');
          if (s.origem === 'mercador') marcar(s, 'divida-perdoada');
          return s.origem === 'mercador'
            ? 'Ha-rin some na multidão. Uma semana depois, chega um bilhete: a dívida da sua família foi "esquecida". Assinado só com um M.'
            : 'Ha-rin some na multidão. À noite, um menino entrega um grampo de jade com o selo dos Mok. "Ela diz que deve uma."';
        },
      },
      {
        texto: 'Seguir os homens de preto',
        efeito(s) {
          if (teste(s, ['mente', 'presenca'], 10)) {
            atributo(s, 'mente', 1);
            marcar(s, 'segredo-mok');
            return 'Eles entram numa casa de chá e falam de "frascos" e de "a Fenda alargar só um pouco". Você sai antes de ser visto, sabendo algo que vale muito. (Mente +1.)';
          }
          ferir(s, 6);
          return 'Um deles percebe e espera você no beco. Você volta para casa mancando e sem saber de nada.';
        },
      },
      {
        texto: 'Não é problema seu',
        efeito(s) {
          s.prata += 2;
          return 'Você compra um bolinho de feijão e segue. Na barraca ao lado, alguém deixou cair duas moedas.';
        },
      },
    ],
  },
  {
    id: 'torneio-cem-laminas',
    regiao: 'yeonseong',
    titulo: 'O Torneio das Cem Lâminas',
    condicao: (s) => idade(s) >= 17,
    texto: () =>
      'Cartazes vermelhos em todas as muralhas: as seitas vão recrutar no Torneio das Cem Lâminas. Inscrição: 10 de prata. Dizem que até o Clã Mok aposta em alguém.',
    opcoes: [
      {
        texto: 'Inscrever-se (10 de prata)',
        exige: '10 de prata',
        disponivel: (s) => s.prata >= 10,
        efeito(s) {
          s.prata -= 10;
          if (teste(s, ['corpo', 'fluxo', 'mente'], 26)) {
            s.prata += 50;
            for (const r of ['yeonseong', 'ohak', 'estepe', 'lamparina'] as const) reputacao(s, r, 5);
            marcar(s, 'semifinal-cem-laminas');
            return 'Você vence quatro lutas seguidas e cai só na semifinal. Recebe 50 de prata, e emissários de três seitas passam a saber seu nome.';
          }
          ferir(s, 10);
          reputacao(s, 'yeonseong', 1);
          return 'Você cai na segunda luta, com o nariz quebrado. Ainda assim, alguém na arquibancada anota seu nome.';
        },
      },
      {
        texto: 'Assistir da arquibancada',
        efeito(s) {
          atributo(s, 'mente', 0.8);
          return 'Você passa três dias olhando os melhores lutarem e decorando cada finta. (Mente +0,8.)';
        },
      },
    ],
  },
  {
    id: 'escadaria-de-ohak',
    regiao: 'ohak',
    titulo: 'Os mil degraus',
    texto: () =>
      'A escadaria até o portão da Lâmina Serena tem mil degraus. Os discípulos dizem que quem sobe sem parar uma vez ganha o respeito do porteiro.',
    opcoes: [
      {
        texto: 'Subir sem parar',
        efeito(s) {
          if (teste(s, ['corpo'], 8)) {
            reputacao(s, 'ohak', 5);
            return 'As pernas tremem no degrau novecentos, mas você chega. O porteiro, um velho de barba rala, oferece água. (Reputação em Ohak +5.)';
          }
          ferir(s, 5);
          return 'Você desmaia no degrau seiscentos e acorda com um discípulo jogando água no seu rosto. Ele ri, mas sem maldade.';
        },
      },
      {
        texto: 'Subir devagar, olhando as inscrições nas pedras',
        efeito(s) {
          atributo(s, 'mente', 0.7);
          return 'Cada degrau tem uma frase gravada. Uma delas diz: "A muralha não é de pedra, é de gente." Você leva a frase para casa. (Mente +0,7.)';
        },
      },
    ],
  },
  {
    id: 'tigela-da-lua',
    regiao: 'bambuzal',
    titulo: 'A tigela da Lua Afogada',
    texto: () =>
      'Numa clareira de névoa roxa, rezadores do Culto oferecem uma tigela de prata cheia de água que brilha sozinha. "É o rio que caiu. Beba, e ele se lembrará de você."',
    opcoes: [
      {
        texto: 'Beber',
        efeito(s) {
          atributo(s, 'fluxo', 2.5);
          const c = corromper(s, 18);
          marcar(s, 'bebeu-lua');
          return `A água desce como fogo frio. Por um instante você ouve o Rio Gyeol correndo debaixo da terra. (Fluxo +2,5, corrupção +${c}.)`;
        },
      },
      {
        texto: 'Recusar com respeito',
        efeito(s) {
          reputacao(s, 'bambuzal', 2);
          return 'Os rezadores inclinam a cabeça. "O rio espera. Ele sempre espera."';
        },
      },
      {
        texto: 'Derrubar a tigela',
        efeito(s) {
          reputacao(s, 'bambuzal', -6);
          reputacao(s, 'ohak', 3);
          marcar(s, 'inimigo-da-lua');
          ferir(s, 4);
          return 'A água chia na terra. Os rezadores não gritam: só olham. Você sai do bambuzal com um corte no braço e a certeza de que agora tem inimigos.';
        },
      },
    ],
  },
  {
    id: 'potro-da-estepe',
    regiao: 'estepe',
    titulo: 'Um potro sem dono',
    condicao: (s) => !tem(s, 'cavalo'),
    texto: () => 'Um potro baio sem marca de clã pasta sozinho perto das pedras de ímã. Ninguém doma um cavalo da estepe sem cair umas vinte vezes.',
    opcoes: [
      {
        texto: 'Tentar domar',
        efeito(s) {
          if (teste(s, ['corpo', 'presenca'], 11)) {
            marcar(s, 'cavalo');
            reputacao(s, 'estepe', 4);
            return 'Na vigésima queda, ele para de lutar. Agora você tem um cavalo: viagens a partir daqui levam um quarto a menos de tempo.';
          }
          ferir(s, 7);
          return 'O potro quebra duas costelas suas e foge para o norte. Os cavaleiros que assistiam aplaudem mesmo assim.';
        },
      },
      {
        texto: 'Deixar o potro em paz',
        efeito(s) {
          atributo(s, 'fluxo', 0.4);
          return 'Você senta nas pedras e fica olhando o potro até o sol cair. É estranho como o Qi fica quieto aqui.';
        },
      },
    ],
  },
  {
    id: 'pedra-escrita',
    regiao: 'margens',
    titulo: 'A pedra escrita',
    texto: () =>
      'Na borda da Fenda, presa entre duas raízes, uma placa de pedra com metade de uma frase em escrita antiga: "...o golpe que não volta precisa de alguém para recebê-lo..."',
    opcoes: [
      {
        texto: 'Copiar a inscrição e levar a placa',
        efeito(s) {
          marcar(s, 'fragmento-tratado');
          atributo(s, 'mente', 0.5);
          return 'A placa pesa como um saco de arroz. Você não sabe ainda, mas é um pedaço do Tratado Partido.';
        },
      },
      {
        texto: 'Meditar diante dela',
        efeito(s) {
          atributo(s, 'fluxo', 1);
          const c = corromper(s, 5);
          return `O Qi que sobe da Fenda passa pela pedra e por você. Por um segundo, vê dois vultos lutando no fundo do abismo. (Fluxo +1, corrupção +${c}.)`;
        },
      },
    ],
  },
];

export const eventoPorId = (id: string) => EVENTOS.find((e) => e.id === id);
