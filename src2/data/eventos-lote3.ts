/**
 * Lote 3 de eventos (F10, 18/12/2026): dois por região e duas consequências que voltam anos depois.
 * Vários mudam com o reino do jogador, a seita, a origem ou os talentos.
 */
import type { Estado } from '../core/estado';
import type { Evento } from './eventos';
import { afeicao, atributo, corromper, ferir, lembrar, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import { qiMax } from '../core/cultivo';

const idade = (s: Estado) => 15 + Math.floor(s.semana / 48);
const ganharQi = (s: Estado, fracao: number) => {
  s.qi = Math.min(qiMax(s), s.qi + Math.round(qiMax(s) * fracao));
};
const poderSeita = (s: Estado, id: string, delta: number) => {
  const e = s.mundo.seitas[id];
  if (e && !e.destruida) e.poder = Math.max(0, Math.min(100, e.poder + delta));
};
const talento = (s: Estado, id: string) => s.talentos.includes(id);

export const LOTE3: Evento[] = [
  // ——— Baixio das Garças ———
  {
    id: 'garcas-nao-voltaram',
    regiao: 'baixio',
    titulo: 'As garças não voltaram',
    condicao: (s) => idade(s) >= 16,
    texto: () =>
      'Ninguém no Baixio lembra de um ano assim: as garças não voltaram com as chuvas. O arroz da margem leste nasce com a ponta roxa, e os velhos dizem que a água da Fenda entrou pelos canais de baixo. Se ninguém fizer nada, metade do Baixio passa fome no inverno.',
    opcoes: [
      {
        texto: 'Cavar um canal novo com os vizinhos',
        efeito(s) {
          passar(s, 4);
          if (teste(s, ['corpo'], 9)) {
            reputacao(s, 'baixio', 5);
            atributo(s, 'corpo', 0.5);
            return 'Um mês de lama até a cintura. O canal novo desvia a água roxa, e na colheita o arroz sai verde de novo. (Corpo +0,5; reputação no Baixio +5.)';
          }
          ferir(s, 4);
          reputacao(s, 'baixio', 2);
          return 'A margem do canal desaba em cima de você na terceira semana. Os vizinhos terminam o serviço enquanto você cura as costelas, mas lembram que você estava lá.';
        },
      },
      {
        texto: 'Beber um gole da água roxa para entender',
        efeito(s) {
          const c = corromper(s, 6);
          ganharQi(s, 0.3);
          marcar(s, 'provou-agua-roxa');
          return `A água desce quente e sobe pela espinha como formiga. Você entende, num estalo, que a Fenda não está longe: ela já mora debaixo dos seus pés. (Qi +30% do máximo; corrupção +${c}.)`;
        },
      },
      {
        texto: 'Levar uma amostra para a velha Gong',
        exige: 'Gong não pode ser sua inimiga',
        disponivel: (s) => !tem(s, 'denunciou-gong'),
        efeito(s) {
          afeicao(s, 'gong', 2);
          atributo(s, 'mente', 0.6);
          lembrar(s, 'gong', 'trouxe a água roxa para ela examinar');
          return 'Gong cheira a tigela, molha a ponta da língua e cospe. "Está mais forte do que no ano da cheia. Alguém lá em cima anda bebendo." Ela ensina você a ler a cor do Qi na água. (Mente +0,6.)';
        },
      },
    ],
  },
  {
    id: 'mestre-de-barro',
    regiao: 'baixio',
    titulo: 'As crianças do dique',
    condicao: (s) => s.reino >= 2,
    texto: (s) =>
      `Desde que você chegou ao Fluxo Contínuo, o Baixio trata você de outro jeito. Os adultos abaixam a voz quando você passa. As crianças, não: uma dúzia delas segue você até o dique e fica imitando sua postura, torta e séria. A mais velha pergunta se cultivador ensina de graça.`,
    opcoes: [
      {
        texto: 'Ensinar a postura por uma estação',
        efeito(s) {
          passar(s, 12);
          atributo(s, 'presenca', 1);
          reputacao(s, 'baixio', 6);
          marcar(s, 'mestre-do-baixio');
          s.agenda.push({ ano: ano(s) + 10, id: 'discipulos-de-barro' });
          return 'Três meses de madrugadas no dique. No fim, doze crianças respiram juntas sem que você precise contar. Elas fazem a reverência de discípulo quando você chega, e você não pede que parem. (Presença +1; reputação no Baixio +6.)';
        },
      },
      {
        texto: 'Mostrar um único golpe e seguir viagem',
        efeito(s) {
          reputacao(s, 'baixio', 2);
          atributo(s, 'fluxo', 0.3);
          return 'Você parte uma estaca de bambu com a palma aberta, sem encostar nela. As crianças ficam em silêncio. Você vai embora antes que alguém peça mais.';
        },
      },
      {
        texto: 'Mandar todo mundo de volta para casa',
        efeito(s) {
          atributo(s, 'mente', 0.3);
          return 'Você diz que o caminho é solitário e que elas não sabem o que pedem. Uma delas responde que sabe, sim: ela viu o que a cheia fez. Você não tem resposta para isso.';
        },
      },
    ],
  },
  {
    id: 'discipulos-de-barro',
    regiao: 'qualquer',
    titulo: 'Os doze do dique',
    soAgenda: true,
    condicao: (s) => tem(s, 'mestre-do-baixio'),
    texto: (s) =>
      `Dez anos depois, um grupo de adultos de roupa remendada aparece onde você está. Você demora a reconhecer: são as crianças do dique. ${s.mundo.fenda >= 50 ? 'A Fenda alargou, e eles passaram os últimos invernos segurando as bestas que sobem pelos canais.' : 'O Baixio ficou mais seguro porque eles patrulham os canais à noite.'} Respiram ainda do jeito que você ensinou, só que melhor.`,
    opcoes: [
      {
        texto: 'Treinar com eles por um mês',
        efeito(s) {
          passar(s, 4);
          atributo(s, 'corpo', 0.8);
          atributo(s, 'fluxo', 0.8);
          reputacao(s, 'baixio', 5);
          return 'Os doze atacam juntos e você descobre buracos na sua guarda que nenhum mestre tinha apontado. (Corpo +0,8; Fluxo +0,8; reputação no Baixio +5.)';
        },
      },
      {
        texto: 'Pedir que protejam o Baixio em seu nome',
        efeito(s) {
          reputacao(s, 'baixio', 10);
          atributo(s, 'presenca', 0.8);
          marcar(s, 'guarda-do-dique');
          return 'Eles se ajoelham na lama, todos ao mesmo tempo. Daquele dia em diante, quem pisa no Baixio com más intenções ouve o seu nome antes de ouvir o deles. (Reputação no Baixio +10; Presença +0,8.)';
        },
      },
    ],
  },

  // ——— Cais dos Remadores ———
  {
    id: 'barcaca-sem-dono',
    regiao: 'cais',
    titulo: 'A barcaça sem dono',
    texto: () =>
      'Uma barcaça desce o rio desviado sem ninguém no leme e encalha bem na ponta do cais onde você está. Dentro, caixas lacradas com o selo de agulha cruzada do Clã Mok. Uma delas rachou, e dela escorre um brilho que você conhece: frascos de Qi selvagem.',
    opcoes: [
      {
        texto: 'Abrir as caixas e ficar com uma parte',
        efeito(s) {
          s.prata += 25;
          ganharQi(s, 0.25);
          const c = corromper(s, 5);
          marcar(s, 'roubou-mok');
          afeicao(s, 'harin', -3);
          lembrar(s, 'harin', 'abriu uma carga dos Mok no Cais');
          return `Você vende metade dos frascos no mesmo dia e bebe um para ver o que é. Em Yeonseong, alguém começa a fazer perguntas sobre uma barcaça. (Prata +25; Qi +25%; corrupção +${c}.)`;
        },
      },
      {
        texto: 'Devolver a carga intacta ao Clã Mok',
        efeito(s) {
          marcar(s, 'devolveu-a-carga-mok');
          s.prata += 8;
          reputacao(s, 'yeonseong', 4);
          afeicao(s, 'harin', 3);
          lembrar(s, 'harin', 'devolveu uma carga perdida sem abrir');
          return 'Um feitor dos Mok conta as caixas duas vezes, desconfiado de tanta honestidade, e paga 8 de prata. Dias depois, chega um bilhete com caligrafia fina: "Anotado. — H."';
        },
      },
      {
        texto: 'Chamar o velho Pyo antes de mexer',
        efeito(s) {
          afeicao(s, 'pyo', 4);
          atributo(s, 'presenca', 0.3);
          marcar(s, 'pyo-deve');
          return 'Pyo olha o selo, olha o rio e manda dois rapazes afundarem a barcaça. "Barcaça dos Mok sem dono é isca", diz, e bate duas vezes no seu ombro antes de ir embora.';
        },
      },
    ],
  },
  {
    id: 'greve-dos-remadores',
    regiao: 'cais',
    titulo: 'Os remos parados',
    condicao: (s) => idade(s) >= 17,
    texto: (s) =>
      `Os remadores cruzaram os remos no meio do cais: ninguém carrega mais nada até os Mok pagarem o que devem. Do outro lado, uma fila de capangas com bastões espera a ordem para quebrar a barricada.${s.reino >= 2 ? ' Quando você passa, alguns deles reconhecem a pressão do seu Qi e dão um passo para trás.' : ''}`,
    opcoes: [
      {
        texto: 'Ficar na barricada com os remadores',
        efeito(s) {
          afeicao(s, 'pyo', 3);
          reputacao(s, 'cais', 5);
          marcar(s, 'barricada');
          lembrar(s, 'pyo', 'ficou na barricada com os remadores');
          if (s.reino >= 2) {
            reputacao(s, 'cais', 3);
            return 'Você sobe na barricada e solta o Qi de uma vez. Os capangas largam os bastões e somem pelas vielas. Os Mok pagam no dia seguinte, e o Cais não esquece quem ficou do lado dele. (Reputação no Cais +8.)';
          }
          iniciarCombate(s, 'capanga-mok');
          return 'A ordem vem. O primeiro capanga escolhe você.';
        },
      },
      {
        texto: 'Furar a greve remando pelos Mok',
        efeito(s) {
          s.prata += 20;
          reputacao(s, 'cais', -8);
          afeicao(s, 'pyo', -6);
          lembrar(s, 'pyo', 'remou pelos Mok durante a greve');
          return 'Você ganha 20 de prata numa semana de travessias. Quando volta, ninguém no Cais divide a mesa com você.';
        },
      },
      {
        texto: 'Sentar os dois lados para conversar',
        efeito(s) {
          const dificuldade = talento(s, 'lingua-seda') ? 10 : 13;
          if (teste(s, ['presenca', 'mente'], dificuldade)) {
            reputacao(s, 'cais', 4);
            reputacao(s, 'yeonseong', 3);
            afeicao(s, 'pyo', 2);
            afeicao(s, 'harin', 2);
            return 'Você faz o feitor dos Mok e o velho Pyo beberem do mesmo bule. No fim da noite, os Mok pagam metade agora e metade na cheia. Os dois saem achando que ganharam.';
          }
          passar(s, 2);
          return 'Os dois lados gritam por duas semanas e nenhum ouve você. A greve acaba sozinha, quando a fome aperta, e ninguém se lembra de que você tentou.';
        },
      },
    ],
  },

  // ——— Yeonseong ———
  {
    id: 'contador-da-casa-de-cha',
    regiao: 'yeonseong',
    titulo: 'O contador de histórias',
    texto: () =>
      'Numa casa de chá perto do portão sul, um velho de olhos leitosos conta o Duelo do Rio por uma moeda a cada pedaço. Ele erra os nomes de propósito para ver quem corrige. Na terceira moeda, diz uma coisa que nenhum livro conta: "No último dia, nenhum dos dois olhava para o outro."',
    opcoes: [
      {
        texto: 'Pagar 5 de prata pela história inteira',
        exige: '5 de prata',
        disponivel: (s) => s.prata >= 5,
        efeito(s) {
          s.prata -= 5;
          atributo(s, 'mente', 0.8);
          marcar(s, 'ouviu-o-contador');
          return 'Ele fala até fecharem as portas. Da história inteira, você guarda o que ele não explica: se os dois não olhavam um para o outro, para onde olhavam? (Mente +0,8.)';
        },
      },
      {
        texto: 'Seguir o velho quando ele sair',
        efeito(s) {
          if (s.origem === 'mercador' || teste(s, ['mente'], 8)) {
            afeicao(s, 'harin', 2);
            atributo(s, 'mente', 0.4);
            return 'O velho anda reto pelas vielas, sem bengala, e entra por uma porta lateral da casa dos Mok. Ele enxerga muito bem. Quem conta histórias também ouve as que os outros contam de volta. No dia seguinte, um bilhete de caligrafia fina pergunta se você gostou da história.';
          }
          ferir(s, 3);
          return 'Você o perde numa esquina e alguém acerta sua nuca com um bastão. Acorda na sarjeta, com a bolsa no lugar e um recado: não siga velhos.';
        },
      },
      {
        texto: 'Corrigir os nomes na frente de todos',
        efeito(s) {
          atributo(s, 'presenca', 0.5);
          reputacao(s, 'yeonseong', 2);
          return 'A casa inteira ri, e o velho ri mais alto. Ele manda servir chá por conta dele e passa a cumprimentar você pelo nome.';
        },
      },
    ],
  },
  {
    id: 'leilao-da-pilula',
    regiao: 'yeonseong',
    titulo: 'O leilão da pílula vermelha',
    condicao: (s) => idade(s) >= 18,
    texto: () =>
      'No salão de leilões do Clã Mok, em Yeonseong, vai a lance uma pílula vermelha de Qi refinado, do tamanho de um olho de peixe, que dizem valer cinco anos de meditação. Discípulos de três seitas disputam os lances. Os guardas olham mais para a plateia do que para a pílula.',
    opcoes: [
      {
        texto: 'Dar o lance de 60 de prata',
        exige: '60 de prata',
        disponivel: (s) => s.prata >= 60,
        efeito(s) {
          s.prata -= 60;
          atributo(s, 'fluxo', 1);
          s.qi = qiMax(s);
          return 'O martelo bate no seu lance. A pílula derrete na língua como gelo quente, e por uma noite inteira seus meridianos zumbem. (Fluxo +1; Qi cheio.)';
        },
      },
      {
        texto: 'Roubar a pílula na confusão dos lances',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 14)) {
            atributo(s, 'fluxo', 1.2);
            s.qi = qiMax(s);
            reputacao(s, 'yeonseong', -6);
            marcar(s, 'ladrao-do-leilao');
            return 'Você troca a pílula por uma bolinha de cera no meio do tumulto e some pelo telhado. A cidade inteira procura o ladrão, e os guardas dos Mok passam a parar quem tem o seu tamanho. (Fluxo +1,2; Qi cheio; reputação em Yeonseong −6.)';
          }
          reputacao(s, 'yeonseong', -4);
          iniciarCombate(s, 'capanga-mok');
          return 'Uma mão segura seu pulso antes que você alcance a bandeja.';
        },
      },
      {
        texto: 'Ficar só olhando quem compra',
        efeito(s) {
          atributo(s, 'mente', 0.4);
          afeicao(s, 'harin', 1);
          return 'Quem vence é um discípulo da Lua Afogada, pagando com prata nova demais. Do outro lado do pátio, Mok Ha-rin também reparou nisso, e repara que você reparou.';
        },
      },
    ],
  },

  // ——— Montes de Ohak ———
  {
    id: 'pinheiro-das-cicatrizes',
    regiao: 'ohak',
    titulo: 'O pinheiro das mil cicatrizes',
    texto: () =>
      'No sétimo patamar da escadaria, longe do pinheiral dos lenhadores, há um pinheiro onde cada discípulo da Lâmina Serena deixa um corte no dia em que entra. São centenas, de todas as gerações. Bem no alto, onde ninguém alcança, há um corte que não parece de espada nenhuma: largo, curvo, feito de baixo para cima.',
    opcoes: [
      {
        texto: 'Estudar o corte antigo por um mês',
        efeito(s) {
          passar(s, 4);
          atributo(s, 'mente', 0.8);
          marcar(s, 'corte-antigo');
          return 'De tanto olhar, você entende o ângulo: quem cortou ali não mirava a árvore. O golpe subia e continuou subindo depois do tronco. (Mente +0,8.)';
        },
      },
      {
        texto: 'Deixar o seu próprio corte no tronco',
        efeito(s) {
          if (teste(s, ['corpo'], 10)) {
            reputacao(s, 'ohak', 4);
            atributo(s, 'corpo', 0.4);
            return 'O seu corte fica fundo e limpo, entre os dos discípulos. Um ancião que passa mede o talho com o dedo e assente. (Reputação em Ohak +4.)';
          }
          ferir(s, 3);
          return 'A lâmina emperra na madeira e volta contra o seu braço. Um discípulo de túnica cinza ri baixo. Você vai lembrar do rosto dele.';
        },
      },
    ],
  },
  {
    id: 'yeom-ao-amanhecer',
    regiao: 'ohak',
    titulo: 'O mestre-chefe sem espada',
    condicao: (s) => idade(s) >= 20 && !s.mundo.seitas['lamina-serena']?.destruida,
    texto: (s) =>
      `Antes do sol, no mirante mais alto de Ohak, você encontra Yeom Sa-hyeon sozinho e sem espada, olhando para o risco de luz da Fenda no horizonte. ${s.seita === 'lamina-serena' ? 'O mestre-chefe da sua seita não parece surpreso de ver você ali.' : 'Ele sabe que você não é da seita, e não manda você embora.'}`,
    opcoes: [
      {
        texto: 'Perguntar o que ele vê',
        efeito(s) {
          afeicao(s, 'yeom', 3);
          atributo(s, 'mente', 0.5);
          lembrar(s, 'yeom', 'perguntou o que ele via na Fenda');
          if (s.seita === 'lamina-serena') reputacao(s, 'ohak', 3);
          return `"Vejo uma muralha que eu não vou terminar", ele diz. "Meu mestre também não terminou." Ficam os dois em silêncio até o sino.${s.seita === 'lamina-serena' ? ' Na semana seguinte, chega o recado: o seu treino passa para o pátio de dentro.' : ''}`;
        },
      },
      {
        texto: 'Pedir para trocar um golpe',
        efeito(s) {
          afeicao(s, 'yeom', s.reino >= 3 ? 3 : 1);
          atributo(s, 'corpo', s.reino >= 3 ? 1 : 0.5);
          lembrar(s, 'yeom', 'pediu para trocar um golpe com ele ao amanhecer');
          return s.reino >= 3
            ? 'Ele aceita. Seu golpe chega perto o bastante para levantar a manga dele. Yeom olha a manga por um momento longo e diz: "De novo, amanhã." (Corpo +1.)'
            : 'Ele desvia seu golpe com a manga, sem tirar os olhos da Fenda. "Cedo", diz, e mais nada. É a aula mais curta e mais útil que você já teve. (Corpo +0,5.)';
        },
      },
      {
        texto: 'Deixar o mestre-chefe sozinho com a Fenda',
        efeito(s) {
          atributo(s, 'fluxo', 0.3);
          return 'Você desce a escadaria sem fazer barulho. Atrás de você, ouve o mestre-chefe respirar fundo, do jeito de quem guarda uma decisão para outro dia.';
        },
      },
    ],
  },

  // ——— Mosteiro da Lamparina Fria ———
  {
    id: 'sino-rachado',
    regiao: 'lamparina',
    titulo: 'O sino rachado',
    texto: () =>
      'O sino de bronze que marca as meditações rachou no último frio e agora soa como tosse. Os monges precisam subir o bronze novo do vale, nas costas, porque nenhuma mula aguenta o vento do planalto. O Abade não pede ajuda; só deixa as cordas perto da porta.',
    opcoes: [
      {
        texto: 'Pegar uma corda e subir com o bronze',
        efeito(s) {
          passar(s, 6);
          atributo(s, 'corpo', 1);
          afeicao(s, 'abade', 3);
          reputacao(s, 'lamparina', 5);
          return 'Seis semanas carregando bronze no gelo. No dia em que o sino novo toca, os monges batem no seu ombro sem dizer nada, que é como eles agradecem. (Corpo +1; reputação na Lamparina +5.)';
        },
      },
      {
        texto: 'Afinar o sino velho com o próprio Qi',
        exige: 'reino 2 e metade do Qi',
        disponivel: (s) => s.reino >= 2 && s.qi >= qiMax(s) * 0.5,
        efeito(s) {
          s.qi = Math.max(0, s.qi - Math.round(qiMax(s) * 0.5));
          atributo(s, 'fluxo', 0.8);
          afeicao(s, 'abade', 4);
          marcar(s, 'sino-afinado');
          return 'Você encosta as palmas no bronze e empurra o Qi pela rachadura até ela vibrar junto. O sino volta a soar limpo. O Abade olha para você como se lembrasse de outra pessoa. (Qi −50%; Fluxo +0,8.)';
        },
      },
      {
        texto: 'Seguir a meditação e ignorar as cordas',
        efeito(s) {
          ganharQi(s, 0.15);
          return 'Você medita enquanto os outros carregam. O Qi vem fácil. A sopa da noite, não: ninguém guarda um prato para você.';
        },
      },
    ],
  },
  {
    id: 'febril-que-canta',
    regiao: 'lamparina',
    titulo: 'O febril que canta',
    texto: () =>
      'Na enfermaria do mosteiro, um velho com a febre de Qi passa os dias cantando uma canção que ninguém conhece, sobre um rio que corria inteiro e sobre duas pessoas que se curvaram para ele. Os monges dizem que a febre faz isso: devolve memórias que não são de quem a sente.',
    opcoes: [
      {
        texto: 'Ficar ouvindo até aprender a letra',
        efeito(s) {
          passar(s, 2);
          atributo(s, 'mente', 0.6);
          marcar(s, 'cancao-do-gyeol');
          return 'Na segunda semana você sabe a canção inteira. O último verso fala de mãos abertas embaixo de uma espada erguida, e de ninguém ter vencido. (Mente +0,6.)';
        },
      },
      {
        texto: 'Puxar o Qi selvagem dele para você',
        efeito(s) {
          const c = corromper(s, 10);
          afeicao(s, 'abade', 4);
          reputacao(s, 'lamparina', 4);
          marcar(s, 'tirou-a-febre');
          return `Você segura as mãos do velho e puxa. A febre passa para os seus meridianos como água por um cano. Ele dorme pela primeira vez em meses e acorda sem lembrar a canção. (Corrupção +${c}.)`;
        },
      },
    ],
  },

  // ——— Bambuzal Negro ———
  {
    id: 'bambu-que-sangra',
    regiao: 'bambuzal',
    titulo: 'O bambu que sangra',
    texto: () =>
      'Num trecho fundo do Bambuzal, os caules escorrem uma seiva roxa e grossa onde alguém fez um talho. Rezadores da Lua Afogada passam de manhã com potes de barro, colhem e cantam. A seiva tem o cheiro da Fenda.',
    opcoes: [
      {
        texto: 'Colher um pote para você',
        efeito(s) {
          ganharQi(s, 0.4);
          const c = corromper(s, 8);
          return `A seiva desce doce e pesada. Seu Qi sobe como rio na cheia, e por uns dias você ouve um chiado atrás das orelhas. (Qi +40%; corrupção +${c}.)`;
        },
      },
      {
        texto: 'Pôr fogo no bosque de bambu',
        efeito(s) {
          reputacao(s, 'bambuzal', -5);
          reputacao(s, 'ohak', 3);
          poderSeita(s, 'lua-afogada', -3);
          marcar(s, 'queimou-o-bambu');
          return 'O bambu queima roxo e estala como osso. Os rezadores choram na beira do fogo. Em Ohak, quando a notícia chega, alguém brinda em seu nome. (Poder da Lua Afogada −3.)';
        },
      },
      {
        texto: 'Seguir os rezadores até onde levam os potes',
        efeito(s) {
          if (teste(s, ['fluxo', 'mente'], 11)) {
            atributo(s, 'mente', 0.5);
            marcar(s, 'viu-colheita');
            return 'Os potes vão para uma caverna onde a seiva é fervida e engarrafada. Nas tampas, você reconhece o selo de agulha cruzada dos Mok. O mesmo negócio de Seoha, agora com nome e endereço. (Mente +0,5.)';
          }
          iniciarCombate(s, 'rezador-lua');
          return 'Um galho estala debaixo do seu pé. O último rezador da fila se vira, e a reza dele muda de tom.';
        },
      },
    ],
  },
  {
    id: 'menina-do-poco',
    regiao: 'bambuzal',
    titulo: 'A menina no poço',
    condicao: (s) => idade(s) >= 17,
    texto: () =>
      'No fundo de um poço seco, cercado de lanternas roxas, uma menina de uns dez anos está sentada com as mãos amarradas. O rezador que vigia explica, com toda a calma, que na lua cheia ela vai ser devolvida ao rio. Ele não parece mau. Parece convicto.',
    opcoes: [
      {
        texto: 'Descer e tirar a menina de lá',
        efeito(s) {
          marcar(s, 'salvou-do-poco');
          s.agenda.push({ ano: ano(s) + 7, id: 'menina-do-poco-volta' });
          if (teste(s, ['corpo', 'fluxo'], 12)) {
            reputacao(s, 'bambuzal', -3);
            return 'Você desce pela parede, corta as cordas e sobe com ela nas costas antes de o rezador terminar a reza. Ela não chora. Pergunta seu nome e repete duas vezes, para não esquecer.';
          }
          iniciarCombate(s, 'rezador-lua');
          return 'Você tira a menina do poço e a manda correr para a estrada. O rezador fecha o caminho entre você e ela.';
        },
      },
      {
        texto: 'Comprar a menina por 30 de prata',
        exige: '30 de prata',
        disponivel: (s) => s.prata >= 30,
        efeito(s) {
          s.prata -= 30;
          marcar(s, 'salvou-do-poco');
          s.agenda.push({ ano: ano(s) + 7, id: 'menina-do-poco-volta' });
          return 'O rezador conta a prata e solta as cordas sem pressa. "O rio aceita outra coisa no lugar", diz. Você prefere não perguntar o quê. A menina segura a barra da sua roupa até vocês saírem do Bambuzal.';
        },
      },
      {
        texto: 'Não se meter na fé dos outros',
        efeito(s) {
          marcar(s, 'deixou-no-poco');
          reputacao(s, 'bambuzal', 2);
          return 'Você segue seu caminho. Por muitas noites, quando fecha os olhos para meditar, vê as lanternas roxas em volta de um poço.';
        },
      },
    ],
  },
  {
    id: 'menina-do-poco-volta',
    regiao: 'qualquer',
    titulo: 'A menina do poço',
    soAgenda: true,
    condicao: (s) => tem(s, 'salvou-do-poco'),
    texto: () =>
      'Uma jovem de túnica simples para na sua frente e diz seu nome inteiro, devagar, do jeito que repetiu no dia em que saiu do poço. Sete anos depois, ela anda com o passo dos monges da Lamparina Fria e tem uma cicatriz de corda em cada pulso.',
    opcoes: [
      {
        texto: 'Pedir que ela mostre o que aprendeu',
        efeito(s) {
          atributo(s, 'fluxo', 1);
          const curou = Math.min(s.corrupcao, 10);
          s.corrupcao -= curou;
          return `Ela ensina você a respirar do jeito dos monges, com a mão espalmada nas suas costas, e puxa um pouco do Qi selvagem que você carrega. (Fluxo +1; corrupção −${curou}.)`;
        },
      },
      {
        texto: 'Perguntar sobre o Culto',
        efeito(s) {
          atributo(s, 'mente', 0.6);
          marcar(s, 'segredo-do-poco');
          poderSeita(s, 'lua-afogada', -2);
          return 'Ela desenha no chão os caminhos do Bambuzal que levam às cavernas de seiva e diz que já mandou o mesmo mapa para a Lâmina Serena. Na estação seguinte, o Culto perde três depósitos. (Mente +0,6; poder da Lua Afogada −2.)';
        },
      },
    ],
  },

  // ——— Estepe de Ferro ———
  {
    id: 'caravana-presa',
    regiao: 'estepe',
    titulo: 'A caravana presa no ímã',
    texto: () =>
      'Uma caravana de Yeonseong parou no meio das pedras de ímã: as rodas com aro de ferro grudaram no chão, e as lanças dos guardas apontam todas para o mesmo lado, como agulhas de bússola. O mercador oferece prata a quem tirar os carros dali antes que os batedores do Sétimo Vento cheguem.',
    opcoes: [
      {
        texto: 'Guiar a caravana por entre as pedras',
        efeito(s) {
          if (s.origem === 'estepe' || teste(s, ['mente'], 9)) {
            s.prata += 20;
            reputacao(s, 'estepe', 4);
            return 'Você manda arrancar os aros de ferro e enrolar as rodas em couro, e leva os carros pelo caminho onde a grama cresce torta. Na saída, o mercador paga 20 de prata e jura que vai contratar você de novo.';
          }
          passar(s, 3);
          ferir(s, 3);
          return 'Você erra a passagem duas vezes e um eixo quebra no seu pé. A caravana sai três semanas depois, sem pagar nada além de um curativo.';
        },
      },
      {
        texto: 'Saquear os carros presos',
        efeito(s) {
          s.prata += 35;
          reputacao(s, 'estepe', -6);
          reputacao(s, 'yeonseong', -3);
          marcar(s, 'saqueou-caravana');
          return 'Os guardas não conseguem tirar as lanças do rumo das pedras. Você leva 35 de prata em seda e sal. A notícia corre pela estepe mais rápido que um cavalo.';
        },
      },
      {
        texto: 'Mostrar aos guardas como soltar as lanças',
        efeito(s) {
          atributo(s, 'presenca', 0.5);
          reputacao(s, 'estepe', 2);
          return 'Basta segurar a lança pelo cabo e girar até a ponta de ferro sair do rumo das pedras. Os guardas riem de si mesmos e dividem a carne seca com você.';
        },
      },
    ],
  },
  {
    id: 'tenda-do-khan',
    regiao: 'estepe',
    titulo: 'A tenda do khan',
    condicao: (s) => idade(s) >= 22 && !s.mundo.seitas['setimo-vento']?.destruida,
    texto: (s) =>
      `Dois cavaleiros levam você, sem pedir licença, até a tenda de Tae Ma-seok. O velho khan serve leite azedo e faz uma pergunta só: "As muralhas de Yeonseong aguentam mais um inverno?"${s.origem === 'estepe' ? ' Ele sabe de que clã você veio e fala com você na língua da estepe.' : ''}`,
    opcoes: [
      {
        texto: 'Dizer a verdade sobre as muralhas',
        efeito(s) {
          afeicao(s, 'khan', 5);
          reputacao(s, 'estepe', 5);
          marcar(s, 'verdade-ao-khan');
          lembrar(s, 'khan', 'contou a verdade sobre as muralhas de Yeonseong');
          return 'Você conta o que viu: muralha boa, soldados poucos, magistrado com medo. O khan concorda devagar. "Quem fala a verdade para o inimigo vale mais que cem que mentem para o amigo." (Reputação na Estepe +5.)';
        },
      },
      {
        texto: 'Dizer que as muralhas nunca cairão',
        efeito(s) {
          const dificuldade = s.origem === 'estepe' ? 12 : 9;
          if (teste(s, ['presenca'], dificuldade)) {
            poderSeita(s, 'setimo-vento', -4);
            marcar(s, 'enganou-khan');
            return 'Você mente sem piscar. O khan coça a barba e manda os batedores esperarem mais uma estação. Yeonseong nunca vai saber que ganhou esse tempo por sua causa. (Poder do Sétimo Vento −4.)';
          }
          afeicao(s, 'khan', -8);
          ferir(s, 6);
          lembrar(s, 'khan', 'mentiu na tenda dele');
          return 'O khan nem deixa você terminar. Um cavaleiro arrasta você para fora e o chicote fala o resto. Tae Ma-seok despreza mentira mais do que qualquer inimigo.';
        },
      },
      {
        texto: 'Recusar a resposta',
        efeito(s) {
          afeicao(s, 'khan', 1);
          return '"Não vendo cidade alheia", você diz. O khan ri, alto, e manda servir mais leite. Você sai da tenda sem ter dito nada e com a sensação de ter passado num teste.';
        },
      },
    ],
  },

  // ——— Margens da Fenda ———
  {
    id: 'ninho-na-ponte',
    regiao: 'margens',
    titulo: 'O ninho debaixo da ponte',
    condicao: (s) => s.reino >= 1,
    texto: (s) =>
      `Debaixo de uma ponte de corda, preso nas raízes do penhasco, há um ninho de besta com três ovos que brilham por dentro. Caçadores pagam muito por um deles.${s.reino >= 3 ? ' A mãe está por perto, mas, quando sente o peso do seu Qi, recua para dentro da névoa e não volta.' : ' A mãe não deve estar longe.'}`,
    opcoes: [
      {
        texto: 'Descer e pegar um ovo',
        efeito(s) {
          if (s.reino >= 3 || teste(s, ['corpo', 'fluxo'], 13)) {
            s.prata += 45;
            return 'Você sobe a corda com o ovo quente embaixo do braço e o vende antes do anoitecer, nas Margens, por 45 de prata. Ninguém pergunta como você conseguiu.';
          }
          iniciarCombate(s, 'besta-fenda');
          return 'Sua mão encosta no ovo e a névoa abaixo de você abre os olhos.';
        },
      },
      {
        texto: 'Derrubar o ninho no abismo',
        efeito(s) {
          reputacao(s, 'margens', 5);
          atributo(s, 'corpo', 0.4);
          return 'Os ovos caem brilhando até sumirem. Os caçadores das Margens dizem que uma ninhada a menos é uma aldeia a mais. (Reputação nas Margens +5.)';
        },
      },
      {
        texto: 'Deixar o ninho onde está',
        efeito(s) {
          atributo(s, 'mente', 0.3);
          return 'Você atravessa a ponte devagar, sem olhar para baixo. Alguma coisa na névoa acompanha seus passos até o outro lado e não faz nada.';
        },
      },
    ],
  },
  {
    id: 'eco-do-golpe',
    regiao: 'margens',
    titulo: 'O eco do golpe',
    condicao: (s) => s.reino >= 3,
    texto: () =>
      'Na beira do abismo, de pernas cruzadas, você escuta pela primeira vez o que os mortais não escutam: lá do fundo sobe, a cada poucas respirações, o som de um golpe. Sempre o mesmo. Como se alguém ainda estivesse no meio dele, há mais de trezentos anos.',
    opcoes: [
      {
        texto: 'Meditar no ritmo do eco',
        efeito(s) {
          atributo(s, 'fluxo', 1.2);
          s.qi = qiMax(s);
          const c = corromper(s, 5);
          marcar(s, 'ouviu-o-eco');
          return `Você acerta a respiração pelo eco e, durante uma noite, seu Qi gira no ritmo dele. Quando você acorda, o Qi está no máximo e já não parece tão seu. (Fluxo +1,2; Qi cheio; corrupção +${c}.)`;
        },
      },
      {
        texto: 'Responder com um golpe seu',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 22)) {
            atributo(s, 'corpo', 1);
            reputacao(s, 'margens', 6);
            return 'Você golpeia o vazio no exato instante do eco. Por um momento, os dois sons se encontram, e a ponte inteira balança. Os caçadores falam disso por anos. (Corpo +1; reputação nas Margens +6.)';
          }
          ferir(s, 10);
          return 'Seu golpe chega meia respiração atrasado. O eco passa por dentro dele e volta pelo seu braço como se você tivesse socado uma montanha.';
        },
      },
      {
        texto: 'Afastar-se da beira',
        efeito(s) {
          atributo(s, 'mente', 0.4);
          return 'Você recua dez passos. O som continua, paciente. Ele vai estar lá quando você voltar.';
        },
      },
    ],
  },
];
