import { afeicao, atributo, corromper, faz, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Evento } from './eventos';

/**
 * Lote 4 de ecos: marcas que eram gravadas e nunca lidas (os livros do tio dos Mok, a muralha no
 * Inverno, o peixe roxo, o veio de cristal, o silêncio de Pyo...). Cada evento exige a marca feita
 * há alguns anos (faz) e devolve uma consequência diferente das que já eram agendadas.
 */
export const EVENTOS_ECOS_4: Evento[] = [
  {
    id: 'eco4-yeonseong-o-comprador-sem-nome',
    regiao: 'yeonseong',
    titulo: 'O comprador sem nome',
    condicao: (s) => faz(s, 'copiou-os-livros', 3) || faz(s, 'levou-os-livros', 3),
    texto: (s) =>
      tem(s, 'copiou-os-livros')
        ? 'Gu Tae-wan, escrivão do magistrado, bate à sua porta com um pincel atrás da orelha. O tribunal quer saber a quem o tio dos Mok revendia o Qi selvagem. "Dizem que existe uma cópia daqueles livros, na sua letra", diz. "As datas e os pesos podem nos levar ao comprador."'
        : 'Gu Tae-wan, escrivão do magistrado, bate à sua porta com um pincel atrás da orelha. O tribunal quer saber a quem o tio dos Mok revendia o Qi selvagem, e os livros dele sumiram numa noite sem lua. "Um vigia viu alguém pular a janela com quatro volumes nas costas", diz.',
    opcoes: [
      {
        texto: 'Contar ao tribunal tudo o que você viu nas contas',
        efeito(s) {
          marcar(s, 'depos-ao-tribunal');
          reputacao(s, 'yeonseong', 5);
          afeicao(s, 'harin', -4);
          if (tem(s, 'copiou-os-livros')) {
            s.prata += 30;
            return 'Você entrega as folhas manchadas de tinta. Tae-wan cruza as datas com os registros do Cais: cada venda do tio bate com uma barcaça que descia para as Margens. O tribunal paga trinta de prata, e Mok Ha-rin fica sabendo pela cidade, não por você.';
          }
          passar(s, 1);
          atributo(s, 'presenca', 0.6);
          return 'Você conta da janela, dos quatro livros e de quem os recebeu. Tae-wan anota sem levantar os olhos. Na semana seguinte, o tribunal chama Mok Ha-rin para depor, e ela manda um menino dizer que esperava mais discrição de você.';
        },
      },
      {
        texto: 'Avisar Mok Ha-rin antes de responder ao escrivão',
        efeito(s) {
          afeicao(s, 'harin', 3);
          reputacao(s, 'yeonseong', -2);
          atributo(s, 'mente', 0.5);
          return 'Ha-rin escuta sem tocar no chá. "O tribunal quer o comprador, não o tio. Diga que tudo o que havia está com o clã." Você repete a frase palavra por palavra, e Tae-wan vai embora com cara de quem já ouviu essa resposta antes.';
        },
      },
      {
        texto: 'Seguir por conta própria a pista do comprador até o Cais',
        efeito(s) {
          passar(s, 2);
          if (teste(s, ['mente', 'presenca'], 12)) {
            atributo(s, 'mente', 1);
            reputacao(s, 'cais', 3);
            return 'Duas semanas perguntando por barcaças que subiam vazias e voltavam pesadas. Um remador conta, por uma tigela de sopa, que a carga do tio desembarcava nas Margens, entregue a homens de manto escuro que pagavam em prata antiga. O comprador tem nome de seita, não de gente.';
          }
          iniciarCombate(s, 'ladrao-dique', Math.max(1, s.reino), 'Atrás do armazém dezessete, um homem de faca curta pergunta por que você anda perguntando tanto de barcaças.');
          return 'Você pergunta demais e no lugar errado. Na segunda semana, alguém resolve responder com uma faca.';
        },
      },
    ],
  },
  {
    id: 'eco4-estepe-o-homem-da-escada',
    regiao: 'estepe',
    titulo: 'O homem da escada',
    condicao: (s) => faz(s, 'defendeu-yeonseong', 2),
    texto: () =>
      'Num acampamento do Sétimo Vento, um cavaleiro com um corte em cruz na bochecha para de amolar a lança quando você passa. Seon Bu-gyeom subiu a escada da muralha de Yeonseong na terceira noite do Inverno e caiu diante de você. "Desde então, meus irmãos me chamam de Degrau", diz. "Quero esse nome de volta."',
    opcoes: [
      {
        texto: 'Aceitar o duelo diante do acampamento inteiro',
        efeito(s) {
          reputacao(s, 'estepe', 2);
          iniciarCombate(s, 'cavaleiro-ferro', Math.max(2, s.reino), 'Os cavaleiros fecham uma roda de cavalos em volta de vocês. Bu-gyeom gira a lança uma vez e aponta a lâmina para o seu peito.');
          return 'Ninguém aposta, o que na estepe quer dizer respeito. Bu-gyeom tira a armadura de escamas para lutar mais leve.';
        },
      },
      {
        texto: 'Dizer em voz alta que ele foi o primeiro a subir',
        efeito(s) {
          atributo(s, 'presenca', 0.8);
          reputacao(s, 'estepe', 4);
          afeicao(s, 'khan', 1);
          return 'Você conta, para a roda ouvir, que a escada dele foi a única a chegar ao topo naquela noite. Bu-gyeom fica calado, com a lança parada no colo. Na manhã seguinte, ninguém o chama de Degrau na sua frente.';
        },
      },
      {
        texto: 'Pagar uma rodada de leite de égua e ouvir a versão dele',
        disponivel: (s) => s.prata >= 10,
        exige: '10 de prata.',
        efeito(s) {
          s.prata -= 10;
          atributo(s, 'mente', 0.8);
          reputacao(s, 'estepe', 2);
          return 'Bu-gyeom conta que o khan mandou as escadas subirem sabendo que havia óleo fervendo no alto da muralha, só para medir a defesa. Com o dedo na terra, ele desenha as doze escadas daquela noite e risca as que não voltaram: nove.';
        },
      },
    ],
  },
  {
    id: 'eco4-cheolsan-a-divida-esquecida',
    regiao: 'cheolsan',
    titulo: 'A dívida que foi esquecida',
    condicao: (s) => faz(s, 'divida-perdoada', 2),
    texto: () =>
      'Na boca da galeria três, o mineiro Jeok Sang-gu lê no livro de dívidas que o contador dos Mok deixou aberto. Na linha com o nome da sua família, alguém escreveu "esquecida" e um M. "A minha família deve aos Mok há vinte anos", diz ele, com o dedo preto de fuligem na linha. "Como se faz para eles esquecerem?"',
    opcoes: [
      {
        texto: 'Escrever a Ha-rin pedindo o mesmo perdão para ele',
        efeito(s) {
          passar(s, 3);
          afeicao(s, 'harin', -2);
          reputacao(s, 'cheolsan', 5);
          return 'A resposta chega em três semanas, num papel verde: "Uma vez é favor. Duas vira costume." Mesmo assim, a dívida de Sang-gu cai pela metade no livro do contador, e a galeria três passa a dividir o pão com você.';
        },
      },
      {
        texto: 'Pagar do seu bolso um ano da dívida de Sang-gu',
        disponivel: (s) => s.prata >= 30,
        exige: '30 de prata.',
        efeito(s) {
          s.prata -= 30;
          reputacao(s, 'cheolsan', 6);
          afeicao(s, 'gi-tae', 1);
          return 'O contador morde uma das trinta moedas e risca um ano inteiro da linha de Sang-gu. O mineiro não agradece: desce para a galeria e volta com um pedaço de ferro negro do tamanho de um punho, que deixa na sua mão. Na forja, Ban Gi-tae reconhece o ferro e quer saber como você o ganhou.';
        },
      },
      {
        texto: 'Dizer a verdade: foi um favor, e favor não se repete',
        efeito(s) {
          atributo(s, 'presenca', 0.6);
          reputacao(s, 'cheolsan', -2);
          return 'Sang-gu fecha o livro com cuidado, como quem fecha uma porta que não é dele. "Então foi sorte", diz, e desce a galeria sem olhar para trás. Na hora do almoço, os mineiros da três comem de costas para você.';
        },
      },
    ],
  },
  {
    id: 'eco4-ohak-a-menina-na-escadaria',
    regiao: 'ohak',
    titulo: 'A menina na escadaria',
    condicao: (s) => faz(s, 'salvou-do-incendio', 6),
    texto: () =>
      'No trecho mais íngreme da escadaria de Ohak, uma menina abraça os joelhos num degrau. É Chu Da-yeon, a menina de cinco anos que batia na janela do armazém em chamas, já quase uma moça. Subiu sem avisar a avó para pedir entrada na Lâmina Serena. "Faltam seiscentos degraus", diz. "E eu não sinto mais as pernas."',
    opcoes: [
      {
        texto: 'Subir ao lado dela até o portão, degrau por degrau',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'corpo', 0.6);
          reputacao(s, 'ohak', 3);
          reputacao(s, 'yeonseong', 3);
          return 'Vocês sobem até a noite, parando a cada cem degraus. No portão, o porteiro olha os pés sangrando dela e escreve o nome no livro dos aspirantes. Da-yeon não chora. Pede só que você avise a avó.';
        },
      },
      {
        texto: 'Levar a menina de volta para a avó em Yeonseong',
        efeito(s) {
          passar(s, 3);
          reputacao(s, 'yeonseong', 4);
          atributo(s, 'presenca', 0.4);
          return 'Ela chora a descida inteira e não diz uma palavra na estrada. Três semanas depois, a avó abraça a neta na porta do armazém e põe na sua mão um saco de arroz. Da-yeon só fala com você na despedida: "Eu volto lá."';
        },
      },
      {
        texto: 'Pedir a um mestre da Lâmina que examine a menina',
        disponivel: (s) => (s.reputacao.ohak ?? 0) >= 8,
        exige: 'Reputação 8 em Ohak.',
        efeito(s) {
          reputacao(s, 'ohak', -2);
          atributo(s, 'presenca', 0.8);
          return 'Um mestre de barba cinza desce os seiscentos degraus de má vontade, por sua causa. Ele aperta o pulso de Da-yeon, depois os ombros, e sobe de novo levando a menina pela mão. Você gastou um favor que levou anos para ganhar.';
        },
      },
    ],
  },
  {
    id: 'eco4-yeonseong-a-luta-de-abertura',
    regiao: 'yeonseong',
    titulo: 'A luta de abertura',
    condicao: (s) => faz(s, 'semifinal-cem-laminas', 2),
    texto: () =>
      'Os cartazes vermelhos do Torneio das Cem Lâminas voltaram às muralhas, e um deles traz o seu nome: "luta de abertura". Ki Chung-il, o mestre de cerimônias, espera na porta da hospedagem. "O povo lembra de quem caiu na semifinal de pé", diz. "Uma exibição contra o campeão deste ano, e vinte de prata."',
    opcoes: [
      {
        texto: 'Lutar a exibição contra o campeão do ano',
        efeito(s) {
          s.prata += 20;
          reputacao(s, 'yeonseong', 3);
          iniciarCombate(s, 'discipulo-arrogante', Math.max(2, s.reino), 'O campeão é um discípulo da Lâmina Serena de vinte anos, que sobe na arena sem cumprimentar ninguém e aponta a espada de madeira para você.');
          return 'Chung-il conta as vinte moedas na sua mão antes do gongo. A arquibancada do lado leste grita o seu nome antes mesmo do gongo.';
        },
      },
      {
        texto: 'Aceitar o posto de juiz, em vez de lutar',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'mente', 1);
          reputacao(s, 'ohak', 2);
          return 'Uma semana na beira da arena, vendo de perto cada finta que antes você decorava de longe. Você desclassifica um lutador do Clã Mok por agulha escondida na faixa, e os emissários de Ohak anotam o seu nome por um motivo novo.';
        },
      },
      {
        texto: 'Vender a um apostador o que você sabe dos lutadores',
        efeito(s) {
          s.prata += 35;
          reputacao(s, 'yeonseong', -4);
          return 'Um apostador de dedos cheios de anéis paga trinta e cinco de prata pelos seus palpites. O favorito cai na rodada exata que você previu, e na saída da arena alguém cospe perto dos seus pés.';
        },
      },
    ],
  },
  {
    id: 'eco4-cais-revista-no-armazem-sete',
    regiao: 'cais',
    titulo: 'Revista no armazém sete',
    condicao: (s) => faz(s, 'serviu-pyo', 2),
    texto: () =>
      'Discípulos da Lâmina Serena arrombam o armazém sete e espalham pelas tábuas frascos de Qi selvagem com o selo dos Mok. O guarda do armazém, de joelhos, aponta para você: "Já levou caixa do Pyo, eu vi." Yeo Han-sol, o discípulo que comanda a revista, pousa a mão no cabo da espada.',
    opcoes: [
      {
        texto: 'Dizer a verdade: levou uma caixa lacrada, sem abrir',
        efeito(s) {
          marcar(s, 'contou-a-han-sol');
          reputacao(s, 'ohak', 3);
          afeicao(s, 'pyo', -4);
          atributo(s, 'presenca', 0.5);
          return 'Han-sol escuta, olha as suas mãos e solta o cabo da espada. "Quem carrega sem perguntar também carrega a culpa", diz, mas deixa você ir. Do outro lado do cais, Pyo ouviu cada palavra.';
        },
      },
      {
        texto: 'Jurar que a caixa era de peixe seco',
        efeito(s) {
          marcar(s, 'jurou-peixe-seco');
          if (teste(s, ['presenca', 'mente'], 12)) {
            afeicao(s, 'pyo', 4);
            reputacao(s, 'cais', 3);
            return 'Você descreve o cheiro do peixe, o peso da caixa e até o nó da corda, sem piscar. Han-sol desiste de você e volta aos frascos. À noite, Pyo manda uma tigela de sopa quente sem recado nenhum.';
          }
          ferir(s, 6);
          reputacao(s, 'ohak', -4);
          afeicao(s, 'pyo', 1);
          return 'Han-sol não acredita em uma palavra e acerta o seu estômago com o cabo da espada. Ele manda amarrar você a um poste do cais até o amanhecer. De madrugada, alguém corta a corda, e você reconhece a bengala.';
        },
      },
      {
        texto: 'Pular numa barcaça e sumir rio abaixo',
        efeito(s) {
          passar(s, 2);
          reputacao(s, 'ohak', -5);
          afeicao(s, 'pyo', 2);
          return 'Você salta para uma barcaça de sal que já desatracava e passa duas semanas entre os sacos, sem pôr a cabeça para fora. Quando volta, o armazém sete tem tábuas novas e o seu nome está num papel da Lâmina Serena pregado na porta.';
        },
      },
    ],
  },
  {
    id: 'eco4-cais-a-hora-de-pyo',
    regiao: 'cais',
    titulo: 'A hora de Pyo',
    condicao: (s) => faz(s, 'roubou-na-confusao', 2),
    texto: () =>
      'Pyo Dal-su manda chamar você ao barracão da Irmandade. Num banco, um carregador de mãos enormes olha o chão: Mo Gi-chan, expulso dos remadores pelas dezoito moedas que sumiram do caixote no dia da corda arrebentada. "Eu disse que não falo antes da hora", Pyo diz, batendo a bengala. "A hora chegou."',
    opcoes: [
      {
        texto: 'Confessar diante de todos e devolver as dezoito moedas',
        disponivel: (s) => s.prata >= 18,
        exige: '18 de prata.',
        efeito(s) {
          marcar(s, 'devolveu-as-dezoito-moedas');
          s.prata -= 18;
          reputacao(s, 'cais', 5);
          afeicao(s, 'pyo', 3);
          return 'Você conta as moedas na mesa, uma a uma, com o barracão inteiro olhando. Pyo devolve a faixa de remador a Gi-chan ali mesmo. O carregador não aperta a sua mão, mas também não cospe.';
        },
      },
      {
        texto: 'Pagar a Gi-chan o dobro, longe dos olhos da Irmandade',
        disponivel: (s) => s.prata >= 36,
        exige: '36 de prata.',
        efeito(s) {
          s.prata -= 36;
          reputacao(s, 'cais', 2);
          afeicao(s, 'pyo', -2);
          return 'Gi-chan aceita as trinta e seis moedas atrás do armazém, sem perguntar nada. Pyo fica sabendo antes do anoitecer e manda avisar que prata não devolve nome a ninguém. Gi-chan continua fora da Irmandade, mas come melhor.';
        },
      },
      {
        texto: 'Dizer que Pyo inventou a história para vender silêncio',
        efeito(s) {
          marcar(s, 'acusou-pyo-de-inventar');
          afeicao(s, 'pyo', -5);
          reputacao(s, 'cais', -6);
          atributo(s, 'presenca', 0.4);
          return 'O barracão murmura, e Pyo apenas sorri: ali dentro, ninguém pede prova ao velho. Gi-chan sai sem uma palavra. Dali em diante, nenhum remador aceita levar você de graça até a outra margem.';
        },
      },
    ],
  },
  {
    id: 'eco4-seoha-o-peixe-que-ele-comeu',
    regiao: 'seoha',
    titulo: 'O peixe que ele comeu',
    condicao: (s) => faz(s, 'vendeu-peixe-roxo', 2),
    texto: () =>
      'Ma Jin-sol, guardiã dos Velados, leva você a uma casa sem porta onde um homem de rosto enrolado em panos treme sobre uma esteira. "Ele comeu um peixe roxo comprado em Yeonseong", ela diz. "A mulher e o filho comeram também e não acordaram. Ele reconheceu você na rua e pediu para ver o seu rosto de perto."',
    opcoes: [
      {
        texto: 'Tirar o capuz e deixar que ele olhe',
        efeito(s) {
          atributo(s, 'presenca', 0.8);
          afeicao(s, 'jin-sol', 3);
          reputacao(s, 'seoha', 3);
          return 'Ele olha por muito tempo, sem dizer nada, e depois vira o rosto para a parede. Jin-sol acompanha você até a rua. "Ele queria saber se você era gente", diz. "Agora sabe."';
        },
      },
      {
        texto: 'Pagar as ervas e o caldo dele por uma estação',
        disponivel: (s) => s.prata >= 30,
        exige: '30 de prata.',
        efeito(s) {
          s.prata -= 30;
          reputacao(s, 'seoha', 5);
          afeicao(s, 'jin-sol', 2);
          return 'Jin-sol pega as trinta moedas e anota a quantia num pedaço de pano, porque os Velados não usam papel. "Ele vai comer o inverno inteiro", diz. "Não vai perdoar você, mas vai comer."';
        },
      },
      {
        texto: 'Aceitar a luta que a febre dele está pedindo',
        efeito(s) {
          afeicao(s, 'jin-sol', 1);
          iniciarCombate(s, 'velado-febril', Math.max(2, s.reino), 'O homem arranca os panos do rosto. As veias brilham roxas até a testa, e ele vem para cima de você com as duas mãos abertas.');
          return 'Jin-sol se afasta até a porta e cruza os braços. Ela não vai separar vocês dois.';
        },
      },
      {
        texto: 'Dizer que nunca vendeu peixe e ir embora',
        efeito(s) {
          afeicao(s, 'jin-sol', -4);
          reputacao(s, 'seoha', -3);
          return 'Jin-sol não discute. Só abre caminho, e na saída você escuta o homem tossir uma risada. Nas ruas vazias de Seoha, os Velados passam a atravessar para o outro lado quando você vem.';
        },
      },
    ],
  },
  {
    id: 'eco4-margens-o-cartografo-voltou',
    regiao: 'margens',
    titulo: 'O cartógrafo voltou',
    condicao: (s) => faz(s, 'enganou-o-cartografo', 2),
    texto: () =>
      'Yoon Pil-gyeom, o cartógrafo dos Mok, sobe a trilha das Margens de muleta, com os mesmos óculos de vidro grosso, agora rachados. O seu mapa terminou num barranco sem saída, e ele passou onze dias lá embaixo com a perna quebrada. "Os Mok me tiraram o posto", diz, sem raiva. "Hoje desenho para quem paga menos."',
    opcoes: [
      {
        texto: 'Admitir que o mapa era errado de propósito',
        efeito(s) {
          marcar(s, 'admitiu-o-mapa-falso');
          atributo(s, 'presenca', 0.8);
          reputacao(s, 'margens', 2);
          return 'Pil-gyeom tira os óculos rachados e limpa as lentes na manga. "Eu sei. Os caçadores me contaram na primeira fogueira." Em vez de cobrar, senta ao seu lado e pergunta, como colega, onde fica a ponte que balança menos.';
        },
      },
      {
        texto: 'Desenhar com ele o mapa verdadeiro, para os caçadores',
        efeito(s) {
          passar(s, 2);
          atributo(s, 'mente', 1);
          reputacao(s, 'margens', 4);
          return 'Duas semanas medindo pontes com a corda de nós dele e a sua memória das pedras. O mapa termina pregado numa tábua na fogueira dos caçadores, sem selo de família nenhuma. Pil-gyeom assina com um desenho de muleta.';
        },
      },
      {
        texto: 'Ajudá-lo a voltar aos Mok levando o mapa certo',
        efeito(s) {
          s.prata += 20;
          afeicao(s, 'harin', 2);
          reputacao(s, 'margens', -5);
          return 'Pil-gyeom volta a Yeonseong com o mapa certo e ganha o posto de volta. Os Mok mandam vinte de prata para você, como comissão. Na fogueira, os caçadores param de pagar a sua aguardente.';
        },
      },
    ],
  },
  {
    id: 'eco4-cheolsan-a-lamina-que-zumbe',
    regiao: 'cheolsan',
    titulo: 'A lâmina que zumbe',
    condicao: (s) => faz(s, 'marcou-o-veio', 3) || faz(s, 'sabe-do-veio', 3),
    texto: (s) =>
      tem(s, 'marcou-o-veio')
        ? 'Na forja grande de Cheolsan, Ban Gi-tae mostra uma faca de ferro negro com uma lasca roxa cravada no cabo. A lâmina zumbe baixo, no tom da sua respiração. "Comprei a lasca de um atravessador de Yeonseong, que comprou de você", ele diz. "Quero o resto do veio."'
        : 'Na forja grande de Cheolsan, Ban Gi-tae limpa as mãos num avental queimado. Um caçador bêbado contou a ele que você desenhou a posição de um veio de cristal roxo nas Margens. "Cristal no ferro negro dá uma lâmina que escuta quem a segura", diz. "Quero esse desenho."',
    opcoes: [
      {
        texto: 'Vender a Gi-tae a posição do veio',
        efeito(s) {
          s.prata += 45;
          afeicao(s, 'gi-tae', 3);
          reputacao(s, 'margens', -4);
          return 'Gi-tae paga quarenta e cinco de prata e manda dois mineiros às Margens com picaretas e sacos de couro. Os caçadores vão ver o paredão de rocha negra esvaziar lasca por lasca, e vão saber quem desenhou o caminho.';
        },
      },
      {
        texto: 'Recusar: quem fica perto do veio fica doce da cabeça',
        efeito(s) {
          afeicao(s, 'gi-tae', -2);
          atributo(s, 'mente', 0.6);
          return 'Gi-tae resmunga que mineiro já desce doce da cabeça, e devolve a faca à bigorna. Antes de você sair, porém, ele pergunta quanto tempo você ficou perto do cristal, e fica olhando as suas mãos.';
        },
      },
      {
        texto: 'Trabalhar três semanas no fole em troca de lições de têmpera',
        efeito(s) {
          passar(s, 3);
          atributo(s, 'corpo', 1);
          atributo(s, 'fluxo', 0.5);
          afeicao(s, 'gi-tae', 3);
          corromper(s, 2);
          return 'Três semanas no fole, com a faca roxa zumbindo na parede da forja. Gi-tae ensina a ouvir o ferro mudar de cor e a soltar o ar no tempo da martelada. O zumbido entra no seu sono e não sai mais.';
        },
      },
    ],
  },
  {
    id: 'eco4-yeonseong-a-loja-de-curiosidades',
    regiao: 'yeonseong',
    titulo: 'A loja de curiosidades',
    condicao: (s) => faz(s, 'roubou-ovo-de-besta', 4),
    texto: () =>
      'A loja de curiosidades da rua do sal está fechada com tábuas. Yang Mi-hae, viúva do mercador que comprou o ovo da ruína, abre a porta só uma fresta. Atrás dela, num cesto de palha, um caco da casca ainda pulsa em roxo. "Meu marido morreu numa noite de gritos", diz. "Isso era seu antes de ser nosso. Leve daqui."',
    opcoes: [
      {
        texto: 'Enterrar o caco fora da muralha, longe dos poços',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'mente', 0.6);
          reputacao(s, 'yeonseong', 3);
          corromper(s, 1);
          return 'Você cava a um dia de caminhada da muralha, num barranco seco onde não passa água. O caco pulsa até a última pá de terra. Mi-hae tira as tábuas da porta na semana em que você volta.';
        },
      },
      {
        texto: 'Vender o caco a um boticário do Clã Mok',
        efeito(s) {
          s.prata += 20;
          corromper(s, 2);
          reputacao(s, 'yeonseong', -3);
          return 'O boticário pesa o caco numa balança de vidro e paga vinte de prata sem perguntar de onde veio. Mi-hae vê você sair da botica e fecha a fresta da porta de vez.';
        },
      },
      {
        texto: 'Pagar a ela os cinquenta e cinco que você recebeu pelo ovo',
        disponivel: (s) => s.prata >= 55,
        exige: '55 de prata.',
        efeito(s) {
          marcar(s, 'pagou-o-ovo-a-viuva');
          s.prata -= 55;
          reputacao(s, 'yeonseong', 5);
          atributo(s, 'presenca', 0.5);
          return 'Você põe as cinquenta e cinco moedas no balcão empoeirado. Mi-hae guarda a prata sem contar. O cesto com o caco continua atrás dela, pulsando, e ela não volta a pedir que você o leve.';
        },
      },
    ],
  },
  {
    id: 'eco4-yeonseong-o-que-a-neta-lembra',
    regiao: 'yeonseong',
    titulo: 'O que a neta lembra',
    condicao: (s) => faz(s, 'pagou-o-arroz-da-avo', 2),
    texto: () =>
      'Jo Seo-ah, a neta da avó do armazém, já alcança o balcão na ponta dos pés e não esqueceu nada. Ela para você na rua segurando um saco de arroz quase do tamanho dela. "Vovó mandou, de agradecimento pelo inverno", diz. "Mas eu sei que foi você que abriu o cofre."',
    opcoes: [
      {
        texto: 'Admitir para ela o roubo e o pagamento',
        efeito(s) {
          atributo(s, 'presenca', 0.8);
          reputacao(s, 'yeonseong', 2);
          return 'Seo-ah faz a conta nos dedos, devagar. "Então você pagou mais do que levou." Ela pensa mais um pouco e entrega o saco assim mesmo. "Vovó disse para entregar. Eu só queria ouvir."';
        },
      },
      {
        texto: 'Aceitar o arroz e pedir que ela guarde o segredo',
        efeito(s) {
          s.saude = Math.min(s.saudeMax, s.saude + 8);
          atributo(s, 'mente', 0.4);
          reputacao(s, 'yeonseong', -2);
          return 'Seo-ah promete com a cabeça e cumpre. Mas toda vez que você passa pelo armazém, ela para de varrer e fica olhando até você dobrar a esquina.';
        },
      },
      {
        texto: 'Pagar as aulas de letras dela na escola do bairro',
        disponivel: (s) => s.prata >= 20,
        exige: '20 de prata.',
        efeito(s) {
          s.prata -= 20;
          reputacao(s, 'yeonseong', 4);
          return 'O professor do bairro cobra vinte de prata pelo ano. Seo-ah aprende a escrever o próprio nome em duas semanas e, no fim do mês, já anota os sacos do armazém melhor que a avó.';
        },
      },
    ],
  },
  {
    id: 'eco4-yeonseong-o-fiscal-da-feira',
    regiao: 'yeonseong',
    titulo: 'O fiscal da feira',
    condicao: (s) => faz(s, 'sabe-o-segredo-da-velha', 2),
    texto: () =>
      'Hyeon Gak-su, o fiscal da feira coberta, passa entre as barracas com um caderno de capa preta e uma balança só dele. A velha das ervas abaixa os olhos quando ele chega. Você sabe o que ela contou: é ele quem mede os pesos da feira e cobra do filho dela uma taxa que nunca acaba.',
    opcoes: [
      {
        texto: 'Levar o caso ao escrivão do magistrado',
        efeito(s) {
          if (teste(s, ['mente', 'presenca'], 12)) {
            reputacao(s, 'yeonseong', 6);
            atributo(s, 'mente', 0.8);
            return 'O escrivão manda aferir a balança do fiscal diante da guilda da feira, e ela pesa um terço a menos. Gak-su perde o caderno preto no mesmo dia. A velha das ervas não diz nada, mas troca a própria balança por uma nova.';
          }
          ferir(s, 6);
          atributo(s, 'presenca', 0.3);
          return 'O escrivão ouve, agradece e manda você embora. Na mesma noite, dois carregadores da feira esperam no beco e explicam, com os punhos, que o fiscal tem amigos no tribunal.';
        },
      },
      {
        texto: 'Pesar uma moeda na balança dele, na frente de todos',
        efeito(s) {
          atributo(s, 'presenca', 1);
          reputacao(s, 'yeonseong', 3);
          return 'A moeda pesa um terço a menos, e a feira inteira ri alto. Gak-su ri junto, guarda a balança na sacola e escreve o seu nome no caderno preto, devagar, para você ver cada letra.';
        },
      },
      {
        texto: 'Pagar de uma vez a taxa do filho da velha',
        disponivel: (s) => s.prata >= 25,
        exige: '25 de prata.',
        efeito(s) {
          s.prata -= 25;
          reputacao(s, 'yeonseong', 2);
          atributo(s, 'mente', 0.4);
          return 'Gak-su passa o recibo com a mesma letra bonita de sempre. A velha guarda o papel no avental e enche a sua mão de raiz seca. O filho dela está livre, e o fiscal continua com a balança torta para o próximo.';
        },
      },
      {
        texto: 'Propor ao fiscal uma parte do que ele cobra',
        efeito(s) {
          s.prata += 20;
          reputacao(s, 'yeonseong', -3);
          corromper(s, 1);
          return 'Gak-su sorri como quem reconhece um colega e conta vinte de prata na sua mão, tiradas da sacola onde guarda a balança. Da barraca, a velha das ervas vê a cena e cobre as ervas com um pano.';
        },
      },
    ],
  },
  {
    id: 'eco4-cais-o-preco-do-silencio',
    regiao: 'cais',
    titulo: 'O preço do silêncio',
    condicao: (s) => faz(s, 'pyo-calou', 2),
    texto: () =>
      'No fim do cais, o casco de uma barcaça queimada ainda fumega sobre a água. Pyo Dal-su olha para ele apoiado na bengala. "Um rezador da Lua Afogada me ofereceu o triplo do que você pagou pelo que a remadora trouxe do fundo", diz. "Eu recusei. Na mesma noite, isso pegou fogo."',
    opcoes: [
      {
        texto: 'Pagar a madeira de uma barcaça nova',
        disponivel: (s) => s.prata >= 40,
        exige: '40 de prata.',
        efeito(s) {
          s.prata -= 40;
          afeicao(s, 'pyo', 4);
          reputacao(s, 'cais', 3);
          return 'Os carpinteiros do cais começam a serrar no dia seguinte. Pyo escolhe para a barcaça nova o nome de uma remadora morta há trinta anos e não explica por quê.';
        },
      },
      {
        texto: 'Esperar o rezador voltar ao cais na lua nova',
        efeito(s) {
          passar(s, 2);
          afeicao(s, 'pyo', 2);
          iniciarCombate(s, 'rezador-lua', Math.max(2, s.reino), 'Na lua nova, um homem de manto escuro desce de uma barcaça sem lanterna e para quando vê você no banco de Pyo.');
          return 'Pyo diz que o rezador volta toda lua nova para ver se o velho mudou de ideia. Você passa duas semanas no banco dele, com a bengala dele no colo.';
        },
      },
      {
        texto: 'Agradecer a Pyo e lembrar que a barcaça era dele',
        efeito(s) {
          afeicao(s, 'pyo', -3);
          atributo(s, 'presenca', 0.5);
          return 'Pyo assente devagar, sem tirar os olhos da fumaça. "É verdade", diz. "Era minha." Ele volta para o barracão sem se despedir, e na lua seguinte já não guarda lugar para você no banco do cais.';
        },
      },
    ],
  },
  {
    id: 'eco4-estepe-o-poco-da-divisa',
    regiao: 'estepe',
    titulo: 'O poço da divisa',
    condicao: (s) => faz(s, 'redigiu-a-paz', 2),
    texto: () =>
      'Na borda da terra do sul, a única que o khan não cedeu no tratado, um poço ficou bem em cima da divisa. Cheon Ma-ri, lavradora de Yeonseong, e Uk Dal-han, cavaleiro do Sétimo Vento, seguram a mesma corda do balde. Cada um brande uma cópia dos termos, e as duas têm a sua letra. "Você escreveu", diz Dal-han. "Então decida."',
    opcoes: [
      {
        texto: 'Dar o poço ao cavaleiro, como o texto manda',
        efeito(s) {
          reputacao(s, 'estepe', 4);
          reputacao(s, 'yeonseong', -3);
          afeicao(s, 'khan', 1);
          return 'Você lê a linha em voz alta: a divisa passa pela pedra do norte, e o poço fica do lado de lá. Dal-han solta a corda com um sorriso curto. Ma-ri enrola a cópia dela e vai embora a pé, para buscar água a meio dia de distância.';
        },
      },
      {
        texto: 'Dar o poço à lavradora, que o cavou primeiro',
        efeito(s) {
          reputacao(s, 'yeonseong', 4);
          reputacao(s, 'estepe', -3);
          atributo(s, 'presenca', 0.4);
          return 'Você diz que quem cavou o poço vem antes de quem escreveu a linha, inclusive você. Ma-ri amarra o balde. Dal-han monta sem dizer nada, e à noite um batedor passa a galope perto da sua fogueira, só para mostrar que pode.';
        },
      },
      {
        texto: 'Propor que o poço sirva cada lado em dias alternados',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 12)) {
            reputacao(s, 'estepe', 3);
            reputacao(s, 'yeonseong', 3);
            atributo(s, 'presenca', 1);
            return 'Você risca no chão um calendário de sete marcas e entrega um pedaço de corda a cada um. Os dois discutem até o sol baixar e aceitam: dias pares para a estepe, ímpares para a lavoura. O acordo vira costume na linha do sul.';
          }
          ferir(s, 3);
          atributo(s, 'mente', 0.4);
          return 'Os dois recusam ao mesmo tempo e puxam a corda com tanta força que o balde volta e acerta o seu ombro. Quando você sai, eles ainda discutem, agora sobre qual dos dois ouviu menos.';
        },
      },
    ],
  },
  {
    id: 'eco4-agulhas-a-aprendiz-da-colher',
    regiao: 'agulhas',
    titulo: 'A aprendiz da colher',
    condicao: (s) => faz(s, 'contou-a-filha-do-febril', 2),
    texto: () =>
      'Na margem do Lago das Sete Agulhas, uma aprendiz de mangas amarradas espeta agulhas num boneco de palha, com uma colher de madeira presa no cinto. É a filha do homem que cantava nas Margens. Hong Ga-eun veio aprender com Bok Ye-rin a fechar os meridianos dos febris. "Você me contou a verdade", diz. "Agora preciso treinar em alguém que aguente."',
    opcoes: [
      {
        texto: 'Deixar que ela pratique os pontos em você',
        efeito(s) {
          ferir(s, 4);
          s.corrupcao = Math.max(0, s.corrupcao - 5);
          afeicao(s, 'ye-rin', 2);
          return 'Ga-eun erra o terceiro ponto e você sangra pelo nariz uma tarde inteira. No sétimo, o roxo das veias do seu pulso clareia. Bok Ye-rin assiste de longe e, pela primeira vez, corrige a aprendiz em voz alta.';
        },
      },
      {
        texto: 'Pagar as agulhas de prata que ela ainda não tem',
        disponivel: (s) => s.prata >= 20,
        exige: '20 de prata.',
        efeito(s) {
          s.prata -= 20;
          reputacao(s, 'agulhas', 4);
          afeicao(s, 'ye-rin', 1);
          return 'Vinte de prata compram um estojo de sete agulhas, do tamanho de um dedo a um palmo. Ga-eun as enfileira na esteira e escolhe a menor para começar. Ela guarda a colher no estojo, junto com elas.';
        },
      },
      {
        texto: 'Contar a ela tudo o que você viu de febris na Fenda',
        efeito(s) {
          atributo(s, 'mente', 0.8);
          reputacao(s, 'agulhas', 2);
          return 'Você fala do jeito que eles andam em linha reta, das canções, das veias do pescoço. Ga-eun anota tudo num caderno de pano. Bok Ye-rin escuta da porta e pede que você repita a parte das canções.';
        },
      },
    ],
  },
  {
    id: 'eco4-agulhas-o-mural-afundado',
    regiao: 'agulhas',
    titulo: 'O mural afundado',
    condicao: (s) => faz(s, 'ouviu-o-terceiro-golpe', 2),
    texto: () =>
      'Uma seca baixou o Lago das Sete Agulhas além do normal, e o telhado da escola afundada aparece inteiro. Pela água parada, Bok Ye-rin aponta uma parede pintada: duas figuras de costas uma para a outra, braços erguidos. Você se lembra do eco: "Dois... de costas... segurando." "Ninguém mergulha ali", ela avisa. "As paredes ainda fecham meridianos."',
    opcoes: [
      {
        texto: 'Mergulhar até a parede e olhar de perto',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 13)) {
            atributo(s, 'mente', 1.5);
            atributo(s, 'fluxo', 0.5);
            return 'Debaixo da água, a pintura fica clara: as duas figuras não lutam. Seguram juntas, acima da cabeça, uma risca preta pintada no céu. Você sobe sem ar e com a certeza de que viu o fim do Duelo do Rio.';
          }
          ferir(s, 8);
          corromper(s, 2);
          return 'A meio caminho da parede, os traços pintados parecem se mexer, e um frio fecha o seu peito por dentro. Ye-rin puxa você pela gola de volta à margem. Os pontos da pintura ainda doem no seu pulso dias depois.';
        },
      },
      {
        texto: 'Pedir a Ye-rin que leia a pintura para você',
        efeito(s) {
          afeicao(s, 'ye-rin', 2);
          atributo(s, 'mente', 0.8);
          return 'Ye-rin fala devagar, olhando a água: os meridianos pintados são de dois corpos ligados pelas mãos, na postura de quem segura um peso acima de si. "A Rainha não pintava inimigos", diz. "Pintava quem ia precisar dela."';
        },
      },
      {
        texto: 'Pagar uma agulheira para calar o eco no seu ouvido',
        disponivel: (s) => s.prata >= 25,
        exige: '25 de prata.',
        efeito(s) {
          s.prata -= 25;
          reputacao(s, 'agulhas', 2);
          atributo(s, 'fluxo', 0.4);
          return 'Uma agulheira fecha um ponto atrás da sua orelha com uma agulha fria. A frase do abismo, que voltava toda noite antes de dormir, para de repetir. Na primeira noite, você dorme até o sol bater na esteira.';
        },
      },
    ],
  },
];
