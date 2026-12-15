import { afeicao, atributo, corromper, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, estacao, passar } from '../core/tempo';
import { qiMax } from '../core/cultivo';
import { iniciarCombate } from '../core/combate';
import type { Evento } from './eventos';

/**
 * Mosteiro da Lamparina Fria: 4 eventos do arco "A Lamparina que Não Apaga" (só para monges)
 * e 6 eventos avulsos do planalto.
 */
export const EVENTOS_LAMPARINA: Evento[] = [
  // ——— Arco: A Lamparina que Não Apaga ———
  {
    id: 'lamparina-vigilia-do-braseiro',
    regiao: 'lamparina',
    titulo: 'A vigília da lamparina',
    condicao: (s) => s.seita === 'lamparina-fria',
    texto: () =>
      'No salão alto do mosteiro arde uma lamparina de bronze que, dizem os monges, não apaga desde que o mosteiro foi fundado, nos anos da febre. Cabe a você a vigília da madrugada. Lá pelas tantas, você nota que a chama não sobe reta: ela se inclina para o norte, na direção do abismo, como um cachorro que ouve o dono chamar.',
    opcoes: [
      {
        texto: 'Ficar diante dela até o amanhecer, olhando só a chama',
        efeito(s) {
          marcar(s, 'chama-inclinada');
          atributo(s, 'mente', 1);
          passar(s, 1);
          return 'A noite inteira a chama se inclina e se endireita, no ritmo exato de uma respiração que não é a sua. Ao raiar do dia, você tem certeza de que ela está viva.';
        },
      },
      {
        texto: 'Soltar a base da lamparina para ver o que há embaixo',
        efeito(s) {
          marcar(s, 'chama-inclinada');
          marcar(s, 'viu-o-ralo');
          reputacao(s, 'lamparina', -3);
          return 'Sob a base, um ralo estreito desce na rocha, e dele sobe um cheiro de ferro molhado. Um monge velho vê você de joelhos no chão e pergunta, baixo, se a curiosidade já passou. Você devolve a base ao lugar.';
        },
      },
      {
        texto: 'Cochilar e deixar a chama cuidar de si',
        efeito(s) {
          s.qi = Math.max(0, s.qi - 4);
          marcar(s, 'chama-inclinada');
          passar(s, 1);
          return 'Antes de cochilar, você viu a chama se inclinar para o norte. Você acorda com a cabeça no ombro e a boca seca. A chama está igual, e ninguém notou nada. Só você sabe que, por uma hora, o mosteiro dependeu de alguém que dormia.';
        },
      },
    ],
  },
  {
    id: 'lamparina-oleo-roxo',
    regiao: 'lamparina',
    titulo: 'O óleo da lamparina',
    condicao: (s) => s.seita === 'lamparina-fria' && tem(s, 'chama-inclinada'),
    texto: () =>
      'Irmão Seo-dam, o monge que cuida do óleo, chama você ao porão. No barril há um fio roxo boiando. "Uma gota de água da Fenda por tigela de óleo, desde sempre", ele diz. "É isso que a mantém acesa. Se o Abade soubesse que alguém de fora do círculo sabe, ele não castigaria. Ficaria triste, e eu prefiro o castigo."',
    opcoes: [
      {
        texto: 'Prometer silêncio e ajudar a misturar',
        efeito(s) {
          marcar(s, 'segredo-do-oleo');
          const c = corromper(s, 2);
          atributo(s, 'fluxo', 0.8);
          return `Você mede a gota com um conta-gotas de osso, de mãos firmes. O Qi selvagem que sobe do barril roça seus dedos.`;
        },
      },
      {
        texto: 'Exigir que o Abade seja avisado',
        efeito(s) {
          marcar(s, 'segredo-do-oleo');
          marcar(s, 'contou-ao-abade');
          afeicao(s, 'abade', 3);
          reputacao(s, 'lamparina', -2);
          return 'Seo-dam baixa os olhos e vai com você até o terraço. O Abade ouve tudo, e a única coisa que diz é "Eu sabia do óleo. Esperava que alguém me contasse". Os outros monges passam a evitar seu olhar.';
        },
      },
      {
        texto: 'Encher um frasco do óleo e guardar para você',
        efeito(s) {
          marcar(s, 'segredo-do-oleo');
          marcar(s, 'roubou-o-oleo');
          s.qi = Math.min(qiMax(s), s.qi + 15);
          const c = corromper(s, 5);
          afeicao(s, 'abade', -3);
          return `Um gole escondido enche seu peito de calor e de Qi, e o Abade, no dia seguinte, olha para a sua boca antes de olhar para os seus olhos.`;
        },
      },
    ],
  },
  {
    id: 'lamparina-chama-fraca',
    regiao: 'lamparina',
    titulo: 'A chama que treme',
    condicao: (s) => s.seita === 'lamparina-fria' && tem(s, 'segredo-do-oleo') && s.reino >= 1,
    texto: () =>
      'Numa noite de vento de neve, a lamparina estremece e encolhe até virar um grão azul. Seo-dam chora sem barulho. O Abade está de pé diante dela, sem sombra, mais transparente do que você já viu. "A Fenda alargou", ele diz. "Meu fio com ela se afrouxa. Alguém precisa segurar a chama esta noite."',
    opcoes: [
      {
        texto: 'Dar o seu próprio Qi à chama, até o fim',
        efeito(s) {
          s.qi = 0;
          s.saude = Math.max(1, s.saude - 10);
          marcar(s, 'segurou-a-chama');
          afeicao(s, 'abade', 6);
          reputacao(s, 'lamparina', 8);
          s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-chama-no-seu-nome' });
          return 'Você põe as duas mãos no bronze e esvazia o corpo. A chama sobe, azul, depois amarela, depois quente. Você acorda no chão com o Abade tapando suas mãos com um pano.';
        },
      },
      {
        texto: 'Descer pela garganta do planalto para buscar água da Fenda fresca',
        efeito(s) {
          marcar(s, 'buscou-agua-da-fenda');
          passar(s, 3);
          const c = corromper(s, 6);
          s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-chama-no-seu-nome' });
          return `Três semanas na neve e na pedra, descendo por uma garganta onde o Qi selvagem escorre pelas paredes, e um jarro de barro tampado com cera derretida. Você chega ao mosteiro com a chama ainda azul e o frio nos ossos.`;
        },
      },
      {
        texto: 'Deixar que a chama decida',
        efeito(s) {
          marcar(s, 'deixou-a-chama');
          afeicao(s, 'abade', -5);
          reputacao(s, 'lamparina', -6);
          s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-chama-no-seu-nome' });
          return 'Você fica de braços cruzados, e o salão inteiro vê. Depois de uma hora, a chama volta sozinha, fraca, humilhada. Ninguém diz uma palavra, mas o Abade deixa de escalar você para a vigília por um bom tempo.';
        },
      },
    ],
  },
  {
    id: 'lamparina-chama-no-seu-nome',
    regiao: 'lamparina',
    soAgenda: true,
    titulo: 'A lamparina diz seu nome',
    texto: (s) =>
      tem(s, 'segurou-a-chama')
        ? 'Dois anos depois, o Abade entrega a você a chave do salão alto. "A chama te conhece. Ela mesma se inclina quando você entra."'
        : tem(s, 'buscou-agua-da-fenda')
          ? 'Dois anos depois, o Abade entrega a você a chave do salão alto. "Você nos trouxe a água que faltava. A chama mudou de cor por sua causa; veja."'
          : 'Dois anos depois, o Abade chama você ao salão alto. A chama continua acesa, mas encolhida. "Ela perdoa mais que os monges", ele diz. "Vamos ver se você sabe pedir."',
    opcoes: [
      {
        texto: 'Assumir a guarda da lamparina por um ano',
        efeito(s) {
          marcar(s, 'guardiao-da-chama');
          atributo(s, 'fluxo', 1.5);
          s.corrupcao = Math.max(0, s.corrupcao - 6);
          passar(s, 48);
          return 'Um ano inteiro sem ver o amanhecer fora do salão alto, alimentando a chama com o seu fôlego. Quando sai, o vento parece um grito depois de tanto silêncio.';
        },
      },
      {
        texto: 'Pedir que o Abade ensine você a acalmar o Qi selvagem',
        efeito(s) {
          marcar(s, 'aluno-do-abade');
          s.agenda.push({ ano: ano(s) + 3, id: 'eco-o-ritmo-da-chama' });
          passar(s, 2);
          atributo(s, 'mente', 1);
          afeicao(s, 'abade', 4);
          s.corrupcao = Math.max(0, s.corrupcao - 10);
          return 'O Abade leva você ao terraço e passa duas semanas dizendo quase nada. No fim, você reconhece o ritmo da chama dentro do peito.';
        },
      },
      {
        texto: 'Dizer que prefere deixar a chama para quem quer',
        efeito(s) {
          reputacao(s, 'lamparina', -2);
          s.prata += 10;
          return 'O Abade aceita sem comentar. No dia seguinte, a cozinha deixa na sua esteira uma sacola de dez moedas, a paga atrasada do inverno. O recado é claro.';
        },
      },
    ],
  },

  // ——— Eventos avulsos do planalto ———
  {
    id: 'lamparina-viajantes-na-neve',
    regiao: 'lamparina',
    titulo: 'Viajantes na neve',
    texto: () =>
      'Uma tempestade de granizo pega uma caravana de três mulas na subida do planalto. Do portão, você ouve o berro de um menino e a corneta fraca de um tropeiro. Os monges de guarda hesitam: o regulamento manda abrir o portão só depois do canto, e a ordem para abrir em tempestade é do Abade, que está em meditação.',
    opcoes: [
      {
        texto: 'Descer correndo com uma corda e puxar as mulas',
        efeito(s) {
          s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-o-tropeiro-volta' });
          if (teste(s, ['corpo'], 8)) {
            reputacao(s, 'lamparina', 4);
            s.prata += 8;
            return 'Você ata a corda ao batente do portão e traz o menino, depois o tropeiro, depois uma mula inteira que ninguém pensava salvar. O tropeiro deixa oito de prata na sua mão.';
          }
          ferir(s, 7);
          reputacao(s, 'lamparina', 2);
          return 'O granizo abre sua testa e você escorrega duas vezes, mas o menino chega ao portão e os monges, vendo você sangrar, finalmente abrem.';
        },
      },
      {
        texto: 'Acender a lanterna do portão e cantar a toda voz',
        efeito(s) {
          s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-o-tropeiro-volta' });
          atributo(s, 'presenca', 0.8);
          passar(s, 1);
          return 'Você canta o que lembra de uma canção do Baixio, fora do tom, até a voz falhar. Os viajantes seguem a luz e chegam sozinhos. Os monges olham torto para a cantoria, mas ninguém reclama.';
        },
      },
      {
        texto: 'Respeitar o regulamento e esperar o canto',
        efeito(s) {
          atributo(s, 'mente', 0.4);
          reputacao(s, 'lamparina', 1);
          return 'Você fica de pé, no escuro, ouvindo a corneta enfraquecer. Quando o portão abre, a mula do meio já não se mexe. O monge de guarda anota o nome dela numa tábua de cera. Você aprende o que o regulamento custa.';
        },
      },
    ],
  },
  {
    id: 'lamparina-monge-do-silencio',
    regiao: 'lamparina',
    titulo: 'O monge do voto de silêncio',
    condicao: (s) => s.reino >= 1,
    texto: () =>
      'Num canto do claustro vive um monge que não fala há onze anos. Ele limpa o mesmo trecho de chão toda manhã, e quem passa por ele sente o ar mudar. Dizem que o voto dele protege o mosteiro de algo. Ninguém sabe do quê.',
    opcoes: [
      {
        texto: 'Limpar o chão ao lado dele por um mês, sem perguntar nada',
        efeito(s) {
          atributo(s, 'fluxo', 1.2);
          s.corrupcao = Math.max(0, s.corrupcao - 3);
          passar(s, 4);
          return 'No vigésimo dia, ele ajeita seu pulso na vassoura e nada mais. No trigésimo, você percebe que respira no ritmo dele.';
        },
      },
      {
        texto: 'Provocar o monge até ele quebrar o voto',
        efeito(s) {
          reputacao(s, 'lamparina', -6);
          marcar(s, 'quebrou-o-silencio');
          s.agenda.push({ ano: ano(s) + 4, id: 'lamparina-o-silencio-responde' });
          atributo(s, 'presenca', 0.5);
          return 'Você insulta a mãe dele, a seita dele, o chão que ele limpa. Ele ergue os olhos, abre a boca e diz, em voz de gelo: "Pare." Todos no claustro ouvem. Os olhares no claustro mudam.';
        },
      },
      {
        texto: 'Deixar um bilhete debaixo da vassoura dele',
        efeito(s) {
          atributo(s, 'mente', 0.8);
          marcar(s, 'bilhete-do-silencio');
          s.agenda.push({ ano: ano(s) + 4, id: 'lamparina-o-silencio-responde' });
          return 'No dia seguinte, a vassoura está no mesmo lugar, e o bilhete sumiu. Na manhã depois, uma pedrinha lisa fica na sua esteira. Você não sabe o que ela significa, mas guarda.';
        },
      },
    ],
  },
  {
    id: 'lamparina-fugitivo-da-lamina',
    regiao: 'lamparina',
    titulo: 'O discípulo que fugiu de Ohak',
    condicao: (s) => (s.reputacao.ohak ?? 0) >= 3 || s.seita === 'lamina-serena',
    texto: () =>
      'Um rapaz de túnica cinza, com o selo da Lâmina Serena rasgado do peito, aparece na cozinha do mosteiro pedindo abrigo. Ele fugiu de um castigo que não quer descrever. Dois dias depois, um mensageiro de Ohak chega perguntando por ele.',
    opcoes: [
      {
        texto: 'Entregar o rapaz ao mensageiro',
        efeito(s) {
          reputacao(s, 'ohak', 5);
          reputacao(s, 'lamparina', -5);
          marcar(s, 'entregou-o-fugitivo');
          return 'O rapaz olha você sem acusar, e isso é pior. O mensageiro agradece com um selo de recomendação para Ohak. Na cozinha, o silêncio dura uma semana inteira.';
        },
      },
      {
        texto: 'Esconder o rapaz no depósito de lenha',
        efeito(s) {
          afeicao(s, 'abade', 2);
          reputacao(s, 'lamparina', 4);
          reputacao(s, 'ohak', -4);
          marcar(s, 'escondeu-o-fugitivo');
          s.agenda.push({ ano: ano(s) + 3, id: 'lamparina-o-rapaz-de-ohak' });
          return 'O mensageiro revira o mosteiro com cortesia e sai de mãos vazias. O Abade não pergunta como você sabia onde pôr o rapaz, o que quer dizer que sabe.';
        },
      },
      {
        texto: 'Treinar com o rapaz, contra todas as regras, antes de ele partir',
        efeito(s) {
          atributo(s, 'corpo', 0.8);
          atributo(s, 'mente', 0.5);
          passar(s, 2);
          return 'Durante duas semanas, de madrugada, ele ensina o primeiro corte de Ohak e você lhe mostra o seu jeito de respirar. Numa manhã, o rapaz some, e deixa a espada de madeira dele no seu travesseiro.';
        },
      },
    ],
  },
  {
    id: 'lamparina-sino-de-gelo',
    regiao: 'lamparina',
    titulo: 'O sino de gelo',
    condicao: (s) => estacao(s) === 'Inverno',
    texto: () =>
      'Todo inverno, no dia mais curto do ano, os monges sobem ao penhasco e tocam um sino que a própria geada fabricou, uma pera de gelo azul do tamanho de um homem. Quem acerta o sino na nota certa ouve a Fenda responder, lá longe.',
    opcoes: [
      {
        texto: 'Bater com a palma da mão aberta, no tom do vento',
        efeito(s) {
          if (teste(s, ['fluxo', 'mente'], 11)) {
            atributo(s, 'fluxo', 1);
            s.corrupcao = Math.max(0, s.corrupcao - 5);
            return 'A nota sai limpa e funda. Do fundo do planalto, vem um eco que ninguém tinha escutado antes: o rio, bem baixinho, falando. Seus meridianos esfriam e aliviam.';
          }
          ferir(s, 5);
          return 'O sino estala, uma lasca cai na sua palma e você vê sangue na geada. Ninguém ri, mas o gelo ao redor das suas mãos demora a derreter.';
        },
      },
      {
        texto: 'Ficar ouvindo os outros e anotar a nota de cada um',
        efeito(s) {
          atributo(s, 'mente', 1.2);
          return 'Cada monge acerta uma nota diferente, e as notas mudam a cada ano. Você anota doze notas, e percebe que o sino soa como uma contagem de quem ainda está vivo.';
        },
      },
      {
        texto: 'Quebrar uma lasca do sino para vender na cidade',
        efeito(s) {
          s.prata += 25;
          reputacao(s, 'lamparina', -8);
          marcar(s, 'quebrou-o-sino');
          s.agenda.push({ ano: ano(s) + 2, id: 'eco-a-nota-que-falta' });
          return 'O mercador de Yeonseong paga vinte e cinco de prata pela lasca azul, sem perguntar de onde veio. O sino de gelo, no inverno seguinte, toca uma nota a menos. Todo o mosteiro ouve a falta.';
        },
      },
    ],
  },
  {
    id: 'lamparina-caldo-dos-febris',
    regiao: 'lamparina',
    titulo: 'O caldo dos febris',
    texto: () =>
      'Na cozinha do mosteiro ferve, desde a madrugada, um caldo de raiz amarga e casca de bambu seco, o único remédio que acalma a febre de Qi sem tornar o doente dependente dele. A cozinheira, Irmã Moon-ja, tem uma colher de pau gasta pela mão e olhos que não perdoam desperdício.',
    opcoes: [
      {
        texto: 'Pedir para aprender a receita',
        efeito(s) {
          marcar(s, 'receita-do-caldo');
          s.agenda.push({ ano: ano(s) + 3, id: 'eco-o-caldo-no-baixio' });
          atributo(s, 'mente', 0.6);
          s.saude = Math.min(s.saudeMax, s.saude + 10);
          passar(s, 2);
          return 'Irmã Moon-ja ensina duas semanas de descascar raiz com a faca torta, sem uma só explicação. No fim, você sabe de cor o ponto do caldo.';
        },
      },
      {
        texto: 'Trabalhar de ajudante na cozinha por um mês',
        efeito(s) {
          s.prata += 14;
          reputacao(s, 'lamparina', 3);
          passar(s, 4);
          return 'Descascar, lavar, carregar a lenha. Pagam em arroz e catorze moedas, e ninguém reclama.';
        },
      },
      {
        texto: 'Levar uma panela escondida para vender aos febris da cidade',
        efeito(s) {
          s.prata += 30;
          reputacao(s, 'yeonseong', 3);
          reputacao(s, 'lamparina', -5);
          return 'Em Yeonseong, a panela rende trinta de prata e uma fila de doentes agradecidos. No planalto, Irmã Moon-ja conta os litros que faltam e sabe exatamente quem foi.';
        },
      },
    ],
  },
  {
    id: 'lamparina-peregrina-da-lua',
    regiao: 'lamparina',
    titulo: 'A peregrina de olhos roxos',
    condicao: (s) => s.corrupcao >= 6 || (s.reputacao.bambuzal ?? 0) >= 3,
    texto: () =>
      'Uma mulher de manto escuro bate à porta do mosteiro pedindo uma cama por três noites. Os olhos dela têm o roxo apagado dos que bebem da tigela de prata do Bambuzal. "Fujo do Culto", ela diz. "E eles me seguem."',
    opcoes: [
      {
        texto: 'Dar a ela a sua esteira e dormir no corredor',
        efeito(s) {
          reputacao(s, 'bambuzal', 2);
          reputacao(s, 'lamparina', 3);
          marcar(s, 'abrigou-a-peregrina');
          s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-a-peregrina-escreve' });
          return 'Na terceira manhã a esteira está arrumada e a mulher já foi. No lugar, um frasco de vidro roxo e três agulhas finas. Os monges, a custo, concordam que você acertou, e o Culto, de longe, não vai esquecer.';
        },
      },
      {
        texto: 'Interrogar a mulher sobre os planos do Culto',
        efeito(s) {
          atributo(s, 'mente', 1);
          marcar(s, 'sabe-dos-planos-do-culto');
          return 'Entre soluços, ela conta que o patriarca Dok Gu-ryong anda comprando água da Fenda com ouro de Yeonseong, e que o Clã Mok vende. O que você ouviu não é segredo, mas ninguém tinha juntado as pontas.';
        },
      },
      {
        texto: 'Chamar os monges para prendê-la até o Culto vir buscar',
        efeito(s) {
          reputacao(s, 'bambuzal', -6);
          reputacao(s, 'lamparina', -6);
          iniciarCombate(s, 'rezador-lua', Math.max(1, s.reino), 'Um rezador sobe o planalto atrás da fugitiva. Ao ver você no portão, entende quem a entregou, e saca a faca de osso.');
          return 'Os monges prendem a mulher no depósito e mandam aviso. O Culto aparece depressa, e não vem de mãos abertas.';
        },
      },
    ],
  },
];
