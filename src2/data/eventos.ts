import type { Estado } from '../core/estado';
import { afeicao, atributo, corromper, ferir, lembrar, marcar, reputacao, tem, terminar, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { RegiaoId } from './regioes';
import { EVENTOS_LAMPARINA } from './eventos-lamparina';
import { EVENTOS_MARGENS } from './eventos-margens';
import { EVENTOS_LAMINA_LUA } from './eventos-lamina-lua';
import { EVENTOS_VENTO_CIDADE } from './eventos-vento-cidade';
import { EVENTOS_VOLTAS } from './eventos-voltas';
import { EVENTOS_ECOS } from './eventos-ecos';
import { EVENTOS_ECOS_MARCAS } from './eventos-ecos-marcas';
import { EVENTOS_SEOHA } from './eventos-seoha';
import { EVENTOS_CHEOLSAN } from './eventos-cheolsan';
import { EVENTOS_AGULHAS } from './eventos-agulhas';
import { EVENTOS_ECOS_3 } from './eventos-ecos-3';
import { EVENTOS_ECOS_4 } from './eventos-ecos-4';
import { EVENTOS_BAIXIO } from './eventos-baixio';
import { EVENTOS_ESTEPE } from './eventos-estepe';
import { EVENTOS_BAMBUZAL } from './eventos-bambuzal';
import { EVENTOS_OHAK_CAIS } from './eventos-ohak-cais';
import { EVENTOS_LAMPARINA_2 } from './eventos-lamparina-2';
import { EVENTOS_CIDADES } from './eventos-cidades';
import { EVENTOS_CHEOLSAN_AGULHAS } from './eventos-cheolsan-agulhas';
import { EVENTOS_OHAK_DISCIPULOS } from './eventos-ohak-discipulos';
import { EVENTOS_LAMPARINA_MONGES } from './eventos-lamparina-monges';
import { EVENTOS_BAMBUZAL_ESTEPE_SEOHA } from './eventos-bambuzal-estepe-seoha';
import { unicoDoFebril } from './eco-febril';
import { LOTE3 } from './eventos-lote3';
import { EVENTOS_ECOS_5 } from './eventos-ecos-5';
import { irmaUnica } from './cenas-irmas';

export interface Opcao {
  texto: string;
  /** Exigência mostrada ao jogador quando a opção está travada. */
  exige?: string;
  disponivel?: (s: Estado) => boolean;
  efeito: (s: Estado) => string;
  /** Traço que abre esta opção (talento, defeito, origem, caminho ou alcunha), mostrado em cima do botão. */
  selo?: string;
}

export interface Evento {
  id: string;
  regiao: RegiaoId | 'qualquer';
  titulo: string;
  texto: (s: Estado) => string;
  condicao?: (s: Estado) => boolean;
  /** Só acontece quando agendado (consequência que volta anos depois). */
  soAgenda?: boolean;
  opcoes: Opcao[];
}

const idade = (s: Estado) => 15 + Math.floor(s.semana / 48);

const EVENTOS_BASE: Evento[] = [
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
            s.agenda.push({ ano: ano(s) + 8, id: 'ok-agradecem' });
            return 'Você arranca as duas crianças dos Ok de cima do telhado. De manhã, o Baixio inteiro sabe seu nome.';
          }
          ferir(s, 8);
          passar(s, 1);
          reputacao(s, 'baixio', 3);
          marcar(s, 'salvou-ok');
          s.agenda.push({ ano: ano(s) + 8, id: 'ok-agradecem' });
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
          lembrar(s, 'eun-ho', 'fugiu para o dique na noite da Cheia');
          if (s.npcs['eun-ho'] !== undefined) afeicao(s, 'eun-ho', -4);
          return 'Você se salva, e ainda acha um saquinho de prata boiando. Do dique, vê Cha Eun-ho voltar para a água sozinho. Ele não esquece quem ficou no seco.';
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
          lembrar(s, 'gong', 'aprendeu a respiração com ela');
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
          lembrar(s, 'gong', 'a entregou à Lâmina Serena');
          s.agenda.push({ ano: ano(s) + 6, id: 'gong-volta' });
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
          return 'Pyo dá de ombros e chama outra criança. Você ganha a fama de quem não se mete em sujeira, que no Cais vale pouco e em outros lugares vale muito.';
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
            return 'Eles entram numa casa de chá e falam de "frascos" e de "a Fenda alargar só um pouco". Você sai antes que alguém veja, sabendo algo que vale muito. (Mente +1.)';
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
          iniciarCombate(s, 'rival:eun-ho');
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
    // Yeom Sa-hyeon não manda para a borda da Fenda quem ainda não abriu o primeiro reino.
    condicao: (s) => s.seita === 'lamina-serena' && s.reino >= 1,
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
          return 'Você corta a palma sobre a tigela de prata. Dok ri alto: "Esperteza. O rio aceita." O Qi selvagem da tigela responde ao seu sangue. (Fluxo +1.)';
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
          s.agenda.push({ ano: ano(s) + 1, id: 'eco-o-cartaz' });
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
  // ——— Consequências que voltam anos depois ———
  {
    id: 'ok-agradecem',
    regiao: 'qualquer',
    soAgenda: true,
    titulo: 'As crianças da palafita',
    texto: () =>
      'Um rapaz e uma moça que você não reconhece param na sua frente e fazem uma reverência funda. São as crianças da família Ok, que você tirou do telhado na noite da Cheia. Cresceram. Ele carrega um embrulho; ela, uma carta.',
    opcoes: [
      {
        texto: 'Abrir o embrulho',
        efeito(s) {
          s.prata += 40;
          reputacao(s, 'baixio', 6);
          marcar(s, 'familia-ok');
          return 'Quarenta moedas de prata, juntadas por oito anos de colheita. "Mamãe disse que dívida de vida não se paga, mas que dava para começar." (+40 de prata.)';
        },
      },
      {
        texto: 'Ler a carta',
        efeito(s) {
          atributo(s, 'mente', 1);
          marcar(s, 'familia-ok');
          marcar(s, 'sabe-do-leito');
          return 'A carta é do avô Ok, que pescou na Fenda a vida inteira: "No fundo, debaixo do brilho, ainda corre água. Eu ouvi. E ouvi espadas." (Mente +1; um segredo do mundo.)';
        },
      },
    ],
  },
  {
    id: 'gong-volta',
    regiao: 'qualquer',
    soAgenda: true,
    titulo: 'A velha Gong voltou',
    texto: () =>
      'Numa estrada vazia, uma figura magra de cinza espera sentada numa pedra. Gong Bi-ryeo, seis anos mais velha e muito mais dura. A Lâmina Serena a soltou, ou ela fugiu. Pela forma como segura a espada, tanto faz.',
    opcoes: [
      {
        texto: 'Pedir perdão de joelhos',
        efeito(s) {
          if (s.atributos.presenca >= 6 || (s.npcs['gong'] ?? 0) > -10) {
            afeicao(s, 'gong', 8);
            lembrar(s, 'gong', 'pediu perdão de joelhos');
            return 'Gong olha por muito tempo. Depois guarda a espada. "Perdão não. Mas uma dívida, sim. Um dia eu cobro." Ela vai embora pela estrada.';
          }
          afeicao(s, 'gong', -2);
          iniciarCombate(s, 'gong-bi-ryeo');
          return 'Gong cospe no chão. "Joelho no chão não devolve seis anos." Ela se levanta.';
        },
      },
      {
        texto: 'Sacar a arma',
        efeito(s) {
          iniciarCombate(s, 'gong-bi-ryeo');
          return 'Gong se levanta da pedra sem pressa.';
        },
      },
    ],
  },
  // ——— Arco 3: o Tratado Partido ———
  {
    id: 'mergulho-do-tratado',
    regiao: 'cais',
    titulo: 'A barcaça afundada',
    condicao: (s) => tem(s, 'pista-tratado') && !tem(s, 'metade-ryu'),
    texto: () =>
      'Pyo leva você de novo até a curva do rio desviado. A água é preta e fria. Lá embaixo, segundo ele, está a metade do Tratado escrita por Ryu Cheon-gak, dentro de uma caixa de bronze.',
    opcoes: [
      {
        texto: 'Mergulhar com o Qi segurando a respiração',
        exige: 'reino 3',
        disponivel: (s) => s.reino >= 3,
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 30)) {
            marcar(s, 'metade-ryu');
            afeicao(s, 'pyo', 3);
            return 'Três minutos no escuro, contando as batidas do coração. A caixa de bronze sobe com você. Dentro, rolos secos, escritos com uma letra impaciente: a metade de Ryu Cheon-gak.';
          }
          ferir(s, Math.ceil(s.saudeMax * 0.4));
          return 'A correnteza puxa você contra o casco podre. Pyo tira você da água meio afogado. A caixa continua lá embaixo, esperando.';
        },
      },
      {
        texto: 'Pagar um mergulhador do Cais (80 de prata)',
        exige: '80 de prata',
        disponivel: (s) => s.prata >= 80,
        efeito(s) {
          s.prata -= 80;
          marcar(s, 'metade-ryu');
          marcar(s, 'pyo-sabe-do-tratado');
          return 'Uma remadora de pulmão enorme desce e volta com a caixa. Você tem a metade de Ryu. Pyo também viu tudo, e Pyo vende o que sabe.';
        },
      },
    ],
  },
  {
    id: 'cofre-dos-mok',
    regiao: 'yeonseong',
    titulo: 'O cofre dos Mok',
    condicao: (s) => idade(s) >= 22 && !tem(s, 'metade-bok') && (tem(s, 'segredo-mok') || tem(s, 'metade-ryu') || (s.npcs['harin'] ?? 0) >= 8),
    texto: (s) =>
      `${tem(s, 'metade-ryu') ? 'Na metade de Ryu há uma frase: "a Rainha guardou a dela com os mercadores".' : 'Corre um boato na casa de chá.'} O Clã Mok tem, desde a fundação, um cofre que só um herdeiro por geração sabe abrir. Nesta geração, é Mok Ha-rin.`,
    opcoes: [
      {
        texto: 'Pedir a Ha-rin',
        exige: 'amizade de Mok Ha-rin',
        disponivel: (s) => (s.npcs['harin'] ?? 0) >= 8,
        efeito(s) {
          marcar(s, 'metade-bok');
          afeicao(s, 'harin', 3);
          lembrar(s, 'harin', 'conseguiu que ela abrisse o cofre da família');
          return 'Ha-rin abre o cofre à meia-noite, com as mãos tremendo. "Meu pai me mataria. Ele nunca leu isto: tem medo." Dentro, a metade de Bok Hyang-mi, com uma letra fina e paciente.';
        },
      },
      {
        texto: 'Invadir o cofre',
        efeito(s) {
          if (teste(s, ['mente', 'presenca'], 22)) {
            marcar(s, 'metade-bok');
            marcar(s, 'inimigo-mok');
            afeicao(s, 'harin', -10);
            s.mundo.seitas['cla-mok'].poder = Math.max(0, s.mundo.seitas['cla-mok'].poder - 10);
            return 'Você entra pelo telhado, abre a fechadura com uma agulha e sai antes do galo cantar, com a metade de Bok Hyang-mi. O Clã Mok vai saber quem foi. Ha-rin também.';
          }
          iniciarCombate(s, 'capanga-mok', Math.max(2, s.reino));
          return 'Um sino toca em algum lugar da casa. Passos no corredor.';
        },
      },
      {
        texto: 'Contar à Lâmina Serena onde está o cofre',
        efeito(s) {
          reputacao(s, 'ohak', 10);
          marcar(s, 'entregou-cofre');
          s.mundo.seitas['cla-mok'].poder = Math.max(0, s.mundo.seitas['cla-mok'].poder - 15);
          s.mundo.seitas['lamina-serena'].poder = Math.min(100, s.mundo.seitas['lamina-serena'].poder + 10);
          return 'A Lâmina Serena confisca o cofre "em nome do reino". Você nunca vê o que tinha dentro, mas Yeom Sa-hyeon passa a responder seus cumprimentos.';
        },
      },
    ],
  },
  {
    id: 'tratado-reunido',
    regiao: 'qualquer',
    titulo: 'O Tratado Partido',
    condicao: (s) => tem(s, 'metade-ryu') && tem(s, 'metade-bok'),
    texto: () =>
      'Você estende as duas metades lado a lado. As frases se encaixam como dentes de uma engrenagem. Ryu escreveu sobre um golpe que não volta; Bok, sobre um corpo que recebe qualquer golpe. Juntas, contam outra história: no nono dia, nenhum dos dois quis matar o outro. O golpe final foi dado contra o céu, e o céu rachou. Eles ainda estão lá embaixo, segurando a rachadura.',
    opcoes: [
      {
        texto: 'Estudar o Tratado até entender',
        efeito(s) {
          marcar(s, 'tratado-completo');
          atributo(s, 'mente', 2);
          atributo(s, 'fluxo', 1);
          passar(s, 12);
          s.agenda.push({ ano: ano(s) + 1, id: 'chamado-do-leito' });
          return 'Um inverno inteiro de leitura. No fim, você entende: a Fenda não é uma ferida, é uma porta segurada por dois velhos cansados. Alguém precisa decidir o que fazer com ela. (Mente +2, Fluxo +1.)';
        },
      },
      {
        texto: 'Queimar as duas metades',
        efeito(s) {
          marcar(s, 'queimou-tratado');
          s.marcas = s.marcas.filter((m) => m !== 'metade-ryu' && m !== 'metade-bok');
          return 'O papel antigo queima rápido. Algumas histórias não deveriam ter final. Você nunca vai saber se fez bem.';
        },
      },
    ],
  },
  // ——— Arco 4: o Inverno do Sétimo Vento ———
  {
    id: 'inverno-do-vento',
    regiao: 'qualquer',
    soAgenda: true,
    titulo: 'O Inverno do Sétimo Vento',
    texto: (s) =>
      `Os cavaleiros do khan Tae Ma-seok desceram sobre os campos de Yeonseong. As colheitas queimam, as estradas estão cheias de refugiados e o Clã Mok paga qualquer preço por espadas. ${s.seita === 'setimo-vento' ? 'O khan mandou chamar você.' : s.seita ? 'Sua seita ainda não decidiu de que lado fica.' : 'Ninguém manda em você. Isso é bom e é ruim.'}`,
    opcoes: [
      {
        texto: 'Defender as muralhas de Yeonseong',
        efeito(s) {
          marcar(s, 'defendeu-yeonseong');
          reputacao(s, 'yeonseong', 12);
          reputacao(s, 'estepe', -8);
          s.mundo.seitas['setimo-vento'].poder = Math.max(0, s.mundo.seitas['setimo-vento'].poder - 8);
          s.regiao = 'yeonseong';
          s.agenda.push({ ano: ano(s) + 5, id: 'filhos-do-inverno' });
          iniciarCombate(s, 'cavaleiro-ferro', Math.max(2, s.reino));
          return 'Você sobe nas muralhas com uma tocha. Na terceira noite, um cavaleiro de armadura de escamas escala a escada bem na sua frente.';
        },
      },
      {
        texto: 'Cavalgar com o Sétimo Vento',
        exige: 'ser do Sétimo Vento ou ter sangue da estepe',
        disponivel: (s) => s.seita === 'setimo-vento' || tem(s, 'sangue-sete-ventos'),
        efeito(s) {
          marcar(s, 'saqueou-yeonseong');
          s.prata += 60;
          reputacao(s, 'estepe', 12);
          reputacao(s, 'yeonseong', -20);
          s.mundo.seitas['setimo-vento'].poder = Math.min(100, s.mundo.seitas['setimo-vento'].poder + 8);
          s.agenda.push({ ano: ano(s) + 5, id: 'filhos-do-inverno' });
          return 'Você entra em Yeonseong pela porta que o fogo abriu. Volta com 60 de prata e um silêncio que não vai embora.';
        },
      },
      {
        texto: 'Negociar a paz entre o khan e os Mok',
        exige: 'Presença 12 ou fama nas duas terras',
        disponivel: (s) => s.atributos.presenca >= 12 || ((s.reputacao.estepe ?? 0) >= 15 && (s.reputacao.yeonseong ?? 0) >= 10),
        efeito(s) {
          marcar(s, 'pacificador');
          if (s.mundo.invasao) s.mundo.invasao.resultado = 'paz';
          for (const r of ['estepe', 'yeonseong'] as const) reputacao(s, r, 10);
          afeicao(s, 'harin', 4);
          passar(s, 8);
          s.agenda.push({ ano: ano(s) + 5, id: 'filhos-do-inverno' });
          return 'Dois meses em tendas e salões, entre um velho que quer uma última vitória e uma família que só conta moedas. No fim, o khan aceita terras de pasto em troca de cavalos. Ninguém fica feliz, e ninguém mais morre.';
        },
      },
      {
        texto: 'Ficar longe da guerra',
        efeito(s) {
          atributo(s, 'fluxo', 0.8);
          passar(s, 12);
          return 'Você passa o inverno meditando longe das estradas. Quando a neve derrete, a guerra já tem outros heróis e outros culpados.';
        },
      },
    ],
  },
  {
    id: 'filhos-do-inverno',
    regiao: 'qualquer',
    soAgenda: true,
    titulo: 'Cinco invernos depois',
    texto: (s) =>
      tem(s, 'saqueou-yeonseong')
        ? 'Uma jovem de Yeonseong segue você por três dias. No quarto, ela para na sua frente: "Minha casa era a terceira da rua da seda. Você estava lá."'
        : tem(s, 'pacificador')
          ? 'Uma comitiva com bandeiras da estepe e dos Mok chega junto, coisa que ninguém tinha visto antes. Querem que você seja testemunha de um casamento entre as duas casas.'
          : 'Na praça de Yeonseong, ergueram uma estátua de madeira dos defensores do Inverno. Um dos rostos é parecido com o seu.',
    opcoes: [
      {
        texto: 'Encarar o que vem',
        efeito(s) {
          if (tem(s, 'saqueou-yeonseong')) {
            iniciarCombate(s, 'filha-da-seda', Math.max(2, s.reino - 1));
            return 'Você não foge. Talvez seja a única coisa certa que ainda pode fazer.';
          }
          if (tem(s, 'pacificador')) {
            for (const r of ['estepe', 'yeonseong'] as const) reputacao(s, r, 6);
            s.prata += 30;
            return 'Você testemunha o casamento de Tae Hwi-gang com uma prima de Ha-rin. Na festa, o velho khan bebe à sua saúde e jura que nunca mais desce para o sul enquanto você viver. (+30 de prata.)';
          }
          reputacao(s, 'yeonseong', 8);
          s.prata += 20;
          return 'Uma criança deixa uma flor de papel aos pés da estátua e olha para você sem entender por que você está rindo. (+20 de prata dos comerciantes agradecidos.)';
        },
      },
    ],
  },
  // ——— Arco 5: o Leito Sem Céu ———
  {
    id: 'chamado-do-leito',
    regiao: 'margens',
    titulo: 'O Leito Sem Céu',
    condicao: (s) => s.reino >= 4 && (tem(s, 'tratado-completo') || (tem(s, 'sabe-do-leito') && tem(s, 'segredo-abade'))),
    texto: (s) =>
      `Você desce pela raiz mais funda da Fenda até o brilho virar água. No fundo corre o Rio Gyeol, morno, e sobre ele, parados no meio de um golpe há ${ano(s)} anos, estão dois velhos: Ryu Cheon-gak com a espada erguida para cima, Bok Hyang-mi com as palmas abertas debaixo dela. A rachadura no céu passa exatamente entre os dois. Eles não se mexem, mas você sabe que eles sabem que você chegou.`,
    opcoes: [
      {
        texto: 'Selar a Fenda com uma muralha de Qi',
        exige: 'reino 4 e Corpo 20',
        disponivel: (s) => s.atributos.corpo >= 20,
        efeito(s) {
          terminar(s, 'muralha');
          return 'Você ergue as mãos entre os dois mestres e empurra todo o seu Qi para cima.';
        },
      },
      {
        texto: 'Beber o rio inteiro',
        efeito(s) {
          terminar(s, 'rio-devolvido');
          return 'Você se ajoelha no Leito e bebe.';
        },
      },
      {
        texto: 'Acordar os dois mestres',
        exige: 'ter lido o Tratado inteiro',
        disponivel: (s) => tem(s, 'tratado-completo'),
        efeito(s) {
          terminar(s, 'terceiro-golpe');
          return 'Você diz em voz alta a última frase do Tratado, a única que estava nas duas metades.';
        },
      },
      {
        texto: 'Subir de volta e pensar mais',
        efeito(s) {
          s.eventosVistos = s.eventosVistos.filter((e) => e !== 'chamado-do-leito');
          s.agenda.push({ ano: ano(s) + 2, id: 'chamado-do-leito' });
          return 'Você sobe. Lá de baixo, a água continua correndo. Ela espera; sempre esperou.';
        },
      },
    ],
  },
];

