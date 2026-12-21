import { afeicao, atributo, corromper, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, estacao, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Evento } from './eventos';

/**
 * Lote 4.
 * - Cavaleiros do Sétimo Vento (Estepe de Ferro): arco "A Última Vitória do Khan", 4 eventos, só para cavaleiros.
 * - Cais dos Remadores: 3 eventos. Yeonseong: 3 eventos.
 */
export const EVENTOS_VENTO_CIDADE: Evento[] = [
  // ——— Sétimo Vento: A Última Vitória do Khan ———
  {
    id: 'estepe-poco-seco',
    regiao: 'estepe',
    titulo: 'O poço que secou',
    condicao: (s) => s.seita === 'setimo-vento',
    texto: () =>
      'O poço grande do acampamento, aquele que dava de beber a trezentos cavalos, amanhece com o fundo rachado como casco velho. O khan Tae Ma-seok manda chamar os cavaleiros mais novos. "A estepe seca mais a cada geração", ele diz. "Preciso de olhos que achem água antes que os cavalos comecem a morrer."',
    opcoes: [
      {
        texto: 'Seguir o rastro dos corvos até uma ravina escondida',
        efeito(s) {
          if (teste(s, ['mente', 'corpo'], 11)) {
            marcar(s, 'achou-agua');
            reputacao(s, 'estepe', 8);
            afeicao(s, 'khan', 5);
            atributo(s, 'mente', 0.8);
            passar(s, 2);
            return 'Duas semanas atrás de pássaros, e na ravina, entre dois paredões, um fio de água limpa que escorre devagar. Você volta ao acampamento com as botas molhadas e o khan, pela primeira vez, sorri com os dentes.';
          }
          marcar(s, 'falhou-em-achar-agua');
          reputacao(s, 'estepe', -2);
          ferir(s, 3);
          passar(s, 2);
          return 'Os corvos levam você a uma carcaça de cavalo, e depois a nada. Você volta com sede, o rosto queimado e a vergonha de receber a escolha e voltar de mãos vazias. Duas semanas perdidas.';
        },
      },
      {
        texto: 'Cavalgar até Yeonseong e olhar os canais da cidade',
        efeito(s) {
          marcar(s, 'espiou-yeonseong');
          atributo(s, 'mente', 0.8);
          passar(s, 3);
          return 'Três semanas de ida e volta. De longe, a cidade tem canais cheios de água parada, para lavar ruas e regar hortas. O khan escuta o seu relato em silêncio e depois diz, seco: "Água que sobra no vizinho é motivo de guerra."';
        },
      },
      {
        texto: 'Propor mudar o acampamento para o sul, antes da seca piorar',
        efeito(s) {
          marcar(s, 'propos-mudar');
          atributo(s, 'presenca', 0.8);
          afeicao(s, 'khan', -2);
          return 'Os mais velhos riem. O khan fecha o rosto: "Meu pai e o pai dele enterraram os mortos aqui." Mas, à noite, você o vê medindo a ravina seca com passos largos.';
        },
      },
    ],
  },
  {
    id: 'estepe-o-cativo-de-yeonseong',
    regiao: 'estepe',
    titulo: 'O cativo de Yeonseong',
    condicao: (s) => s.seita === 'setimo-vento' && (tem(s, 'achou-agua') || tem(s, 'falhou-em-achar-agua') || tem(s, 'espiou-yeonseong') || tem(s, 'propos-mudar')),
    texto: () =>
      'Numa tenda de pele no fundo do acampamento, dois cavaleiros vigiam um jovem de túnica verde-escura, amarrado a um poste. É um escriturário de um armazém de Yeonseong, pego no meio de uma viagem de cobrança. Ele chora sem fazer barulho, e o khan mandou que ninguém lhe desse comida até amanhã.',
    opcoes: [
      {
        texto: 'Levar uma tigela de coalhada e sentar com o rapaz',
        efeito(s) {
          marcar(s, 'alimentou-o-cativo');
          s.agenda.push({ ano: ano(s) + 4, id: 'estepe-o-escriturario-volta' });
          atributo(s, 'presenca', 0.8);
          afeicao(s, 'khan', -2);
          return 'O escriturário come com as duas mãos, sem olhar para você. Depois, fala: os armazéns de Yeonseong andam estocando grão para um inverno comprido, e os preços sobem toda semana. O khan sabe da fome do lado de lá? Você pensa nisso na volta, e na frase do khan a respeito de comida.';
        },
      },
      {
        texto: 'Interrogar o rapaz sobre as defesas da cidade',
        efeito(s) {
          marcar(s, 'interrogou-o-cativo');
          atributo(s, 'mente', 1);
          afeicao(s, 'khan', 3);
          return 'Com uma ameaça fraca e uma pergunta forte, você arranca os turnos da guarda, o número de besteiros no portão leste e o nome do capitão. O khan ouve tudo sem elogiar, e anota numa pele de cabra.';
        },
      },
      {
        texto: 'Cortar as cordas do rapaz e deixá-lo fugir na madrugada',
        efeito(s) {
          marcar(s, 'soltou-o-cativo');
          s.agenda.push({ ano: ano(s) + 4, id: 'estepe-o-escriturario-volta' });
          reputacao(s, 'estepe', -6);
          reputacao(s, 'yeonseong', 4);
          return 'Você corta as cordas de couro com a faca e aponta uma estrela. O rapaz corre sem se virar. De manhã, os cavaleiros de guarda juram que dormiram, e ninguém no acampamento acredita neles.';
        },
      },
    ],
  },
  {
    id: 'estepe-conselho-do-khan',
    regiao: 'estepe',
    titulo: 'O conselho da última vitória',
    condicao: (s) => s.seita === 'setimo-vento' && s.reino >= 1 && (tem(s, 'alimentou-o-cativo') || tem(s, 'interrogou-o-cativo') || tem(s, 'soltou-o-cativo')),
    texto: () =>
      'À luz da fogueira central, Tae Ma-seok enfia a lança no chão. "Estou velho. Tenho uma última carga em mim e quero que ela valha. Descemos sobre Yeonseong no ano que vem, antes que a seca nos mate, e tomamos o que a estepe merece." Os cavaleiros batem as lanças no chão, e o som corre como trovão.',
    opcoes: [
      {
        texto: 'Bater a lança no chão e gritar com os outros',
        efeito(s) {
          marcar(s, 'apoiou-o-khan');
          reputacao(s, 'estepe', 6);
          afeicao(s, 'khan', 5);
          atributo(s, 'corpo', 0.8);
          s.agenda.push({ ano: ano(s) + 1, id: 'estepe-a-ultima-carga' });
          return 'O grito sai da garganta e do estômago. Quando o som acaba, você sente a lança vibrar na mão por mais tempo do que devia.';
        },
      },
      {
        texto: 'Pedir ao khan uma embaixada de paz antes da carga',
        efeito(s) {
          marcar(s, 'pediu-a-paz');
          atributo(s, 'presenca', 1);
          afeicao(s, 'khan', -1);
          s.agenda.push({ ano: ano(s) + 1, id: 'estepe-a-ultima-carga' });
          return 'O khan olha você por muito tempo. "Pelo menos alguém tem a coragem de pedir", ele diz. Depois, devagar: "Peça ao vento, então. Ele sempre foi surdo."';
        },
      },
      {
        texto: 'Calar e contar quantos cavalos ainda estão em condição de carga',
        efeito(s) {
          marcar(s, 'contou-os-cavalos');
          atributo(s, 'mente', 1);
          s.agenda.push({ ano: ano(s) + 1, id: 'estepe-a-ultima-carga' });
          return 'Você caminha entre as estacas durante a madrugada e anota: cento e oitenta cavalos inteiros, oitenta magros, quarenta mancos. Trezentos, e só os primeiros aguentam uma carga longa.';
        },
      },
    ],
  },
  {
    id: 'estepe-a-ultima-carga',
    regiao: 'estepe',
    soAgenda: true,
    titulo: 'A última carga',
    condicao: (s) => s.seita === 'setimo-vento',
    texto: (s) =>
      (estacao(s) === 'Inverno' ? 'A neve fechou as estradas. ' : 'Os cavaleiros descem antes da neve, com o khan apressado. ') +
      (tem(s, 'interrogou-o-cativo') ? 'O capitão do portão leste, que você conhece pelo nome, espera lá embaixo. ' : tem(s, 'soltou-o-cativo') ? 'Nas ameias, um rapaz de túnica verde-escura olha a colina e parece reconhecer você. ' : '') +
      'Trezentas lanças em fila na crista de uma colina, os cavalos soprando vapor, e abaixo a muralha de Yeonseong brilhando sob a luz de lamparinas. Tae Ma-seok ergue a lança sem uma palavra. Todos esperam que você escolha de que lado do galope vai estar.',
    opcoes: [
      {
        texto: 'Cavalgar na primeira linha, ao lado do khan',
        efeito(s) {
          marcar(s, 'na-primeira-linha');
          reputacao(s, 'estepe', 10);
          reputacao(s, 'yeonseong', -8);
          afeicao(s, 'khan', 6);
          iniciarCombate(s, 'cavaleiro-ferro', Math.max(2, s.reino), 'Uma patrulha de cavaleiros mercenários a soldo dos Mok sai do portão leste e vem ao encontro da carga. O primeiro a chegar até você tem a armadura rachada de uma batalha anterior e o olhar de quem não vai recuar.');
          return 'O galope sacode a terra e a neve. Na frente, a lança do khan brilha como uma estrela. Ao seu lado, o ar vira ferro: a patrulha chega.';
        },
      },
      {
        texto: 'Ficar na retaguarda e proteger as famílias no acampamento de apoio',
        efeito(s) {
          marcar(s, 'ficou-na-retaguarda');
          reputacao(s, 'estepe', 2);
          atributo(s, 'presenca', 0.8);
          atributo(s, 'corpo', 0.5);
          return 'Ao amanhecer, vê voltarem metade dos cavaleiros e a lança do khan no braço de outro. Há velhas, crianças e cavalos magros ao seu redor, e ninguém pede consolo. Pedem apenas que você fique de pé até o sol nascer.';
        },
      },
      {
        texto: 'Galopar na frente e avisar o portão de Yeonseong (você perde a marca do vento)',
        efeito(s) {
          s.seita = null;
          marcar(s, 'traiu-o-vento');
          reputacao(s, 'estepe', -20);
          reputacao(s, 'yeonseong', 12);
          s.prata += 50;
          afeicao(s, 'khan', -20);
          return 'Você corta a colina no escuro, de rédea solta, e grita o aviso até o portão abrir. Quando os besteiros se alinham nas ameias, a carga já está perto demais para ser desfeita. Um capitão joga uma bolsa de cinquenta de prata aos seus pés. O khan, de longe, corta o seu nome da fogueira: você já não é do Vento.';
        },
      },
    ],
  },

  // ——— Cais dos Remadores ———
  {
    id: 'cais-barcaca-de-peixe-roxo',
    regiao: 'cais',
    titulo: 'A barcaça do peixe roxo',
    texto: () =>
      'Uma barcaça atraca no fim do cais, e no fundo dela, em barris abertos, nadam peixes que brilham roxo de dentro para fora. O barqueiro grita preços para quem quiser: "Pescados na foz do rio desviado! Dão febre a quem come, mas também uma noite de força!"',
    opcoes: [
      {
        texto: 'Comprar um peixe e comê-lo cru, ali mesmo',
        disponivel: (s) => s.prata >= 8,
        exige: '8 de prata.',
        efeito(s) {
          s.prata -= 8;
          corromper(s, 4);
          s.saude = Math.min(s.saudeMax, s.saude + 12);
          return `A carne queima de um jeito frio e, durante uma noite inteira, você nem pensa em dormir. De manhã, o corpo está leve, mas a pele ficou com um brilho que não devia. A corrupção, aos poucos, tomou conta de você.`;
        },
      },
      {
        texto: 'Alertar os carregadores sobre a febre antes que comam',
        efeito(s) {
          reputacao(s, 'cais', 4);
          atributo(s, 'presenca', 0.6);
          return 'Uma roda de carregadores se forma ao seu redor, desconfiada, até Pyo mandar jogar os barris no rio com um gesto da bengala. O barqueiro nunca mais atraca ali.';
        },
      },
      {
        texto: 'Revender os peixes aos febris de Yeonseong, mais caro',
        disponivel: (s) => s.prata >= 12,
        exige: '12 de prata.',
        efeito(s) {
          s.prata += 37 - 12; // paga 12, revende por 37
          reputacao(s, 'cais', -4);
          marcar(s, 'vendeu-peixe-roxo');
          return 'Você compra por doze, revende por trinta e sete, e antes de a noite acabar já sabe de duas famílias que não vão ver o fim da semana.';
        },
      },
    ],
  },
  {
    id: 'cais-menino-informante',
    regiao: 'cais',
    titulo: 'O menino que sabe de tudo',
    texto: () =>
      'Um menino de uns nove anos, descalço e de olhos espertos demais, senta ao seu lado nas tábuas do cais e começa a contar, sem ser perguntado, quem desceu de qual barco, quem pagou quanto e quem não pagou. Ele cobra uma moeda por informação e duas por silêncio.',
    opcoes: [
      {
        texto: 'Pagar por uma informação e ouvir com atenção',
        disponivel: (s) => s.prata >= 1,
        exige: '1 de prata.',
        efeito(s) {
          s.prata -= 1;
          atributo(s, 'mente', 0.6);
          marcar(s, 'pagou-o-menino');
          s.agenda.push({ ano: ano(s) + 4, id: 'cais-o-menino-cresceu' });
          return 'Por uma moeda, você fica sabendo de uma troca de carga no armazém dezessete e de um barqueiro que anda devendo ao Clã Mok. O menino anota seu rosto com satisfação.';
        },
      },
      {
        texto: 'Oferecer a ele uma refeição quente em vez de moeda',
        disponivel: (s) => s.prata >= 2,
        exige: '2 de prata.',
        efeito(s) {
          s.prata -= 2;
          reputacao(s, 'cais', 3);
          marcar(s, 'alimentou-o-menino');
          s.agenda.push({ ano: ano(s) + 4, id: 'cais-o-menino-cresceu' });
          return 'Ele come em silêncio, protegendo a tigela com o braço. Quando termina, diz só: "Vou me lembrar." Você acredita, porque o cais inteiro guarda o que ele diz.';
        },
      },
      {
        texto: 'Mandar o menino embora e vigiar a bolsa',
        efeito(s) {
          reputacao(s, 'cais', -3);
          marcar(s, 'enxotou-o-menino');
          s.agenda.push({ ano: ano(s) + 4, id: 'cais-o-menino-cresceu' });
          return 'O menino dá de ombros, sem ressentimento, e vai oferecer o serviço a outro. Duas tábuas adiante, ele fala a um carregador e aponta para você com o queixo.';
        },
      },
    ],
  },
  {
    id: 'cais-corda-das-barcacas',
    regiao: 'cais',
    titulo: 'A corda que arrebentou',
    texto: () =>
      'Durante a descarga, a corda que prende uma barcaça cheia de grãos arrebenta no meio e a embarcação começa a deslizar para a corrente. Seis carregadores correm pelas tábuas, e nenhum deles parece perto o bastante. Os grãos valem o salário de um ano de toda a Irmandade.',
    opcoes: [
      {
        texto: 'Pular na barcaça e segurar o leme à força',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 12)) {
            reputacao(s, 'cais', 8);
            s.prata += 20;
            atributo(s, 'corpo', 0.7);
            return 'O leme quase arranca seu ombro, mas a barcaça roda devagar e encosta no cais de lado. Os carregadores gritam o seu nome, e a Irmandade manda vinte de prata pelo grão salvo.';
          }
          ferir(s, 8);
          reputacao(s, 'cais', 3);
          return 'O leme bate no seu peito e joga você na água. Você nada de volta enquanto os carregadores, atrasados, laçam a barcaça pela popa, e o seu esforço fica entre o riso e o respeito.';
        },
      },
      {
        texto: 'Laçar a barcaça por cima, da beira do cais',
        efeito(s) {
          atributo(s, 'mente', 0.7);
          reputacao(s, 'cais', 4);
          s.prata += 6;
          return 'Duas voltas de corda num poste, um laço firme na proa, e a barcaça para como um boi cansado. Pagam seis moedas pelo trabalho e um copo de aguardente pela esperteza.';
        },
      },
      {
        texto: 'Deixar para lá e aproveitar a confusão no armazém vizinho',
        efeito(s) {
          s.prata += 18;
          reputacao(s, 'cais', -8);
          marcar(s, 'roubou-na-confusao');
          return 'Com todos os olhos na barcaça, o armazém vizinho esquece de vigiar um caixote. Você sai com dezoito moedas e o rosto de quem não viu nada. Pyo viu tudo, e nunca fala antes da hora.';
        },
      },
    ],
  },

  // ——— Yeonseong ———
  {
    id: 'yeonseong-casa-de-cha-dos-mok',
    regiao: 'yeonseong',
    titulo: 'A casa de chá dos Mok',
    texto: () =>
      'Mok Ha-rin convida você a uma casa de chá discreta, no segundo andar de um armazém da família. A mesa é pequena, o chá é bom e as paredes têm ouvidos. "Preciso de alguém de fora da família", ela diz, mexendo a xícara com um dedo. "Alguém que diga a verdade sem ser pago por ela."',
    opcoes: [
      {
        texto: 'Aceitar o encargo e ouvir o que ela pede',
        efeito(s) {
          afeicao(s, 'harin', 4);
          marcar(s, 'trabalha-para-harin');
          atributo(s, 'presenca', 0.8);
          passar(s, 1);
          return 'Ela quer que alguém confira, sem avisar ninguém, os livros de um tio que anda comprando mais Qi selvagem engarrafado do que o clã consegue vender. É uma tarefa feia e perigosa, e você aceita.';
        },
      },
      {
        texto: 'Perguntar quanto isso vale, sem rodeios',
        efeito(s) {
          s.prata += 30;
          afeicao(s, 'harin', 1);
          return 'Harin sorri pela primeira vez. "Trinta de prata, por conversar comigo hoje. Se me servir bem, o resto vem com o tempo." O chá esfria enquanto vocês trocam preços sem nenhuma pressa.';
        },
      },
      {
        texto: 'Recusar com educação e deixar o chá intocado',
        efeito(s) {
          afeicao(s, 'harin', -2);
          return 'Você agradece, não bebe e sai. Do lado de fora, a herdeira Mok fica olhando o seu rastro como quem anota uma conta que não fechou.';
        },
      },
    ],
  },
  {
    id: 'yeonseong-leitura-das-contas',
    regiao: 'yeonseong',
    titulo: 'As contas do tio',
    condicao: (s) => tem(s, 'trabalha-para-harin'),
    texto: () =>
      'Uma noite sem lua, você entra no escritório do tio de Mok Ha-rin pela janela dos fundos. As estantes guardam livros de contas com capas idênticas, e todos cheiram a tinta nova. Na mesa, uma lamparina ainda quente.',
    opcoes: [
      {
        texto: 'Copiar à mão os livros mais recentes',
        efeito(s) {
          atributo(s, 'mente', 1);
          marcar(s, 'copiou-os-livros');
          s.agenda.push({ ano: ano(s) + 2, id: 'yeonseong-harin-cobra' });
          afeicao(s, 'harin', 3);
          passar(s, 1);
          return 'Uma noite e mais uma semana de caligrafia nervosa, entre escapadas e conferências. Os números mostram o que Harin suspeitava: o tio compra Qi selvagem em nome do clã e revende a um comprador que não consta nas contas. Você sai com as mãos manchadas de tinta.';
        },
      },
      {
        texto: 'Levar os livros inteiros para a herdeira',
        efeito(s) {
          marcar(s, 'levou-os-livros');
          s.agenda.push({ ano: ano(s) + 2, id: 'yeonseong-harin-cobra' });
          afeicao(s, 'harin', 5);
          reputacao(s, 'yeonseong', -4);
          return 'Você sai pela janela com quatro livros pesados nas costas. Harin recebe você sem perguntar como, e o tio, na manhã seguinte, está de rosto cinzento e voz baixa.';
        },
      },
      {
        texto: 'Avisar o tio de que a sobrinha anda desconfiada',
        efeito(s) {
          s.prata += 40;
          afeicao(s, 'harin', -8);
          s.agenda.push({ ano: ano(s) + 2, id: 'yeonseong-harin-cobra' });
          marcar(s, 'vendeu-a-harin');
          return 'O tio abre a gaveta e conta quarenta de prata sem pestanejar. Na rua, as moedas tilintam no bolso. Se Harin descobrir, não será você quem escolherá a hora.';
        },
      },
    ],
  },
  {
    id: 'yeonseong-incendio-no-armazem',
    regiao: 'yeonseong',
    titulo: 'Fogo no armazém',
    texto: () =>
      'Fumaça preta sobe de um armazém de arroz perto da muralha. Quem passa grita, corre ou apenas olha. No segundo andar, uma figura minúscula bate na janela, e no pátio a fila de baldes está curta demais.',
    opcoes: [
      {
        texto: 'Subir pela escada em chamas até a janela',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 11)) {
            reputacao(s, 'yeonseong', 8);
            marcar(s, 'salvou-do-incendio');
            s.agenda.push({ ano: ano(s) + 3, id: 'yeonseong-a-divida-do-armazem' });
            return 'A escada geme sob os seus pés. Dentro, uma menina de cinco anos tosse agarrada a um gato, e você a leva nas costas pela mesma escada. Quando chega ao pátio, a multidão abre caminho e a avó da menina cai de joelhos.';
          }
          ferir(s, 12);
          passar(s, 1);
          reputacao(s, 'yeonseong', 4);
          marcar(s, 'salvou-do-incendio');
          s.agenda.push({ ano: ano(s) + 3, id: 'yeonseong-a-divida-do-armazem' });
          return 'A escada cede no meio da subida e você cai de costas, com queimaduras. Mesmo assim, a menina chega nos braços de um carregador que viu você insistir. Você passa uma semana de cama.';
        },
      },
      {
        texto: 'Organizar uma fila de baldes mais eficiente',
        efeito(s) {
          atributo(s, 'presenca', 1);
          reputacao(s, 'yeonseong', 5);
          return 'Você grita, aponta e muda a fila de lugar: duas fileiras, uma que sobe e outra que desce. A água passa a chegar ao fogo com o dobro de velocidade, e o incêndio se rende antes da meia-noite.';
        },
      },
      {
        texto: 'Aproveitar o tumulto para revirar um armazém vizinho',
        efeito(s) {
          s.prata += 35;
          reputacao(s, 'yeonseong', -10);
          marcar(s, 'saqueou-no-incendio');
          return 'Com a rua inteira olhando o fogo, ninguém repara que um cofre de ferro perde o cadeado. Na manhã seguinte, a avó de alguém fica sem o arroz do inverno.';
        },
      },
    ],
  },
  {
    id: 'yeonseong-balanca-viciada',
    regiao: 'yeonseong',
    titulo: 'A balança que mente',
    texto: () =>
      'Na feira coberta de Yeonseong, uma velha vende ervas e pesa tudo numa balança de latão. Você repara que o prato direito desce mais devagar do que devia. Um comprador, de costas largas, já paga pelo dobro do que levou.',
    opcoes: [
      {
        texto: 'Pedir para pesar uma moeda sua na balança',
        efeito(s) {
          marcar(s, 'provou-a-balanca');
          atributo(s, 'mente', 0.7);
          reputacao(s, 'yeonseong', 2);
          return 'A moeda pesa menos do que deveria, e a velha, sem se alterar, troca de balança. O comprador confere o troco, resmunga e leva as ervas pelo preço justo.';
        },
      },
      {
        texto: 'Chamar o fiscal da feira em voz alta',
        efeito(s) {
          marcar(s, 'denunciou-a-velha');
          reputacao(s, 'yeonseong', 4);
          s.prata += 5;
          return 'O fiscal confisca a balança e multa a velha. Por ter denunciado, você recebe cinco de prata da guilda da feira. A velha olha para você sem raiva e leva a balança embora, calada.';
        },
      },
      {
        texto: 'Comprar as ervas dela, de olhos fechados, pelo preço da balança viciada',
        disponivel: (s) => s.prata >= 6,
        exige: '6 de prata.',
        efeito(s) {
          s.prata -= 6;
          marcar(s, 'fingiu-nao-ver');
          s.saude = Math.min(s.saudeMax, s.saude + 10);
          return 'Você paga a mais, e a velha embrulha as ervas com um cuidado que não costuma ter. Em casa, elas funcionam melhor do que qualquer erva comprada em loja: ela guardava as boas para quem não discute.';
        },
      },
    ],
  },
];
