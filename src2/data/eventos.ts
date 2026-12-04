import type { Estado } from '../core/estado';
import { afeicao, atributo, corromper, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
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
  {
    id: 'febril-no-portao',
    regiao: 'lamparina',
    titulo: 'O febril no portão',
    texto: () =>
      'No portão do mosteiro, um caçador das Margens treme deitado na neve. As veias dele brilham roxas debaixo da pele: febre de Qi. Os monges estão em meditação e não abrem antes do amanhecer.',
    opcoes: [
      {
        texto: 'Carregar o caçador para dentro do pátio',
        efeito(s) {
          afeicao(s, 'abade', 5);
          reputacao(s, 'lamparina', 6);
          marcar(s, 'salvou-febril');
          return 'Você arromba o portão lateral e deita o caçador perto do braseiro. De manhã, o Abade Sem Sombra olha a fechadura quebrada, olha você e diz só: "Entre também."';
        },
      },
      {
        texto: 'Ficar ao lado dele e respirar junto',
        efeito(s) {
          atributo(s, 'fluxo', 1);
          s.corrupcao = Math.max(0, s.corrupcao - 4);
          return 'A noite inteira, você respira no ritmo dele, devagar, até a febre baixar. No fim, o seu próprio Qi está mais calmo do que nunca. (Fluxo +1, corrupção −4.)';
        },
      },
      {
        texto: 'Revirar a bolsa do caçador',
        efeito(s) {
          s.prata += 12;
          reputacao(s, 'lamparina', -5);
          marcar(s, 'roubou-febril');
          return 'Doze de prata e um mapa rasgado das Margens. Um monge viu tudo da janela e não disse nada. Os monges nunca dizem nada; eles lembram.';
        },
      },
    ],
  },
  {
    id: 'segredo-do-abade',
    regiao: 'lamparina',
    titulo: 'O Abade Sem Sombra',
    condicao: (s) => s.reino >= 2 && (s.npcs['abade'] ?? 0) >= 0,
    texto: () =>
      'O Abade chama você para o terraço mais alto. Ao sol, você percebe: ele não faz sombra. "Você chegou longe o bastante para perguntar. Pergunte uma coisa só."',
    opcoes: [
      {
        texto: 'Perguntar por que ele não faz sombra',
        efeito(s) {
          marcar(s, 'segredo-abade');
          atributo(s, 'mente', 1);
          return '"Porque bebi da Fenda há trezentos anos, quando era discípulo da Rainha das Sete Agulhas. Desde então, a luz passa por mim." Ele sorri. "Não conte isso a Yeom Sa-hyeon." (Mente +1.)';
        },
      },
      {
        texto: 'Perguntar o que existe no fundo da Fenda',
        efeito(s) {
          marcar(s, 'sabe-do-leito');
          atributo(s, 'fluxo', 1);
          return '"Um rio que ainda corre e dois velhos que ainda lutam. O duelo nunca acabou: só ficou parado no tempo." Ele toca seu peito, e o Qi responde. (Fluxo +1.)';
        },
      },
      {
        texto: 'Pedir que ele purifique seus meridianos',
        efeito(s) {
          s.corrupcao = Math.max(0, s.corrupcao - 15);
          const podre = s.meridianos.indexOf(2);
          if (podre >= 0) s.meridianos[podre] = 1;
          passar(s, 4);
          return `O Abade não cobra nada e diz menos ainda. Um mês de silêncio depois, a corrupção baixa${podre >= 0 ? ' e um meridiano podre volta a ficar limpo' : ''}.`;
        },
      },
    ],
  },
  {
    id: 'duelo-eun-ho',
    regiao: 'yeonseong',
    titulo: 'Cha Eun-ho volta',
    condicao: (s) => idade(s) >= 18 && !tem(s, 'duelou-eun-ho'),
    texto: (s) =>
      tem(s, 'venceu-eun-ho')
        ? 'Eun-ho está mais alto, mais calado e com uma espada de verdade na cintura. "Você ganhou uma corrida. Eu ganhei três anos de treino. Vamos ver o que vale mais."'
        : tem(s, 'fugiu-da-cheia')
          ? 'Eun-ho barra a rua. "Na noite da Cheia, você subiu no dique. Eu voltei para a água. Hoje você não tem para onde subir."'
          : 'Eun-ho aparece na praça do mercado, com a túnica de uma seita e o olhar de sempre. "Precisava saber se você ainda presta. Saque a arma."',
    opcoes: [
      {
        texto: 'Lutar com ele',
        efeito(s) {
          marcar(s, 'duelou-eun-ho');
          const reinoRival = Math.max(1, Math.min(4, Math.floor((idade(s) - 15) / 5)));
          iniciarCombate(s, 'eun-ho', reinoRival);
          return 'Vocês se afastam três passos. A praça inteira fica em silêncio.';
        },
      },
      {
        texto: 'Dizer que não vai lutar',
        efeito(s) {
          marcar(s, 'duelou-eun-ho');
          afeicao(s, 'eun-ho', -5);
          return 'Eun-ho cospe aos seus pés e vai embora. Pelo resto da vida, ele vai contar que você recusou.';
        },
      },
    ],
  },
  {
    id: 'vigilia-da-muralha',
    regiao: 'ohak',
    titulo: 'A vigília da muralha',
    condicao: (s) => s.seita === 'lamina-serena',
    texto: () =>
      'O mestre-chefe Yeom Sa-hyeon escolhe dez discípulos para vigiar a borda da Fenda por uma noite. Seu nome está na lista. Na última vigília, dois não voltaram.',
    opcoes: [
      {
        texto: 'Cumprir a vigília',
        efeito(s) {
          marcar(s, 'cumpriu-vigilia');
          reputacao(s, 'ohak', 6);
          iniciarCombate(s, 'besta-fenda', Math.max(1, s.reino));
          return 'Na terceira hora da noite, algo sobe pelas pedras.';
        },
      },
      {
        texto: 'Pedir para treinar com os anciãos em vez disso',
        efeito(s) {
          atributo(s, 'corpo', 1);
          reputacao(s, 'ohak', -3);
          return 'Os anciãos aceitam e fazem você segurar a postura do cavalo até desmaiar. Yeom Sa-hyeon risca seu nome da lista sem levantar os olhos. (Corpo +1.)';
        },
      },
    ],
  },
  {
    id: 'febris-do-planalto',
    regiao: 'lamparina',
    titulo: 'A ala dos febris',
    condicao: (s) => s.seita === 'lamparina-fria',
    texto: () => 'Como monge novo, você passa um inverno inteiro cuidando da ala dos febris. Gente de todas as seitas, até da Lua Afogada, deitada lado a lado.',
    opcoes: [
      {
        texto: 'Cuidar de todos sem perguntar de onde vieram',
        efeito(s) {
          atributo(s, 'fluxo', 1.5);
          for (const r of ['lamparina', 'bambuzal', 'ohak'] as const) reputacao(s, r, 3);
          passar(s, 12);
          return 'No fim do inverno, gente de três seitas sabe que você trocou os panos deles sem perguntar o nome. (Fluxo +1,5; reputação no mosteiro, no Bambuzal e em Ohak.)';
        },
      },
      {
        texto: 'Estudar como a febre avança',
        efeito(s) {
          atributo(s, 'mente', 1.5);
          const c = corromper(s, 3);
          passar(s, 12);
          return `Você anota cada sintoma e descobre que a febre segue os meridianos em ordem, como um rio enchendo canais. Ficar tão perto custa um pouco. (Mente +1,5, corrupção +${c}.)`;
        },
      },
    ],
  },
  {
    id: 'oferenda-da-lua',
    regiao: 'bambuzal',
    titulo: 'A oferenda',
    condicao: (s) => s.seita === 'lua-afogada',
    texto: () =>
      'Dok Gu-ryong pede uma oferenda para a lua cheia: o sangue de um discípulo da Lâmina Serena. "Não precisa matar. Só precisa sangrar."',
    opcoes: [
      {
        texto: 'Ir caçar um discípulo da Lâmina',
        efeito(s) {
          marcar(s, 'inimigo-da-lamina');
          afeicao(s, 'dok', 5);
          reputacao(s, 'ohak', -8);
          iniciarCombate(s, 'discipulo-arrogante', Math.max(1, s.reino), 'O discípulo de túnica cinza para no meio da estrada, vê as suas mãos manchadas de roxo e entende na hora. "Lua Afogada", ele diz, e saca a espada.');
          return 'Você espera na estrada de Ohak até passar uma túnica cinza sozinha.';
        },
      },
      {
        texto: 'Oferecer o próprio sangue',
        efeito(s) {
          ferir(s, Math.ceil(s.saudeMax * 0.25));
          afeicao(s, 'dok', 2);
          atributo(s, 'fluxo', 1);
          return 'Você corta a palma sobre a tigela de prata. Dok ri alto: "Esperto. O rio aceita." O Qi selvagem da tigela responde ao seu sangue. (Fluxo +1.)';
        },
      },
    ],
  },
  {
    id: 'saque-da-fronteira',
    regiao: 'estepe',
    titulo: 'O saque',
    condicao: (s) => s.seita === 'setimo-vento',
    texto: () => 'O khan Tae Ma-seok manda cinquenta cavaleiros saquearem uma vila de fronteira de Yeonseong antes do inverno. Você está entre eles.',
    opcoes: [
      {
        texto: 'Cavalgar com eles',
        efeito(s) {
          s.prata += 30;
          reputacao(s, 'estepe', 6);
          reputacao(s, 'yeonseong', -10);
          marcar(s, 'saqueou-fronteira');
          return 'A vila queima. Você volta com 30 de prata e o respeito dos cavaleiros. Em Yeonseong, seu rosto vai para um cartaz.';
        },
      },
      {
        texto: 'Avisar a vila na noite anterior',
        efeito(s) {
          reputacao(s, 'yeonseong', 8);
          reputacao(s, 'estepe', -12);
          marcar(s, 'traiu-o-vento');
          s.seita = null;
          return 'Os cavaleiros encontram a vila vazia. Ninguém prova nada, mas o khan corta a marca do vento do seu braço com uma faca. Você está fora da seita; as técnicas ficam.';
        },
      },
    ],
  },
  {
    id: 'pista-do-tratado',
    regiao: 'cais',
    titulo: 'O que o velho Pyo sabe',
    condicao: (s) => tem(s, 'fragmento-tratado') && (s.npcs['pyo'] ?? 0) >= 3,
    texto: () =>
      'Pyo vê a placa de pedra na sua bolsa e fecha a porta do armazém. "Isso é do Tratado Partido. A metade de Ryu Cheon-gak afundou com uma barcaça há cem anos. Eu sei onde."',
    opcoes: [
      {
        texto: 'Pedir que ele mostre o lugar',
        efeito(s) {
          marcar(s, 'pista-tratado');
          atributo(s, 'mente', 1);
          passar(s, 2);
          return 'Duas noites de barco até uma curva do rio desviado. Pyo aponta a água escura: "Ali. Quem descer precisa de pulmão de peixe e Qi de mestre." (Mente +1; nova pista do Tratado.)';
        },
      },
      {
        texto: 'Vender a placa para ele',
        efeito(s) {
          s.prata += 60;
          s.marcas = s.marcas.filter((m) => m !== 'fragmento-tratado');
          afeicao(s, 'pyo', 4);
          return 'Pyo paga 60 de prata sem pechinchar, o que diz tudo sobre quanto ela vale.';
        },
      },
    ],
  },
  {
    id: 'ponte-de-corda',
    regiao: 'margens',
    titulo: 'A ponte de corda',
    texto: () => 'No meio da ponte sobre o abismo, uma das cordas estala. Do outro lado, um caçador escorrega e fica pendurado pela mão.',
    opcoes: [
      {
        texto: 'Correr pela ponte e puxar o caçador',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 13)) {
            reputacao(s, 'margens', 6);
            marcar(s, 'salvou-cacador');
            return 'Você chega a tempo e puxa o caçador pelo pulso. Ele se chama Do Seok e jura que você nunca mais vai pagar bebida nas Margens.';
          }
          ferir(s, 12);
          return 'A corda arrebenta sob seus pés. Você se agarra às tábuas, e o caçador cai sem um grito. Fica só o eco.';
        },
      },
      {
        texto: 'Voltar devagar para a borda',
        efeito(s) {
          atributo(s, 'mente', 0.5);
          return 'Você volta tábua por tábua. Quando chega à pedra firme, o caçador já não está lá.';
        },
      },
    ],
  },
];

export const eventoPorId = (id: string) => EVENTOS.find((e) => e.id === id);
