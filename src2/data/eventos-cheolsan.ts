import type { Estado } from '../core/estado';
import { afeicao, atributo, corromper, faz, ferir, lembrar, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Evento } from './eventos';

/**
 * Minas de Cheolsan: galerias, contratos de dívida dos Mok, o ferro disputado pela Lâmina Serena
 * e pelo Sétimo Vento, e o arco de Ban Gi-tae (conhecer, o ferro do fundo, a última lâmina, a forja sem o mestre).
 * No fim, quatro ecos de marcas feitas na estepe, em Yeonseong e nas Margens.
 */
const giTae = (s: Estado) => s.npcs['gi-tae'] ?? 0;

export const EVENTOS_CHEOLSAN: Evento[] = [
  // ——— Eventos da mina ———
  {
    id: 'cheolsan-a-galeria-desceu',
    regiao: 'cheolsan',
    titulo: 'A galeria nove desceu',
    texto: () =>
      'Um estalo seco corre pelas escoras e a galeria nove desce inteira, num sopro de pó preto. Do outro lado do entulho, três mineiros batem na pedra com o cabo da picareta: três pancadas, pausa, três pancadas. O capataz Mun Dae-sik conta os vagonetes parados antes de contar os homens.',
    opcoes: [
      {
        texto: 'Cavar o entulho com as mãos e escorar o buraco',
        efeito(s) {
          marcar(s, 'tirou-os-soterrados');
          passar(s, 1);
          if (teste(s, ['corpo', 'fluxo'], 11)) {
            reputacao(s, 'cheolsan', 6);
            return 'Você cava dois dias seguidos, com um mineiro velho passando as escoras de mão em mão. Os três saem cuspindo pó, e o mais novo, Gil Chang-ho, não solta o seu pulso até chegar à luz do poço.';
          }
          ferir(s, 9);
          reputacao(s, 'cheolsan', 3);
          return 'No segundo dia, uma pedra solta abre a sua testa, e você cava com o olho esquerdo fechado de sangue. Os três saem vivos, e são eles que levam você nos ombros até a boca da mina.';
        },
      },
      {
        texto: 'Correr até a casa de contas e exigir cordas e homens',
        efeito(s) {
          reputacao(s, 'cheolsan', 2);
          atributo(s, 'presenca', 0.5);
          return 'O escrivão dos Mok demora meia hora para achar a chave do depósito de cordas. Quando os homens descem, dois mineiros ainda batem na pedra e o terceiro não. O escrivão anota a perda: duas picaretas e uma dívida que agora passa para o filho do morto.';
        },
      },
      {
        texto: 'Recolher o minério dos vagonetes largados',
        efeito(s) {
          s.prata += 18;
          reputacao(s, 'cheolsan', -5);
          return 'Enquanto todo mundo corre para o entulho, você esvazia dois vagonetes na sua sacola. Um comprador sem nome, na saída da vila, paga dezoito de prata. Na hora da sopa, ninguém senta no banco ao seu lado.';
        },
      },
    ],
  },
  {
    id: 'cheolsan-o-bau-dos-contratos',
    regiao: 'cheolsan',
    titulo: 'O baú dos contratos',
    texto: () =>
      'Na casa de contas dos Mok, um baú de cedro guarda os contratos de dívida de toda a mina: quatrocentas folhas, cada uma com um polegar sujo de fuligem e o nome do filho que vai herdar o que faltar pagar. O escrivão saiu para jantar e deixou a lamparina acesa em cima da tampa.',
    opcoes: [
      {
        texto: 'Derrubar a lamparina dentro do baú',
        efeito(s) {
          reputacao(s, 'cheolsan', 8);
          reputacao(s, 'yeonseong', -4);
          afeicao(s, 'harin', -5);
          marcar(s, 'queimou-os-contratos');
          s.agenda.push({ ano: ano(s) + 3, id: 'cheolsan-a-conta-queimada' });
          return 'O cedro pega devagar e o papel pega depressa. Quando o sino toca, o baú é uma brasa e os mineiros fazem roda para olhar, sem pressa nenhuma de buscar água. De manhã, ninguém em Cheolsan sabe quanto deve, e os Mok mandam um mensageiro a galope para Yeonseong.';
        },
      },
      {
        texto: 'Pagar a dívida de uma família inteira',
        disponivel: (s) => s.prata >= 40,
        exige: '40 de prata.',
        efeito(s) {
          s.prata -= 40;
          reputacao(s, 'cheolsan', 4);
          marcar(s, 'comprou-um-contrato');
          return 'Você escolhe a folha dos Jo: o pai morreu na galeria quatro, a mãe e as duas filhas trabalham na peneira. O escrivão volta, conta quarenta de prata e risca o nome com uma linha só. A filha mais velha, Jo Hye-ja, guarda a folha riscada dentro da camisa.';
        },
      },
      {
        texto: 'Aceitar o emprego de cobrador que o escrivão oferece',
        efeito(s) {
          s.prata += 30;
          reputacao(s, 'cheolsan', -6);
          afeicao(s, 'harin', 3);
          marcar(s, 'cobrou-para-os-mok');
          passar(s, 2);
          return 'O escrivão volta, vê você junto do baú e, em vez de chamar o capataz, oferece trabalho: duas semanas de barraco em barraco com a lista na mão. Você volta com trinta de prata de comissão e o nome de cada família que chorou na porta.';
        },
      },
    ],
  },
  {
    id: 'cheolsan-um-lote-dois-senhores',
    regiao: 'cheolsan',
    titulo: 'Um lote para dois senhores',
    texto: () =>
      'Quarenta lingotes de ferro negro saem da forja este mês, e dois compradores esperam na balança. Hwang Seon-hwa, discípula da Lâmina Serena, traz a encomenda de Ohak: sessenta espadas. Um cavaleiro do Sétimo Vento traz a do khan: lanças para a última guerra. O pesador, Yang Bok-dong, está de cama e paga você para decidir a ordem.',
    opcoes: [
      {
        texto: 'Pesar primeiro a encomenda da Lâmina Serena',
        efeito(s) {
          s.prata += 5;
          reputacao(s, 'ohak', 5);
          reputacao(s, 'estepe', -4);
          marcar(s, 'ferro-para-a-lamina');
          s.agenda.push({ ano: ano(s) + 3, id: 'cheolsan-o-ferro-que-voltou' });
          return 'Seon-hwa confere cada lingote com a unha e assina o recibo sem sorrir. O cavaleiro leva o resto, onze lingotes de veio torto, e cospe na balança antes de montar. Yang Bok-dong manda cinco de prata pelo seu dia.';
        },
      },
      {
        texto: 'Pesar primeiro a encomenda do khan',
        efeito(s) {
          s.prata += 5;
          reputacao(s, 'estepe', 5);
          reputacao(s, 'ohak', -4);
          marcar(s, 'ferro-para-o-vento');
          s.agenda.push({ ano: ano(s) + 3, id: 'cheolsan-o-ferro-que-voltou' });
          return 'O cavaleiro amarra trinta lingotes no cavalo de carga e bate no peito duas vezes, o agradecimento da estepe. Seon-hwa leva o que sobrou e avisa que Ohak vai saber quem pesou. Yang Bok-dong manda cinco de prata pelo seu dia.';
        },
      },
      {
        texto: 'Leiloar o lote para quem pagar mais',
        efeito(s) {
          s.prata += 35;
          reputacao(s, 'ohak', -2);
          reputacao(s, 'estepe', -2);
          return 'Os dois sobem o preço quatro vezes, e a diferença fica na sua bolsa: trinta e cinco de prata. O cavaleiro ganha por um lance e parte sem agradecer. Seon-hwa dobra o recibo perdido em quatro e diz, em voz baixa, que Ohak não compra em leilão.';
        },
      },
    ],
  },
  {
    id: 'cheolsan-o-achado-de-chang-ho',
    regiao: 'cheolsan',
    titulo: 'O que Chang-ho achou',
    texto: (s) =>
      (tem(s, 'tirou-os-soterrados') ? 'Gil Chang-ho, o mineiro que você tirou da galeria nove, ' : 'Um mineiro magro chamado Gil Chang-ho ') +
      'puxa você para trás de um vagonete e abre um pano. Dentro, um lingote de ferro negro do tamanho de um punho, com um fio de cristal roxo correndo por dentro. Está morno. "Pelo contrato, é dos Mok", ele sussurra. "Mas eles nem sabem que existe."',
    opcoes: [
      {
        texto: 'Comprar o lingote por vinte de prata',
        disponivel: (s) => s.prata >= 20,
        exige: '20 de prata.',
        efeito(s) {
          s.prata -= 20;
          const c = corromper(s, 3);
          atributo(s, 'fluxo', 0.5);
          marcar(s, 'ferro-com-veio-roxo');
          return `Chang-ho conta as moedas duas vezes e some na fila do turno da noite. O lingote pulsa junto com o seu Qi quando você respira devagar, e a mão que o segura fica quente até o cotovelo. (Corrupção +${c}.)`;
        },
      },
      {
        texto: 'Ajudar Chang-ho a tirar o lingote no vagonete de entulho',
        efeito(s) {
          if (teste(s, ['mente', 'presenca'], 11)) {
            s.prata += 25;
            reputacao(s, 'cheolsan', 3);
            return 'Vocês enterram o lingote no meio do entulho, e o vagonete passa pelo portão sem que ninguém olhe duas vezes. Um comprador da estrada de Yeonseong paga cinquenta na beira do rio, e Chang-ho divide meio a meio.';
          }
          reputacao(s, 'cheolsan', 2);
          iniciarCombate(s, 'capataz-mina', Math.max(1, s.reino), 'O capataz Mun Dae-sik enfia o braço no entulho do vagonete e tira o lingote. "De quem foi a ideia?", pergunta, já tirando o casaco.');
          return 'Chang-ho corre para a galeria, e você fica no portão ao lado do vagonete.';
        },
      },
      {
        texto: 'Avisar o capataz e ficar com a recompensa',
        efeito(s) {
          s.prata += 12;
          reputacao(s, 'cheolsan', -5);
          return 'Mun Dae-sik pega o lingote, joga doze de prata aos seus pés e acrescenta um mês à dívida de Chang-ho por tentativa de roubo. No turno seguinte, a sua lanterna aparece no gancho sem pavio.';
        },
      },
    ],
  },
  {
    id: 'cheolsan-o-poco-tres-parado',
    regiao: 'cheolsan',
    titulo: 'Ninguém desce no poço três',
    texto: (s) =>
      'Mun Dae-sik dobrou a cota do poço três: doze vagonetes por turno, ou a dívida cresce um mês. Ao amanhecer, sessenta mineiros sentam na boca do poço com a picareta no colo, e o capataz chega com quatro homens de porrete.' +
      (tem(s, 'cobrou-para-os-mok')
        ? ' Alguns reconhecem você da lista de cobrança e apertam o cabo da picareta.'
        : tem(s, 'comprou-um-contrato')
          ? ' Jo Hye-ja, a da folha riscada, abre espaço para você no meio deles.'
          : tem(s, 'tirou-os-soterrados')
            ? ' Os homens da galeria nove abrem espaço para você no meio deles.'
            : ''),
    opcoes: [
      {
        texto: 'Ficar na frente dos mineiros e encarar o capataz',
        efeito(s) {
          reputacao(s, 'cheolsan', 5);
          iniciarCombate(s, 'capataz-mina', Math.max(1, s.reino), 'Mun Dae-sik aponta o porrete para o seu peito. "Você nem deve nada aqui. Sai da frente ou desce junto com eles."');
          return 'Os quatro homens de porrete olham para o capataz, e o capataz olha para você.';
        },
      },
      {
        texto: 'Negociar com Mun Dae-sik em nome dos mineiros',
        efeito(s) {
          const dif = tem(s, 'cobrou-para-os-mok') ? 12 : tem(s, 'comprou-um-contrato') || tem(s, 'tirou-os-soterrados') ? 10 : 11;
          if (teste(s, ['presenca', 'mente'], dif)) {
            reputacao(s, 'cheolsan', 6);
            atributo(s, 'presenca', 0.6);
            return 'Você mostra a Mun que doze vagonetes por turno quebram as escoras antes de quebrar os homens, e que galeria fechada não paga dívida a ninguém. Ele baixa a cota para nove e diz aos porretes que a ideia foi dele.';
          }
          reputacao(s, 'cheolsan', -2);
          passar(s, 1);
          return 'Mun ouve, concorda com a cabeça e, quando você termina, manda os porretes avançarem. A greve dura uma semana e acaba com a cota em doze e três homens a menos no poço.';
        },
      },
      {
        texto: 'Descer e cavar a cota no lugar dos grevistas',
        efeito(s) {
          s.prata += 22;
          reputacao(s, 'cheolsan', -6);
          atributo(s, 'corpo', 0.5);
          passar(s, 1);
          return 'Você passa uma semana na galeria pelo melhor salário do reino: vinte e dois de prata e braços duros como escora. Quando você sobe, a greve acabou, e a cota ficou em doze porque alguém provou que dava.';
        },
      },
    ],
  },

  // ——— Ban Gi-tae, o mestre da forja grande ———
  {
    id: 'cheolsan-a-forja-que-nao-esfria',
    regiao: 'cheolsan',
    titulo: 'A forja que nunca esfria',
    texto: () =>
      'A forja grande ocupa uma caverna inteira e não apaga há oitenta anos. Ban Gi-tae, de barba chamuscada e dedos tortos, bate um lingote de ferro negro sem ajudante: o rapaz fugiu de madrugada. Na parede, preso num cravo de ferradura, está o contrato de dívida dele com os Mok. Sem levantar os olhos, ele pergunta se você sabe segurar uma tenaz.',
    opcoes: [
      {
        texto: 'Segurar a tenaz até o fim do turno',
        efeito(s) {
          passar(s, 1);
          ferir(s, 3);
          atributo(s, 'corpo', 0.6);
          afeicao(s, 'gi-tae', 4);
          marcar(s, 'conheceu-gi-tae');
          marcar(s, 'segurou-a-tenaz');
          return 'Depois de três horas de martelo, a tenaz já abriu duas bolhas na sua palma. Gi-tae não elogia. No fim do turno, enrola um pano molhado na sua mão e diz: "Amanhã de novo. Às cinco." Você volta às cinco a semana inteira.';
        },
      },
      {
        texto: 'Perguntar por que ele ainda forja para os Mok',
        efeito(s) {
          atributo(s, 'mente', 0.6);
          afeicao(s, 'gi-tae', 2);
          marcar(s, 'conheceu-gi-tae');
          lembrar(s, 'gi-tae', 'perguntou pela dívida dele com os Mok');
          return 'Gi-tae aponta o contrato com o martelo: assinado pelo avô dele, mil e duzentos de prata, três por mês. "Meu avô forjou para os Mok, meu pai também. Vou morrer devendo", diz. "Antes disso, quero fazer uma lâmina que não seja de ninguém."';
        },
      },
      {
        texto: 'Abater 25 de prata da dívida dele',
        disponivel: (s) => s.prata >= 25,
        exige: '25 de prata.',
        efeito(s) {
          s.prata -= 25;
          afeicao(s, 'gi-tae', 3);
          marcar(s, 'conheceu-gi-tae');
          marcar(s, 'abateu-a-divida');
          return 'Gi-tae olha a prata por um bom tempo. Depois vai com você até a casa de contas, e o escrivão risca oito meses do contrato. "Não pedi isso", ele resmunga, e volta para a bigorna batendo mais forte do que antes.';
        },
      },
    ],
  },
  {
    id: 'cheolsan-o-ferro-da-dezessete',
    regiao: 'cheolsan',
    titulo: 'O ferro da galeria dezessete',
    condicao: (s) => tem(s, 'conheceu-gi-tae'),
    texto: (s) =>
      'Ban Gi-tae chama você para perto da bigorna e fala baixo. Para a última lâmina, ele não quer o ferro da balança: quer o da galeria dezessete, fechada desde que os vermes desceram do teto. "Lá embaixo o ferro ainda é preto de verdade. E o que não passa pela balança não tem dono."' +
      (tem(s, 'ferro-com-veio-roxo') ? ' Os olhos dele param no lingote de veio roxo da sua bolsa.' : ''),
    opcoes: [
      {
        texto: 'Descer à galeria dezessete (os vermes matam)',
        efeito(s) {
          marcar(s, 'ferro-para-gi-tae');
          marcar(s, 'desceu-a-dezessete');
          afeicao(s, 'gi-tae', 3);
          if (teste(s, ['corpo', 'mente'], 12)) {
            atributo(s, 'corpo', 0.5);
            passar(s, 1);
            return 'Você desce de lado entre escoras podres e enche o saco com seis pedras de ferro negro, ouvindo o teto respirar. Sobe sem acordar nada. Gi-tae pesa as pedras na palma, uma por uma, e fica muito tempo sem dizer nada.';
          }
          iniciarCombate(s, 'verme-galeria', Math.max(2, s.reino), 'A sexta pedra sai da parede, e a parede vem junto. Um verme da grossura de um barril se desenrola do teto, com a limalha brilhando na pele.');
          return 'O saco já está cheio quando a luz da lanterna começa a tremer. Não é a sua mão.';
        },
      },
      {
        texto: 'Comprar o ferro na balança dos Mok',
        disponivel: (s) => s.prata >= 40,
        exige: '40 de prata.',
        efeito(s) {
          s.prata -= 40;
          afeicao(s, 'gi-tae', -1);
          marcar(s, 'ferro-para-gi-tae');
          marcar(s, 'ferro-da-balanca');
          return 'O pesador anota o lote com o selo verde dos Mok, e você leva quarenta de prata em ferro até a forja. Gi-tae aceita sem olhar para o selo. "Serve", diz. "Mas o que passa na balança, eles anotam."';
        },
      },
      {
        texto: 'Entregar o lingote de veio roxo',
        disponivel: (s) => tem(s, 'ferro-com-veio-roxo'),
        exige: 'Ter o lingote de Gil Chang-ho.',
        efeito(s) {
          afeicao(s, 'gi-tae', 2);
          marcar(s, 'ferro-para-gi-tae');
          marcar(s, 'lamina-de-veio-roxo');
          return 'Gi-tae vira o lingote contra o fogo, e o fio roxo acende como brasa soprada. "Isto nunca passou por balança nenhuma", diz, meio rindo, meio tossindo. "Vai dar uma lâmina com fome. Você sabe disso, não sabe?"';
        },
      },
      {
        texto: 'Dizer que não arrisca a vida por uma espada',
        efeito(s) {
          afeicao(s, 'gi-tae', -3);
          atributo(s, 'mente', 0.4);
          return 'Gi-tae dá de ombros e volta ao martelo. "Ninguém arrisca", diz. "Por isso as lâminas boas são dos Mok." Nos dias seguintes, ele responde aos seus cumprimentos com a cabeça e mais nada.';
        },
      },
    ],
  },
  {
    id: 'cheolsan-a-ultima-lamina',
    regiao: 'cheolsan',
    titulo: 'A última lâmina de Gi-tae',
    condicao: (s) => tem(s, 'ferro-para-gi-tae'),
    texto: (s) =>
      'Por três semanas a forja trabalha para uma peça só. Gi-tae dobra o ferro dezenove vezes e você bate o malho grande até os ombros travarem, porque ele já não aguenta. A lâmina sai negra e reta.' +
      (tem(s, 'lamina-de-veio-roxo')
        ? ' Pelo fio corre uma linha roxa que acende quando alguém respira perto.'
        : tem(s, 'ferro-da-balanca')
          ? ' Na porta, um capataz anota quem entra e quem sai.'
          : '') +
      (giTae(s) >= 5
        ? ' Ele a estende pelo cabo: "É sua. Ou vende à Lâmina Serena, e eu morro sem dever aos Mok."'
        : ' "Vou vender à Lâmina Serena e morrer sem dever aos Mok", ele diz, "a não ser que você tenha ideia melhor."'),
    opcoes: [
      {
        texto: 'Ficar com a lâmina',
        disponivel: (s) => giTae(s) >= 5,
        exige: 'Gi-tae confiar em você (afeição 5).',
        efeito(s) {
          passar(s, 3);
          ferir(s, tem(s, 'segurou-a-tenaz') ? 3 : 7);
          afeicao(s, 'gi-tae', 2);
          marcar(s, 'ficou-com-a-lamina');
          s.agenda.push({ ano: ano(s) + 4, id: 'cheolsan-a-forja-sem-o-mestre' });
          if (tem(s, 'ferro-da-balanca')) {
            atributo(s, 'corpo', 0.5);
            iniciarCombate(s, 'capataz-mina', Math.max(1, s.reino), 'Mun Dae-sik espera na saída da caverna com o recibo da balança. "Ferro dos Mok, lâmina dos Mok", diz, e estende a mão livre.');
            return 'Gi-tae prende o cabo com couro novo e avisa que o recibo da balança tem o seu nome. Na boca da caverna, alguém já espera por você.';
          }
          if (tem(s, 'lamina-de-veio-roxo')) {
            atributo(s, 'corpo', 1);
            atributo(s, 'fluxo', 0.5);
            const c = corromper(s, 4);
            return `A lâmina bebe um pouco do seu Qi a cada treino e devolve em força no braço. O que ela bebe não volta. Gi-tae olha a linha roxa acender na sua mão e não comenta. (Corrupção +${c}.)`;
          }
          atributo(s, 'corpo', 1);
          return 'Gi-tae enrola o cabo em couro na medida da sua mão. O ferro da dezessete pesa diferente de qualquer outro: o braço aprende a segurar o golpe no fim, e não no meio, e o corpo inteiro se ajeita em volta dessa lição.';
        },
      },
      {
        texto: 'Vender a lâmina à Lâmina Serena e quitar a dívida',
        efeito(s) {
          passar(s, 3);
          ferir(s, tem(s, 'segurou-a-tenaz') ? 2 : 5);
          afeicao(s, 'gi-tae', 8);
          reputacao(s, 'cheolsan', 6);
          reputacao(s, 'ohak', 3);
          marcar(s, 'quitou-gi-tae');
          s.agenda.push({ ano: ano(s) + 4, id: 'cheolsan-a-forja-sem-o-mestre' });
          const pago = tem(s, 'lamina-de-veio-roxo')
            ? 'Hwang Seon-hwa, da Lâmina Serena, franze a testa para a linha roxa e paga duzentos e cinquenta de prata.'
            : 'Hwang Seon-hwa, da Lâmina Serena, paga trezentos de prata sem barganhar.';
          let resto: string;
          if (tem(s, 'ferro-da-balanca')) {
            resto = ' O escrivão vê o selo verde no recibo do ferro e cobra a taxa dos Mok sobre a peça. Não sobra uma moeda, mas o contrato fecha.';
          } else if (tem(s, 'lamina-de-veio-roxo')) {
            resto = ' Não sobra uma moeda, mas o contrato fecha.';
          } else if (tem(s, 'abateu-a-divida')) {
            s.prata += 30;
            resto = ' Como você já tinha abatido oito meses, sobram trinta de prata, e ele faz questão de que fiquem com você.';
          } else {
            s.prata += 10;
            resto = ' Sobram dez de prata, que ele empurra para a sua mão.';
          }
          return `${pago} O escrivão risca o contrato da parede da forja, e Gi-tae o queima na própria fornalha.${resto}`;
        },
      },
      {
        texto: 'Pedir que ele a pendure na parede, sem dono',
        efeito(s) {
          passar(s, 3);
          ferir(s, tem(s, 'segurou-a-tenaz') ? 2 : 5);
          afeicao(s, 'gi-tae', 5);
          atributo(s, 'mente', 0.8);
          marcar(s, 'lamina-sem-dono');
          s.agenda.push({ ano: ano(s) + 4, id: 'cheolsan-a-forja-sem-o-mestre' });
          return 'Gi-tae pendura a lâmina no cravo ao lado do contrato. "Nem dos Mok, nem sua, nem de Ohak", diz, e ri pela primeira vez desde que você o conhece. Das três semanas de malho, fica o compasso das dezenove dobras, que você ainda conta quando respira.';
        },
      },
    ],
  },
  {
    id: 'cheolsan-a-forja-sem-o-mestre',
    regiao: 'cheolsan',
    soAgenda: true,
    titulo: 'A forja sem o mestre',
    texto: (s) =>
      'Ban Gi-tae morreu no inverno, de pé diante da bigorna, segundo os aprendizes. Quem cuida da forja grande agora é a sobrinha-neta dele, Ban So-eun, de dezesseis anos e antebraços já marcados de queimadura.' +
      (tem(s, 'quitou-gi-tae')
        ? ' Ela não deve nada aos Mok: o contrato do tio-avô virou cinza na fornalha, e ela quer conhecer quem pagou.'
        : tem(s, 'ficou-com-a-lamina')
          ? ' O escrivão passou a dívida do velho para o nome dela, e ela pede para ver a lâmina que ficou com você.'
          : ' A lâmina sem dono continua no cravo, e o escrivão passou a dívida do velho para o nome dela.'),
    opcoes: [
      {
        texto: 'Ensinar a ela o compasso das dezenove dobras',
        efeito(s) {
          passar(s, 2);
          reputacao(s, 'cheolsan', 5);
          atributo(s, 'mente', 0.5);
          return 'Por duas semanas, você conta as dobras em voz alta enquanto So-eun bate. Na décima nona ela erra e recomeça sem reclamar. No fim do mês, a forja grande volta a entregar peças com a marca do velho no talão.';
        },
      },
      {
        texto: 'Dar trinta de prata para a forja',
        disponivel: (s) => s.prata >= 30,
        exige: '30 de prata.',
        efeito(s) {
          s.prata -= 30;
          reputacao(s, 'cheolsan', 4);
          if (tem(s, 'quitou-gi-tae')) {
            return 'So-eun compra carvão bom para o ano inteiro, sem passar pelo armazém dos Mok. Na primeira fornada, grava um traço a mais no talão de cada peça e não explica a ninguém o que quer dizer.';
          }
          return 'So-eun leva a prata ao escrivão no mesmo dia, e ele risca dez meses do contrato novo. Ela volta para a forja com a folha na mão, contando nos dedos quantos anos ainda faltam.';
        },
      },
      {
        texto: 'Devolver a lâmina de Gi-tae à forja',
        disponivel: (s) => tem(s, 'ficou-com-a-lamina'),
        exige: 'Ter ficado com a lâmina.',
        efeito(s) {
          atributo(s, 'corpo', -0.5);
          reputacao(s, 'cheolsan', 8);
          return 'So-eun pendura a lâmina no cravo onde ficava o contrato do tio-avô. Seu braço estranha a falta do peso por um mês inteiro. Os mineiros passam a tocar o cabo antes de descer, e nenhum capataz tem coragem de tirá-la de lá.';
        },
      },
      {
        texto: 'Visitar o túmulo dele, atrás das forjas',
        disponivel: (s) => !tem(s, 'ficou-com-a-lamina'),
        exige: 'Não ter ficado com a lâmina.',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'presenca', 0.5);
          return 'O túmulo fica atrás das forjas, onde o chão nunca esfria. Alguém enterrou com ele uma tenaz e um prego de ferradura. Você passa a tarde limpando a fuligem da pedra, e So-eun traz uma tigela de arroz para cada um.';
        },
      },
    ],
  },

  // ——— Consequências que voltam ———
  {
    id: 'cheolsan-a-conta-queimada',
    regiao: 'cheolsan',
    soAgenda: true,
    titulo: 'A conta que não queimou',
    condicao: (s) => tem(s, 'queimou-os-contratos'),
    texto: () =>
      'Três anos depois do incêndio, Mok Gyeong-su, primo da herdeira, desce de uma carroça na casa de contas com uma arca nova. Dentro, cópias de todos os contratos, passadas a limpo em Yeonseong, e uma folha a mais: o preço do baú, do cedro e da lamparina, em seu nome. Os mineiros param na porta para ouvir.',
    opcoes: [
      {
        texto: 'Pagar a conta do baú',
        disponivel: (s) => s.prata >= 50,
        exige: '50 de prata.',
        efeito(s) {
          marcar(s, 'pagou-a-conta-do-bau');
          s.prata -= 50;
          afeicao(s, 'harin', 2);
          reputacao(s, 'cheolsan', -3);
          return 'Você paga cinquenta de prata na frente de todos, e Gyeong-su escreve o recibo com letra bonita. Os mineiros entendem o recado: se quem queimou pagou, as cópias valem. Eles voltam ao poço sem dizer nada.';
        },
      },
      {
        texto: 'Queimar a arca nova também',
        efeito(s) {
          reputacao(s, 'cheolsan', 6);
          afeicao(s, 'harin', -4);
          iniciarCombate(s, 'capataz-mina', Math.max(1, s.reino), 'Desta vez os Mok trouxeram quem saiba apagar fogo. O capataz da carroça joga um balde na arca e vem para cima de você com o balde ainda na mão.');
          return 'Você pega a lamparina da mesa antes que alguém pense em segurá-la.';
        },
      },
      {
        texto: 'Pedir aos mineiros que neguem as assinaturas',
        efeito(s) {
          marcar(s, 'mandou-negar-as-assinaturas');
          if (teste(s, ['presenca', 'mente'], 12)) {
            reputacao(s, 'cheolsan', 8);
            afeicao(s, 'harin', -4);
            return 'Um por um, sessenta mineiros dizem a Gyeong-su que nunca viram aquele papel. Cópia sem polegar não vale nada diante do magistrado. O primo da herdeira fecha a arca e volta para Yeonseong com quatrocentas folhas que ninguém assinou.';
          }
          reputacao(s, 'cheolsan', -4);
          ferir(s, 5);
          return 'Os mineiros olham para o chão. Quem nega a assinatura perde o turno, e quem perde o turno não come. Gyeong-su agradece a sua paciência e manda um capataz acompanhar você até a estrada, com o cotovelo nas suas costelas.';
        },
      },
    ],
  },
  {
    id: 'cheolsan-o-ferro-que-voltou',
    regiao: 'cheolsan',
    soAgenda: true,
    titulo: 'O ferro que voltou',
    condicao: (s) => tem(s, 'ferro-para-a-lamina') || tem(s, 'ferro-para-o-vento'),
    texto: (s) =>
      tem(s, 'ferro-para-a-lamina')
        ? 'Hwang Seon-hwa volta à balança com uma cicatriz nova no queixo e uma espada partida ao meio. "Esta aguentou uma besta das Margens onde outras três quebraram", diz. "Ohak quer mais sessenta. E quer que você escolha o ferro."'
        : 'Um cavaleiro do Sétimo Vento chega à balança com uma lança sem ponta e a crina do cavalo cortada em luto. "As lanças daquele lote não entortaram perto das pedras de ímã. As dos outros lotes, sim", diz. "O conselho mandou trazer isto a quem pesou."',
    opcoes: [
      {
        texto: 'Escolher o ferro da nova encomenda, lingote a lingote',
        efeito(s) {
          passar(s, 2);
          atributo(s, 'mente', 0.8);
          reputacao(s, tem(s, 'ferro-para-a-lamina') ? 'ohak' : 'estepe', 4);
          return 'Duas semanas na balança, batendo cada lingote com um martelinho e ouvindo o som. Os de veio torto soam abafados, como panela rachada. Você separa trinta e oito bons de cento e dez, e o comprador leva só esses.';
        },
      },
      {
        texto: 'Cobrar comissão pela escolha',
        efeito(s) {
          s.prata += 40;
          reputacao(s, tem(s, 'ferro-para-a-lamina') ? 'ohak' : 'estepe', -2);
          return 'Quarenta de prata, pagos antes de você tocar no primeiro lingote. O comprador paga e não reclama, mas guarda o recibo com um cuidado de quem pretende mostrá-lo a alguém.';
        },
      },
      {
        texto: 'Mostrar a peça partida aos ferreiros da forja',
        efeito(s) {
          reputacao(s, 'cheolsan', 4);
          atributo(s, 'presenca', 0.5);
          return 'Os ferreiros passam a peça de mão em mão até acharem a dobra onde ela cedeu: a sétima, feita com pressa. Naquela noite, a forja inteira refaz a sétima dobra de cada peça da semana, e o nome de quem trouxe a peça corre pela fila do turno.';
        },
      },
    ],
  },

  // ——— Ecos de marcas antigas ———
  {
    id: 'cheolsan-eco-quem-bateu-a-lanca',
    regiao: 'cheolsan',
    titulo: 'Quem bateu a lança',
    condicao: (s) => faz(s, 'apoiou-o-khan', 2) && !tem(s, 'traiu-o-vento'),
    texto: () =>
      'Na balança, um cavaleiro do Sétimo Vento, Bae Un-gil, espera de mãos amarradas, com o cavalo preso ao poste dos Mok. O ferro das lanças da última carga foi comprado fiado, e os Mok seguram o homem até alguém pagar. Ele reconhece você da fogueira do conselho. "Você bateu a lança mais alto que eu. Agora bate a bolsa."',
    opcoes: [
      {
        texto: 'Pagar parte do fiado e soltar Bae Un-gil',
        disponivel: (s) => s.prata >= 35,
        exige: '35 de prata.',
        efeito(s) {
          s.prata -= 35;
          afeicao(s, 'khan', 3);
          reputacao(s, 'estepe', 5);
          return 'O escrivão aceita trinta e cinco de prata e solta as cordas, mas não o cavalo: falta o resto. Un-gil beija a própria mão, encosta na sua testa, o juramento da estepe, e parte a pé pela estrada do norte.';
        },
      },
      {
        texto: 'Cortar as cordas e enfrentar o capataz',
        efeito(s) {
          reputacao(s, 'estepe', 4);
          reputacao(s, 'cheolsan', -2);
          iniciarCombate(s, 'capataz-mina', Math.max(1, s.reino), 'Mun Dae-sik vê a corda cortada no chão e sorri com a boca torta. "O Vento sempre manda alguém pagar com o braço."');
          return 'Un-gil pula no cavalo sem sela e some na estrada da estepe antes do primeiro golpe.';
        },
      },
      {
        texto: 'Dizer que a gritaria acabou naquela noite',
        efeito(s) {
          atributo(s, 'mente', 0.6);
          afeicao(s, 'khan', -3);
          reputacao(s, 'estepe', -3);
          return 'Un-gil para de olhar para você. Os Mok o põem para empurrar vagonete até pagar o ferro, e na volta do turno ele passa ao seu lado como quem passa por uma escora.';
        },
      },
    ],
  },
  {
    id: 'cheolsan-eco-a-conta-dos-cavalos',
    regiao: 'cheolsan',
    titulo: 'A conta dos cavalos',
    condicao: (s) => faz(s, 'contou-os-cavalos', 2),
    texto: () =>
      'Jeon Mu-gyeom, escrivão da casa de contas, sabe que você contou os cavalos do Vento na noite do conselho, e não diz como sabe. Os Mok querem decidir quanto ferro vender fiado ao khan, e para isso precisam saber quantas lanças ainda têm cavalo embaixo. Ele põe uma bolsa em cima da mesa.',
    opcoes: [
      {
        texto: 'Vender os números ao escrivão',
        efeito(s) {
          s.prata += 40;
          reputacao(s, 'estepe', -5);
          afeicao(s, 'khan', -3);
          afeicao(s, 'harin', 2);
          return 'Você repete de cor: cento e oitenta inteiros, oitenta magros, quarenta mancos. Mu-gyeom anota, confere a soma e empurra a bolsa com quarenta de prata. Na semana seguinte, os Mok cortam pela metade o fiado do Vento.';
        },
      },
      {
        texto: 'Inventar números maiores e levar a bolsa',
        efeito(s) {
          if (teste(s, ['mente', 'presenca'], 11)) {
            s.prata += 40;
            atributo(s, 'mente', 0.6);
            reputacao(s, 'estepe', 2);
            return 'Você descreve cento e vinte cavalos que não existem, com mancha, idade e dono. Mu-gyeom paga quarenta de prata, e os Mok mantêm o fiado do khan. Na estepe, ninguém sabe a quem deve o ferro deste ano.';
          }
          afeicao(s, 'harin', -4);
          reputacao(s, 'yeonseong', -3);
          return 'Mu-gyeom compara os seus números com os de um espião que passou pelo acampamento um mês depois do conselho, e fecha a bolsa. "A herdeira gosta de saber quem mente para ela", diz, e anota seu nome.';
        },
      },
      {
        texto: 'Propor comprar os cavalos mancos para os vagonetes',
        efeito(s) {
          passar(s, 4);
          reputacao(s, 'estepe', 3);
          reputacao(s, 'cheolsan', 3);
          return 'Mu-gyeom gosta mais da ideia do que da bolsa. Você leva quatro semanas entre a estepe e a mina e volta com trinta e oito cavalos mancos, que puxam vagonete melhor do que carregam lança. O Vento recebe prata, e a vila ganha tração.';
        },
      },
    ],
  },
  {
    id: 'cheolsan-eco-o-arroz-no-portao',
    regiao: 'cheolsan',
    titulo: 'O arroz parado no portão',
    condicao: (s) => faz(s, 'conhece-o-fornecedor', 2),
    texto: () =>
      'Cho Gwang-pil, o fornecedor de arroz que a avó do armazém apresentou a você em Yeonseong, está parado no portão de Cheolsan com seis carroças. O capataz não deixa entrar: os mineiros só compram no armazém dos Mok, pelo triplo, anotado na dívida. "Vendo pelo preço de Yeonseong", diz Gwang-pil. "Se alguém me ajudar a passar."',
    opcoes: [
      {
        texto: 'Descarregar o arroz de noite, pelos fundos da vila',
        efeito(s) {
          passar(s, 1);
          reputacao(s, 'cheolsan', 6);
          afeicao(s, 'harin', -3);
          return 'Vocês descarregam as seis carroças em três noites, saco por saco, pela trilha das lavadeiras. As famílias do poço três comem arroz branco a preço de Yeonseong por um mês, e o armazém dos Mok fica com o estoque parado.';
        },
      },
      {
        texto: 'Pagar dez de prata de pedágio ao capataz',
        disponivel: (s) => s.prata >= 10,
        exige: '10 de prata.',
        efeito(s) {
          s.prata -= 10;
          reputacao(s, 'cheolsan', 3);
          reputacao(s, 'yeonseong', 2);
          return 'Mun Dae-sik embolsa as dez moedas e vai contar vagonetes do outro lado da vila. Gwang-pil vende tudo na praça em dois dias e, de volta a Yeonseong, conta a quem quiser ouvir quem abriu o portão.';
        },
      },
      {
        texto: 'Mandar Gwang-pil vender ao armazém dos Mok',
        efeito(s) {
          s.prata += 20;
          reputacao(s, 'cheolsan', -3);
          return 'O armazém compra tudo pela metade do preço para revender pelo triplo. Gwang-pil paga vinte de prata pela intermediação e vai embora sem conversa. Na fila do armazém, os mineiros pagam o arroz dele com mais um mês de dívida.';
        },
      },
    ],
  },
  {
    id: 'cheolsan-eco-o-po-do-veio',
    regiao: 'cheolsan',
    titulo: 'O pó do veio roxo',
    condicao: (s) => faz(s, 'guiou-os-mok-ao-veio', 2),
    texto: () =>
      'Numa forja pequena, longe da grande, dois ferreiros misturam pó de cristal roxo no ferro negro, de pano na boca. O cristal vem do veio das Margens, o mesmo que você mostrou aos Mok. O homem das luvas verdes, que mediu o veio com a corda de nós, aperta a sua mão como se dividissem o lucro. Um dos ferreiros ri baixinho, olhando para o fogo.',
    opcoes: [
      {
        texto: 'Aceitar o posto de vigia das remessas',
        efeito(s) {
          s.prata += 45;
          corromper(s, 4);
          afeicao(s, 'harin', 3);
          reputacao(s, 'cheolsan', -3);
          return 'Por quarenta e cinco de prata, você conta os sacos que chegam das Margens e assina cada recibo. O pó gruda na roupa e, à noite, você se pega respirando devagar demais, no ritmo do zumbido do veio.';
        },
      },
      {
        texto: 'Jogar água na fornalha e tirar os ferreiros de lá',
        efeito(s) {
          reputacao(s, 'cheolsan', 5);
          afeicao(s, 'harin', -4);
          if (tem(s, 'conheceu-gi-tae')) afeicao(s, 'gi-tae', 2);
          return 'A fornalha chia e cospe vapor roxo. Os dois ferreiros saem tossindo, e o que ria continua rindo do lado de fora. O homem das luvas verdes assiste de braços cruzados e, desta vez, não estende a mão.';
        },
      },
      {
        texto: 'Guardar um saco de pó para o seu cultivo',
        efeito(s) {
          passar(s, 1);
          corromper(s, 7);
          atributo(s, 'fluxo', 1);
          return 'Dissolvido em água quente, o pó desce como fogo frio pelos meridianos. Uma semana de meditação com ele rende o que um mês sem ele rendia. No espelho de bronze da hospedaria, o branco dos seus olhos ganhou um tom lilás.';
        },
      },
    ],
  },
];