/** Todos os eventos fixos: o núcleo (este arquivo) e os lotes por região e arco. */
export const EVENTOS: Evento[] = [...EVENTOS_BASE, ...EVENTOS_LAMPARINA, ...EVENTOS_MARGENS, ...EVENTOS_LAMINA_LUA, ...EVENTOS_VENTO_CIDADE, ...EVENTOS_VOLTAS, ...EVENTOS_ECOS.map(unicoDoFebril), ...EVENTOS_ECOS_MARCAS.map(unicoDoFebril), ...EVENTOS_SEOHA, ...EVENTOS_CHEOLSAN, ...EVENTOS_AGULHAS, ...EVENTOS_ECOS_3, ...EVENTOS_ECOS_4, ...EVENTOS_BAIXIO, ...EVENTOS_ESTEPE, ...EVENTOS_BAMBUZAL, ...EVENTOS_OHAK_CAIS, ...EVENTOS_LAMPARINA_2, ...EVENTOS_CIDADES, ...EVENTOS_CHEOLSAN_AGULHAS, ...EVENTOS_BAMBUZAL_ESTEPE_SEOHA, ...EVENTOS_OHAK_DISCIPULOS, ...EVENTOS_LAMPARINA_MONGES, ...LOTE3, ...EVENTOS_ECOS_5].map(irmaUnica);

export const eventoPorId = (id: string) => EVENTOS.find((e) => e.id === id);
