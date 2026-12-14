import { afeicao, atributo, corromper, faz, ferir, lembrar, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Estado } from '../core/estado';
import type { Evento } from './eventos';

/**
 * Seoha, a Cidade Vazia: casas abertas desde o ano 61, saqueadores, os Velados e Ma Jin-sol.
 * Arco de Jin-sol: seoha-a-guardia-do-templo -> seoha-a-febre-de-bo-ram -> um de dois desfechos
 * (seoha-o-rosto-de-jin-sol ou seoha-o-templo-fechado), conforme as marcas e a afeição.
 * Três ecos leem marcas antigas (bebeu-qi-selvagem, roubou-febril, sabe-dos-planos-do-culto).
 */
const afeicaoJinSol = (s: Estado) => s.npcs['jin-sol'] ?? 0;

export const EVENTOS_SEOHA: Evento[] = [
  {
    id: 'seoha-a-mesa-posta',
    regiao: 'seoha',
    titulo: 'A mesa posta debaixo do pó',
    texto: () =>
      'Na Rua dos Tintureiros, a porta de uma casa de dois andares está aberta como todas as outras. Lá dentro, a mesa está posta para quatro: tigelas com uma crosta cinza, um grampo de jade ao lado de um prato e uma caixa laqueada com cartas amarradas, endereçadas à casa de chá da família Pi, em Yeonseong.',
    opcoes: [
      {
        texto: 'Levar o grampo de jade para vender',
        efeito(s) {
          s.prata += 28;
          const c = corromper(s, 4);
          return `Um mascate na estrada de Yeonseong paga vinte e oito de prata sem perguntar de onde veio. O jade nunca esquentava na mão, e o frio ficou nos seus dedos por dias. (Corrupção +${c}.)`;
        },
      },
      {
        texto: 'Pagar um carroceiro para levar as cartas aos Pi',
        disponivel: (s) => s.prata >= 3,
        exige: '3 de prata.',
        efeito(s) {
          s.prata -= 3;
          atributo(s, 'mente', 0.4);
          passar(s, 1);
          s.agenda.push({ ano: ano(s) + 2, id: 'seoha-a-resposta-das-cartas' });
          return 'As cartas nunca foram enviadas. Você embrulha o maço num pano limpo, escreve o nome da casa de chá por fora, o seu por dentro, e paga três de prata a um carroceiro que segue para Yeonseong. Ele jura deixar tudo no balcão dos Pi.';
        },
      },
      {
        texto: 'Tirar o pó da mesa e fechar a porta ao sair',
        efeito(s) {
          reputacao(s, 'seoha', 3);
          atributo(s, 'presenca', 0.4);
          return 'Você empilha as tigelas, dobra os panos e encosta a porta até o trinco estalar. Uma Velada que passava na rua para, olha a porta fechada e faz uma reverência curta antes de seguir. Fazia muito tempo que aquele trinco não estalava.';
        },
      },
    ],
  },
  {
    id: 'seoha-a-rua-que-tem-dono',
    regiao: 'seoha',
    titulo: 'A rua que tem dono',
    texto: () =>
      'Na entrada da Rua do Sal, quatro homens com panos no nariz arrastam um baú de uma casa sem telhado. O maior deles, Yang Chil-bok, apoia o pé de cabra no ombro. "Da fonte até o templo, tudo aqui é nosso. Quem quer revirar casa paga dez de prata, ou ajuda a carregar."',
    opcoes: [
      {
        texto: 'Pagar os dez de prata e revirar a rua',
        disponivel: (s) => s.prata >= 10,
        exige: '10 de prata.',
        efeito(s) {
          s.prata += 8;
          atributo(s, 'mente', 0.4);
          passar(s, 2);
          return 'Yang guarda a prata e aponta uma casa que o bando ainda não abriu. No porão, atrás de jarros de molho que viraram pedra, você acha dezoito moedas de prata enroladas numa meia de lã.';
        },
      },
      {
        texto: 'Dizer que rua de morto não tem dono',
        efeito(s) {
          reputacao(s, 'seoha', 3);
          iniciarCombate(s, 'saqueador-ruinas', Math.max(1, s.reino), 'Yang passa o pé de cabra de uma mão para a outra e vem na frente, sem esperar os outros três.');
          return 'Os outros três saqueadores largam o baú e se afastam para assistir. Yang não está acostumado a ouvir não.';
        },
      },
      {
        texto: 'Carregar baús com o bando por uma temporada',
        efeito(s) {
          s.prata += 30;
          passar(s, 8);
          const c = corromper(s, 3);
          reputacao(s, 'seoha', -5);
          s.agenda.push({ ano: ano(s) + 3, id: 'seoha-yang-no-pelourinho' });
          return `Por dois meses você arromba baús, respira o pó roxo dos porões e divide o achado em cinco partes. Trinta de prata ficam com você. Os Velados param de cumprimentar você, e Yang passa a chamar você de braço direito na frente de quem quiser ouvir. (Corrupção +${c}.)`;
        },
      },
    ],
  },
  {
    id: 'seoha-o-portao-trancado',
    regiao: 'seoha',
    titulo: 'O portão trancado por fora',
    texto: () =>
      'O portão norte de Seoha tem a tranca por fora, uma barra de ferro enferrujada no suporte. Na guarita, um livro de registro está aberto na última página: "Ano 61, décima lua. Por ordem do magistrado de Yeonseong, este portão fica fechado até a febre passar. Capitã Ryeo Sun-ae." Embaixo, em outra letra: "Ela ficou do lado de dentro."',
    opcoes: [
      {
        texto: 'Ler o livro inteiro à luz da lanterna',
        efeito(s) {
          atributo(s, 'mente', 1.2);
          passar(s, 1);
          const c = corromper(s, 3);
          return `São trezentas páginas de entradas e saídas. Nas últimas, só saídas: carroças de mortos, depois nada. A capitã anotou cada nome que pôde, até a letra tremer e parar no meio de uma palavra. A poeira das folhas arde na garganta. (Corrupção +${c}.)`;
        },
      },
      {
        texto: 'Arrancar a tranca e deixar o portão aberto',
        efeito(s) {
          if (teste(s, ['corpo', 'presenca'], 11)) {
            atributo(s, 'corpo', 0.6);
            reputacao(s, 'seoha', 5);
            return 'A barra cede com um rangido que corre pela rua vazia. Na mesma tarde, dois Velados saem pelo portão norte para buscar lenha no morro, um caminho que ninguém usava desde o ano 61.';
          }
          ferir(s, 8);
          reputacao(s, 'seoha', 2);
          return 'A barra escorrega do suporte e cai no seu pé antes de soltar. Mancando, você empurra o portão até abrir uma fresta. Na manhã seguinte, alguém alargou a fresta com uma estaca de madeira.';
        },
      },
      {
        texto: 'Vender a barra de ferro ao bando de Yang',
        efeito(s) {
          s.prata += 16;
          reputacao(s, 'seoha', -3);
          return 'Yang Chil-bok paga dezesseis de prata e manda arrastar a barra pela rua, raspando as pedras. Uma Velada que varria a escada do templo para de varrer até o barulho sumir.';
        },
      },
    ],
  },
  {
    id: 'seoha-o-monge-da-mula',
    regiao: 'seoha',
    titulo: 'O monge e a mula',
    texto: () =>
      'Um monge da Lamparina Fria, Nam Gyeong-ho, puxa uma mula carregada de potes de barro pela praça do mercado. Metade das cordas foi cortada. "Raiz-fria para os Velados", ele diz. "Os saqueadores levaram seis potes na ponte. Os oito que sobraram precisam chegar ao templo antes que escureça."',
    opcoes: [
      {
        texto: 'Escoltar o monge até a porta do templo',
        efeito(s) {
          reputacao(s, 'lamparina', 4);
          afeicao(s, 'jin-sol', 2);
          passar(s, 1);
          return 'Ninguém mexe com vocês no caminho. Na porta do templo, a guardiã dos Velados, Ma Jin-sol, recebe os oito potes, conta um por um e fecha a porta sem convidar o monge. Gyeong-ho sorri: "Ano passado ela nem abriu."';
        },
      },
      {
        texto: 'Comprar um pote de raiz-fria para você',
        disponivel: (s) => s.prata >= 15,
        exige: '15 de prata.',
        efeito(s) {
          s.prata -= 15;
          s.corrupcao = Math.max(0, s.corrupcao - 7);
          reputacao(s, 'seoha', -1);
          return 'Gyeong-ho hesita, conta as moedas e entrega um pote. "Um Velado a menos dorme bem esta semana", diz, sem acusar. O remédio desce amargo e esfria o umbigo. (Corrupção −7.)';
        },
      },
      {
        texto: 'Tomar a mula e vender os potes',
        efeito(s) {
          s.prata += 40;
          reputacao(s, 'lamparina', -6);
          afeicao(s, 'abade', -3);
          afeicao(s, 'jin-sol', -2);
          return 'O monge não luta; solta a corda e fica parado na praça. Um mascate de Yeonseong paga quarenta de prata pelos oito potes. Na semana seguinte, os Velados viram o rosto quando você passa, e o Abade Sem Sombra fica sabendo por Gyeong-ho.';
        },
      },
    ],
  },
  {
    id: 'seoha-a-guardia-do-templo',
    regiao: 'seoha',
    titulo: 'A guardiã do templo',
    texto: () =>
      'No antigo templo do mercado, uma mulher de pano cinza no rosto barra a porta com um bastão de bambu. Atrás dela, trinta Velados dormem em esteiras. "Ma Jin-sol", ela diz. "Tenho a febre há vinte anos e ainda sei contar. Monge, rezador, espadachim: todo mundo entra dizendo que veio ajudar. Você veio fazer o quê?"',
    opcoes: [
      {
        texto: 'Deixar as armas na porta e buscar água no poço',
        efeito(s) {
          afeicao(s, 'jin-sol', 4);
          atributo(s, 'presenca', 0.4);
          marcar(s, 'conheceu-jin-sol');
          passar(s, 1);
          return 'O poço limpo fica a três ruas, e o balde vaza. Você faz a viagem onze vezes até a tina do templo encher. Jin-sol não agradece, mas na última viagem deixa você entrar e aponta o prego onde pendurar o balde.';
        },
      },
      {
        texto: 'Pagar os Velados em pão pelo que acharem nas casas',
        efeito(s) {
          s.prata += 30;
          passar(s, 4);
          afeicao(s, 'jin-sol', -6);
          reputacao(s, 'seoha', -3);
          marcar(s, 'conheceu-jin-sol');
          marcar(s, 'explorou-os-velados');
          return 'Seis Velados aceitam. Por um mês eles descem a porões que ninguém mais alcança, e você vende o que trazem por trinta de prata, pagando em pão. Jin-sol conta cada pão que entra pela porta e não diz nada. Só passa a ficar na frente do templo quando você chega.';
        },
      },
      {
        texto: 'Responder com a verdade sobre a sua seita',
        efeito(s) {
          marcar(s, 'conheceu-jin-sol');
          if (s.seita) {
            afeicao(s, 'jin-sol', 1);
            atributo(s, 'presenca', 0.6);
            return 'Ela ri por trás do pano. "Pelo menos diz. Os outros escondem o emblema debaixo da roupa." Você pode sentar na esteira da porta, não além dela.';
          }
          afeicao(s, 'jin-sol', 2);
          atributo(s, 'mente', 0.4);
          return '"Nenhuma, então. Ainda", ela corrige. Mas deixa você sentar na esteira da porta e ouvir o nome de cada Velado que dorme lá dentro, um por um, na voz dela.';
        },
      },
    ],
  },
  {
    id: 'seoha-a-febre-de-bo-ram',
    regiao: 'seoha',
    titulo: 'A febre de Bo-ram',
    condicao: (s) => tem(s, 'conheceu-jin-sol') && !tem(s, 'explorou-os-velados'),
    texto: () =>
      'Jin-sol manda buscar você no meio da noite. Ji Bo-ram, um Velado de catorze anos, arrancou o pano do rosto e range os dentes, as veias acesas em roxo. Na porta do templo, um rezador da Lua Afogada, Eom Chae-ha, estende uma tigela: "Vocês já beberam. Por que não beber tudo? Um gole e o menino dorme."',
    opcoes: [
      {
        texto: 'Segurar Bo-ram e contar as respirações dele em voz alta',
        efeito(s) {
          marcar(s, 'salvou-bo-ram');
          if (teste(s, ['fluxo', 'mente'], 11)) {
            atributo(s, 'fluxo', 0.8);
            afeicao(s, 'jin-sol', 5);
            return 'Você prende os braços dele contra o peito e conta as respirações em voz alta, cada vez mais devagar. Lá pelo amanhecer, as veias apagam. Bo-ram dorme, e Jin-sol, pela primeira vez, senta do seu lado.';
          }
          ferir(s, 12);
          afeicao(s, 'jin-sol', 3);
          return 'Bo-ram morde seu antebraço e só solta quando a febre cansa antes dele. Você sangra num pano de Velado até de manhã. Ele dorme, e Jin-sol costura o seu braço sem perguntar se dói.';
        },
      },
      {
        texto: 'Deixar o rezador dar a tigela ao menino',
        efeito(s) {
          reputacao(s, 'bambuzal', 4);
          afeicao(s, 'jin-sol', -8);
          marcar(s, 'entregou-bo-ram');
          s.agenda.push({ ano: ano(s) + 4, id: 'seoha-bo-ram-de-olhos-roxos' });
          return 'Bo-ram bebe e se acalma na hora, os olhos mudando de cor devagar. Antes do sol nascer, Eom Chae-ha leva o menino pela mão rumo ao Bambuzal. Jin-sol fica parada na porta, e o bastão dela não sobe nem desce.';
        },
      },
      {
        texto: 'Expulsar o rezador da porta do templo',
        efeito(s) {
          reputacao(s, 'bambuzal', -4);
          afeicao(s, 'jin-sol', 3);
          marcar(s, 'expulsou-o-rezador');
          iniciarCombate(s, 'rezador-lua', Math.max(1, s.reino), '"O menino ia dormir", diz Eom Chae-ha. Ele derrama a tigela na soleira e saca a faca de osso.');
          return 'Lá dentro, Jin-sol segura Bo-ram sozinha. Aqui fora, o rezador não aceita sair de mãos vazias.';
        },
      },
    ],
  },
  {
    id: 'seoha-o-rosto-de-jin-sol',
    regiao: 'seoha',
    titulo: 'O rosto de Jin-sol',
    condicao: (s) =>
      tem(s, 'conheceu-jin-sol') &&
      (tem(s, 'salvou-bo-ram') || tem(s, 'expulsou-o-rezador')) &&
      !tem(s, 'explorou-os-velados') &&
      !tem(s, 'entregou-bo-ram') &&
      !s.eventosVistos.includes('seoha-o-templo-fechado') &&
      afeicaoJinSol(s) >= 5,
    texto: () =>
      'Jin-sol tosse, e o pano do rosto fica manchado de roxo. "Vinte anos é muito para uma febre. Ela está cansando, e eu também." Ela começa a desenrolar o pano. "Quando um Velado morre, alguém de fora precisa lembrar o rosto dele. Os daqui já esqueceram o próprio."',
    opcoes: [
      {
        texto: 'Olhar o rosto dela e repetir o nome em voz alta',
        efeito(s) {
          afeicao(s, 'jin-sol', 5);
          atributo(s, 'fluxo', 0.8);
          s.corrupcao = Math.max(0, s.corrupcao - 6);
          lembrar(s, 'jin-sol', 'viu o rosto dela e repetiu o nome em voz alta');
          return 'É o rosto de uma mulher de cinquenta anos, com uma queimadura antiga no queixo e olhos que quase não piscam. Você repete "Ma Jin-sol" três vezes. Em troca, ela ensina a respiração que segura a febre de madrugada. (Fluxo +0,8, corrupção −6.)';
        },
      },
      {
        texto: 'Ficar no templo cuidando dos Velados com ela',
        efeito(s) {
          passar(s, 8);
          reputacao(s, 'seoha', 8);
          afeicao(s, 'jin-sol', 4);
          atributo(s, 'presenca', 0.6);
          return 'Por dois meses você troca panos, ferve água e aprende o nome de cada um dos trinta. Jin-sol melhora o bastante para voltar à porta com o bastão. Quando você entra no templo agora, os Velados não param de conversar.';
        },
      },
      {
        texto: 'Pedir que ela fique com o pano',
        efeito(s) {
          atributo(s, 'presenca', 1);
          afeicao(s, 'jin-sol', 2);
          reputacao(s, 'seoha', 4);
          lembrar(s, 'jin-sol', 'pediu que ela ficasse com o pano no rosto');
          return '"Eu lembro de você assim", você diz. Jin-sol fica um tempo parada, com metade do pano no ar, e volta a enrolá-lo. "Então lembre direito." Na manhã seguinte, o templo inteiro sabe que alguém de fora se recusou a ver um rosto.';
        },
      },
    ],
  },
  {
    id: 'seoha-o-templo-fechado',
    regiao: 'seoha',
    titulo: 'O templo de porta fechada',
    condicao: (s) =>
      tem(s, 'conheceu-jin-sol') &&
      (tem(s, 'explorou-os-velados') || tem(s, 'entregou-bo-ram') || afeicaoJinSol(s) <= -4) &&
      !s.eventosVistos.includes('seoha-o-rosto-de-jin-sol'),
    texto: (s) => {
      const motivo = tem(s, 'entregou-bo-ram')
        ? 'Desde a noite em que Bo-ram foi levado para o Bambuzal'
        : tem(s, 'explorou-os-velados')
          ? 'Desde o mês em que os Velados desceram aos porões por pão'
          : 'Desde que o seu nome começou a correr pelas esteiras';
      return `${motivo}, a porta do templo do mercado tem uma tranca nova. Jin-sol fala pela fresta: "Aqui dentro tem gente que ainda lembra o próprio nome. Você não entra." Na escada, dois Velados seguram pedras e esperam.`;
    },
    opcoes: [
      {
        texto: 'Deixar quarenta de prata na soleira, sem pedir nada',
        disponivel: (s) => s.prata >= 40,
        exige: '40 de prata.',
        efeito(s) {
          s.prata -= 40;
          afeicao(s, 'jin-sol', 4);
          reputacao(s, 'seoha', 3);
          return 'A prata fica na soleira a noite toda. De manhã sumiu, e a tranca continua no lugar. Mas, na rua, a pedra que um Velado ia jogar em você fica na mão dele.';
        },
      },
      {
        texto: 'Forçar a porta e exigir falar com ela',
        efeito(s) {
          afeicao(s, 'jin-sol', -4);
          reputacao(s, 'seoha', -4);
          iniciarCombate(s, 'velado-febril', Math.max(1, s.reino), 'A tranca cede, e um Velado alto se põe entre você e Jin-sol. A febre sobe no meio do grito dele.');
          return 'Jin-sol não levanta o bastão. Deixa que o Velado resolva por ela.';
        },
      },
      {
        texto: 'Dar as costas à porta',
        efeito(s) {
          reputacao(s, 'seoha', -2);
          atributo(s, 'mente', 0.5);
          return 'Você ouve Jin-sol encostar a testa na madeira do outro lado. Nenhum dos dois diz mais nada. Os Velados da escada largam as pedras só quando você vira a esquina.';
        },
      },
    ],
  },

  // Consequências agendadas
  {
    id: 'seoha-a-resposta-das-cartas',
    regiao: 'yeonseong',
    titulo: 'A resposta das cartas',
    soAgenda: true,
    texto: () =>
      'Um menino da casa de chá Pi acha você no mercado de Yeonseong e puxa você pela mão até o balcão. A dona, Pi Geum-ja, tem as cartas de Seoha abertas à frente. "Eram da mãe do homem que abriu esta casa. Ele fugiu antes de fecharem o portão e morreu achando que ela nunca tinha escrito."',
    opcoes: [
      {
        texto: 'Aceitar o chá e ouvir as cartas em voz alta',
        efeito(s) {
          atributo(s, 'mente', 0.8);
          reputacao(s, 'yeonseong', 3);
          passar(s, 1);
          return 'Geum-ja lê a última carta: a mãe conta que deixou a mesa posta para quando ele voltasse, e pede que ele não volte. A casa de chá fecha mais cedo naquela tarde, e ninguém reclama.';
        },
      },
      {
        texto: 'Aceitar a bolsa que ela oferece',
        efeito(s) {
          s.prata += 30;
          return '"Meu avô deixou isto para quem trouxesse notícia de Seoha", ela diz. "Ninguém nunca trouxe." São trinta de prata em moedas antigas, cunhadas quando a cidade ainda tinha nove mil casas.';
        },
      },
      {
        texto: 'Pedir que ela mande trancar a casa da mesa posta',
        efeito(s) {
          reputacao(s, 'seoha', 4);
          reputacao(s, 'yeonseong', 2);
          return 'Geum-ja manda um carpinteiro a Seoha com tábuas novas e uma fechadura. Semanas depois, a casa da Rua dos Tintureiros tem a única porta trancada da rua, e a chave fica pendurada atrás do balcão dos Pi.';
        },
      },
    ],
  },
  {
    id: 'seoha-yang-no-pelourinho',
    regiao: 'yeonseong',
    titulo: 'Yang no pelourinho',
    soAgenda: true,
    texto: () =>
      'Na praça do magistrado de Yeonseong, Yang Chil-bok está preso no pelourinho com uma placa no pescoço: "Saqueador de Seoha". Quando vê você na multidão, ele grita o seu nome e acrescenta, bem alto: "Meu braço direito! Perguntem onde foi parar a parte que levou!"',
    opcoes: [
      {
        texto: 'Pagar a multa de Yang ao escrivão',
        disponivel: (s) => s.prata >= 25,
        exige: '25 de prata.',
        efeito(s) {
          s.prata -= 25;
          reputacao(s, 'yeonseong', -2);
          return 'O escrivão aceita vinte e cinco de prata e solta Yang sem levantar os olhos. Yang esfrega o pescoço, diz que agora estão quites e some na multidão. Os guardas da praça olham bem para o seu rosto.';
        },
      },
      {
        texto: 'Contar ao magistrado tudo sobre o bando',
        efeito(s) {
          reputacao(s, 'yeonseong', 4);
          reputacao(s, 'seoha', 3);
          return 'Você dá nomes, ruas e o porão onde o bando guarda os baús. O magistrado manda seis guardas a Seoha na mesma semana. Yang cospe na sua direção até a saliva acabar.';
        },
      },
      {
        texto: 'Sumir na multidão antes que os guardas olhem',
        efeito(s) {
          reputacao(s, 'yeonseong', -3);
          passar(s, 1);
          return 'Você some entre duas carroças de arroz, mas um guarda anota a cor da sua roupa. Durante uma semana, você dá a volta pelo mercado de peixe para não cruzar a praça.';
        },
      },
    ],
  },
  {
    id: 'seoha-bo-ram-de-olhos-roxos',
    regiao: 'bambuzal',
    titulo: 'Os olhos roxos de Bo-ram',
    soAgenda: true,
    texto: () =>
      'Numa roda de reza do Bambuzal Negro, um rapaz de dezoito anos para de cantar quando você passa. É Ji Bo-ram, sem pano no rosto, com o roxo apagado nos olhos de quem bebe da tigela todo dia. "Foi você que deixou o Eom me dar o primeiro gole", ele diz, sem raiva. "Eu durmo bem agora. Bebe comigo?"',
    opcoes: [
      {
        texto: 'Beber da tigela com ele',
        efeito(s) {
          atributo(s, 'fluxo', 1.5);
          reputacao(s, 'bambuzal', 4);
          const c = corromper(s, 12);
          return `A água é morna e tem gosto de moeda. Bo-ram ri quando você engasga. "No começo arde", ele diz, como quem repete uma lição. (Fluxo +1,5, corrupção +${c}.)`;
        },
      },
      {
        texto: 'Pedir que ele volte para Seoha com você',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 12)) {
            afeicao(s, 'jin-sol', 6);
            reputacao(s, 'bambuzal', -5);
            return 'Bo-ram larga a tigela e esfrega a palma na calça até a pele ficar vermelha. Sai da roda sem se despedir de ninguém e pega a estrada de Seoha com um pano cinza amarrado no pescoço, do jeito que Jin-sol ensina.';
          }
          reputacao(s, 'bambuzal', -2);
          atributo(s, 'presenca', 0.5);
          return '"Lá eu tinha febre e um pano", ele responde. "Aqui eu tenho um nome e uma tigela." E volta a cantar, mais alto que os outros.';
        },
      },
      {
        texto: 'Tirar a tigela da mão dele à força',
        efeito(s) {
          reputacao(s, 'bambuzal', -4);
          iniciarCombate(s, 'rezador-lua', Math.max(1, s.reino), 'Bo-ram não chama os outros rezadores. Ele mesmo saca a faca de osso, devagar.');
          return 'A tigela rola no chão e a água roxa some na terra. Bo-ram olha para ela como quem perdeu o jantar.';
        },
      },
    ],
  },

  // Ecos de marcas antigas
  {
    id: 'seoha-eco-o-lote-do-armazem-sete',
    regiao: 'seoha',
    titulo: 'O lote do armazém sete',
    condicao: (s) => faz(s, 'bebeu-qi-selvagem', 2),
    texto: () =>
      'Um Velado de mãos manchadas de cera, Hwang Gil-mo, para do seu lado na fila do poço e cheira o ar. "Frasco dos Mok, lote do armazém sete. Eu lacrava esses frascos antes da febre." Ele bate de leve no próprio umbigo. "O seu ainda arde aqui, não arde? O meu ardeu três anos antes de virar isto."',
    opcoes: [
      {
        texto: 'Deixar que ele puxe o Qi velho pelas suas costas',
        efeito(s) {
          ferir(s, 10);
          s.corrupcao = Math.max(0, s.corrupcao - 9);
          afeicao(s, 'jin-sol', 1);
          return 'Ele aperta dois dedos entre as suas omoplatas e puxa, como quem tira um anzol. Dói como osso fora do lugar. Quando acaba, o umbigo para de arder pela primeira vez desde o Cais. (Corrupção −9.)';
        },
      },
      {
        texto: 'Perguntar o que vai dentro dos frascos dos Mok',
        efeito(s) {
          atributo(s, 'mente', 1);
          return 'Água tirada da Fenda na lua nova, fervida em cobre, com mel para esconder o gosto de ferro. "A gente lacrava trezentos por dia", diz Gil-mo. "E o mestre mandava provar um por semana, para saber se estava bom. Adivinha quem provava."';
        },
      },
      {
        texto: 'Comprar o último frasco que ele guarda',
        disponivel: (s) => s.prata >= 15,
        exige: '15 de prata.',
        efeito(s) {
          s.prata -= 15;
          atributo(s, 'fluxo', 1.2);
          const c = corromper(s, 10);
          return `Gil-mo tira o frasco de dentro do pano, onde o guardava contra o peito. "Vendo porque não tenho mais coragem." Você bebe ali mesmo, e o mundo fica nítido como naquele dia no Cais. (Fluxo +1,2, corrupção +${c}.)`;
        },
      },
    ],
  },
  {
    id: 'seoha-eco-o-cacador-acordado',
    regiao: 'seoha',
    titulo: 'O caçador estava acordado',
    condicao: (s) => faz(s, 'roubou-febril', 2),
    texto: () =>
      'Um Velado de ombros largos, com um arco quebrado nas costas, segura você pelo pulso no mercado. "Portão da Lamparina, neve até o joelho", ele diz por trás do pano. "Eu tremia, mas estava de olhos abertos. Doze de prata e o mapa que meu irmão desenhou. Meu nome é Jo Dal-gu, e a febre nunca me largou."',
    opcoes: [
      {
        texto: 'Devolver a prata, com juros, na frente de todos',
        disponivel: (s) => s.prata >= 30,
        exige: '30 de prata.',
        efeito(s) {
          marcar(s, 'devolveu-a-prata-de-dal-gu');
          s.prata -= 30;
          reputacao(s, 'seoha', 5);
          afeicao(s, 'jin-sol', 2);
          return 'Você conta trinta moedas na palma dele, devagar, para todos verem. Dal-gu não agradece. Fecha a mão, solta o seu pulso e vai embora. No dia seguinte, os Velados da fila do poço deixam você passar na frente.';
        },
      },
      {
        texto: 'Dizer que ele está confundindo você com outra pessoa',
        efeito(s) {
          marcar(s, 'negou-a-dal-gu');
          reputacao(s, 'seoha', -4);
          afeicao(s, 'jin-sol', -3);
          iniciarCombate(s, 'velado-febril', Math.max(1, s.reino), 'Dal-gu arranca o pano do rosto. O pescoço dele se enche de manchas roxas, e os olhos já não acham o seu rosto.');
          return 'A mentira faz a febre de Dal-gu subir mais rápido do que a raiva.';
        },
      },
      {
        texto: 'Levá-lo até onde o mapa apontava',
        efeito(s) {
          passar(s, 4);
          reputacao(s, 'margens', 3);
          reputacao(s, 'seoha', 2);
          atributo(s, 'corpo', 0.5);
          return 'Você lembra as trilhas do mapa melhor do que gostaria. Em quatro semanas de ida e volta, Dal-gu acha o marco de pedra onde enterrou o irmão, perto da borda das Margens. Ele amarra um pano cinza no marco e pede para fazer a volta sem companhia.';
        },
      },
    ],
  },
  {
    id: 'seoha-eco-as-carrocas-da-cisterna',
    regiao: 'seoha',
    titulo: 'As carroças da cisterna',
    condicao: (s) => faz(s, 'sabe-dos-planos-do-culto', 2),
    texto: () =>
      'Na cisterna velha do bairro leste, três carroças com o selo do Clã Mok descarregam barris que brilham roxo pelas frestas. Dois rezadores da Lua Afogada pagam em ouro de Yeonseong e rolam os barris para dentro. Você ouviu essa história de uma peregrina, na Lamparina Fria. Agora sabe onde a água fica guardada.',
    opcoes: [
      {
        texto: 'Furar os barris de noite e deixar a água escorrer',
        efeito(s) {
          reputacao(s, 'bambuzal', -5);
          afeicao(s, 'jin-sol', 3);
          const c = corromper(s, 3);
          return `A água roxa desce pelo ralo da cisterna até o fundo da terra, e um pouco dela sobe pelas suas mangas. (Corrupção +${c}.) Naquela estação, os recrutadores chegam ao templo de mãos vazias, e Jin-sol fica sabendo por quê.`;
        },
      },
      {
        texto: 'Cobrar silêncio do carroceiro dos Mok',
        efeito(s) {
          s.prata += 35;
          afeicao(s, 'harin', -2);
          return 'O carroceiro, um homem de bigode fino, paga trinta e cinco de prata e pede que você esqueça a cara dele. No Clã Mok, toda prata que sai tem que ser explicada, e Mok Ha-rin lê as contas.';
        },
      },
      {
        texto: 'Mandar recado à Lâmina Serena, em Ohak',
        efeito(s) {
          reputacao(s, 'ohak', 5);
          reputacao(s, 'bambuzal', -3);
          reputacao(s, 'yeonseong', -2);
          passar(s, 3);
          return 'Um mensageiro leva a sua carta escadaria acima. Três semanas depois, a cisterna amanhece com os barris quebrados e marcas de botas de seita na lama. O Culto procura quem falou, e o Clã Mok procura também.';
        },
      },
    ],
  },
];
