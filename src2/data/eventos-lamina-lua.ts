import { afeicao, atributo, corromper, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import { qiMax } from '../core/cultivo';
import { calcularSaudeMax } from '../core/estado';
import type { Evento } from './eventos';

/**
 * Dois arcos curtos de seita e dois eventos avulsos.
 * - Lâmina Serena (Ohak): "A Muralha de Espadas", 4 eventos, só para discípulos.
 * - Culto da Lua Afogada (Bambuzal): "A Tigela de Prata", 4 eventos, só para irmãos do rio.
 */
export const EVENTOS_LAMINA_LUA: Evento[] = [
  // ——— Lâmina Serena: A Muralha de Espadas ———
  {
    id: 'ohak-prova-dos-degraus',
    regiao: 'ohak',
    titulo: 'A prova dos mil degraus',
    condicao: (s) => s.seita === 'lamina-serena',
    texto: () =>
      'Todo discípulo externo sobe uma vez os mil degraus da escadaria de Ohak com a espada de madeira nas costas, sem parar e sem apoio. O mestre-chefe Yeom Sa-hyeon espera no topo, sentado de pernas cruzadas, olhando o vale como quem conta quantos já subiram antes de você.',
    opcoes: [
      {
        texto: 'Subir sem parar, no ritmo da respiração',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 12)) {
            atributo(s, 'corpo', 1.2);
            reputacao(s, 'ohak', 5);
            marcar(s, 'subiu-os-degraus');
            return 'No degrau seiscentos, as pernas gritam. No oitocentos, você deixa de ouvi-las. No topo, Yeom Sa-hyeon só ergue a sobrancelha, e para ele isso é uma coroa.';
          }
          ferir(s, 6);
          atributo(s, 'corpo', 0.5);
          marcar(s, 'subiu-os-degraus');
          return 'No degrau novecentos, o joelho cede e você termina de quatro, a espada de madeira arrastando atrás. Chega ao topo sem dignidade e sem desistir, e o mestre não desvia o olhar.';
        },
      },
      {
        texto: 'Parar no meio para ajudar um discípulo caído',
        efeito(s) {
          reputacao(s, 'ohak', 2);
          atributo(s, 'presenca', 0.8);
          marcar(s, 'subiu-os-degraus');
          marcar(s, 'ajudou-na-escadaria');
          return 'Você carrega um rapaz de Yeonseong nas costas por trezentos degraus, e o regulamento diz que isso invalida a prova. O mestre-chefe, no topo, olha para vocês dois e não anota nada.';
        },
      },
      {
        texto: 'Cortar caminho por uma trilha de cabras e chegar primeiro',
        efeito(s) {
          reputacao(s, 'ohak', -5);
          s.prata += 5;
          marcar(s, 'subiu-os-degraus');
          marcar(s, 'trapaceou-na-escadaria');
          return 'Você chega ao topo antes de todos e sem suar. Um rapaz que apostou cinco moedas no último colocado paga a você sem entender como perdeu, e um discípulo mais velho olha a sua túnica sem uma gota de suor.';
        },
      },
    ],
  },
  {
    id: 'ohak-sala-das-espadas-quebradas',
    regiao: 'ohak',
    titulo: 'A sala das espadas quebradas',
    condicao: (s) => s.seita === 'lamina-serena' && tem(s, 'subiu-os-degraus'),
    texto: () =>
      'Semanas depois da prova, um ancião leva você a uma sala sem janelas onde, pendurados em fios, balançam centenas de cabos de espada sem lâmina. Cada cabo tem uma etiqueta com um nome e um ano. "São os que entraram na Muralha", diz ele. "Não é lugar de entrar com pressa."',
    opcoes: [
      {
        texto: 'Ler as etiquetas, uma por uma, até o fim',
        efeito(s) {
          atributo(s, 'mente', 1);
          marcar(s, 'leu-as-etiquetas');
          passar(s, 1);
          return 'Você conta duzentos e doze nomes. Os nomes mais antigos estão separados por décadas; os mais novos, por meses. Alguém apertou o ritmo e não avisou os discípulos.';
        },
      },
      {
        texto: 'Perguntar ao ancião o que significa "entrar na Muralha"',
        efeito(s) {
          marcar(s, 'perguntou-sobre-a-muralha');
          reputacao(s, 'ohak', -2);
          return 'O ancião sorri sem alegria: "Quem pergunta cedo demais, parte cedo demais. Quando for a sua hora, Yeom Sa-hyeon explica." Ele nunca mais olha direto para você.';
        },
      },
      {
        texto: 'Ficar em silêncio e rezar pelos nomes',
        efeito(s) {
          atributo(s, 'fluxo', 0.8);
          reputacao(s, 'ohak', 3);
          return 'Você junta as mãos e respira devagar. O ancião, que esperava medo, só vê respeito. Ao sair, ele toca seu ombro: "Os de agora ainda sabem calar."';
        },
      },
    ],
  },
  {
    id: 'ohak-conselho-da-muralha',
    regiao: 'ohak',
    titulo: 'O conselho da Muralha',
    condicao: (s) => s.seita === 'lamina-serena' && s.reino >= 1 && tem(s, 'subiu-os-degraus'),
    texto: () =>
      'No pátio principal, Yeom Sa-hyeon reúne os discípulos. "A Fenda cresceu este ano. Vamos erguer uma nova Muralha de Espadas, e precisamos de cem espadas livres." Ele não pede voluntários. Pede quem aguenta. Na Lâmina Serena, a diferença nunca foi pequena.',
    opcoes: [
      {
        texto: 'Dar um passo à frente e oferecer a espada',
        efeito(s) {
          marcar(s, 'voluntario-da-muralha');
          reputacao(s, 'ohak', 8);
          atributo(s, 'corpo', 0.8);
          s.agenda.push({ ano: ano(s) + 2, id: 'ohak-o-preco-da-muralha' });
          return 'Seu passo ecoa no pátio calado. Yeom Sa-hyeon assente sem sorrir e a sua espada ganha um nó de seda branca. Nos dias seguintes, os mais velhos falam com você em voz baixa.';
        },
      },
      {
        texto: 'Perguntar em público quanto a Muralha custa',
        efeito(s) {
          marcar(s, 'questionou-yeom');
          reputacao(s, 'ohak', -4);
          atributo(s, 'presenca', 1);
          s.agenda.push({ ano: ano(s) + 2, id: 'ohak-o-preco-da-muralha' });
          return 'O pátio gela. Yeom Sa-hyeon responde com franqueza: "Um em cada três de vocês, em dez anos. Eu pago o primeiro." Ele não diz mais nada, mas a resposta fica no ar, e alguns discípulos, depois, a repetem baixinho.';
        },
      },
      {
        texto: 'Ficar em silêncio e anotar quem se oferece',
        efeito(s) {
          marcar(s, 'anotou-os-voluntarios');
          atributo(s, 'mente', 1);
          s.agenda.push({ ano: ano(s) + 2, id: 'ohak-o-preco-da-muralha' });
          return 'Dezenas de discípulos dão um passo à frente. Os nomes estão na sua lista, e você sabe que, dois invernos depois, muitos não estarão mais ali para conferi-la.';
        },
      },
    ],
  },
  {
    id: 'ohak-o-preco-da-muralha',
    regiao: 'ohak',
    soAgenda: true,
    titulo: 'O preço da Muralha',
    condicao: (s) => s.seita === 'lamina-serena',
    texto: (s) =>
      tem(s, 'voluntario-da-muralha')
        ? 'A noite da Muralha chega. Cem espadas em círculo, cem discípulos de olhos fechados, e no centro um buraco no ar por onde sobe o Qi selvagem. Quando Yeom Sa-hyeon começa a recitar, você sente a vida escorrer pela espada, um pouco de cada dia que ainda teria.'
        : 'Dois invernos depois da convocação, o círculo da Muralha foi erguido sem você. Yeom Sa-hyeon chama você à beira dele e deixa que o veja: cem discípulos de olhos fechados, mais pálidos a cada respiração. "É assim que se sela", ele diz. "E é o que pago, sem queixa, pelo reino."',
    opcoes: [
      {
        texto: 'Aceitar o preço e manter a espada firme',
        disponivel: (s) => tem(s, 'voluntario-da-muralha'),
        exige: 'Ter se oferecido para a Muralha.',
        efeito(s) {
          marcar(s, 'jurou-a-muralha');
          atributo(s, 'corpo', 1.5);
          s.desgaste += 10;
          s.saudeMax = calcularSaudeMax(s);
          s.saude = Math.min(s.saude, s.saudeMax);
          reputacao(s, 'ohak', 8);
          return 'A espada vibra, os cem discípulos respiram juntos, e algo imenso se fecha um dedo. A espada nunca mais pesou tão pouco, e o corpo, de agora em diante, vai durar menos do que devia.';
        },
      },
      {
        texto: 'Cortar o fio de seda da sua espada e recusar a Muralha',
        disponivel: (s) => tem(s, 'voluntario-da-muralha'),
        exige: 'Ter se oferecido para a Muralha.',
        efeito(s) {
          marcar(s, 'recusou-a-muralha');
          reputacao(s, 'ohak', -10);
          atributo(s, 'mente', 1.5);
          return 'O fio de seda cai e o círculo vacila por um instante. Yeom Sa-hyeon abre os olhos e olha você sem raiva, só com cansaço. "Cada fio que cai custa um discípulo a mais." Você sai do pátio de cabeça erguida e peso nas costas.';
        },
      },
      {
        texto: 'Pedir a Yeom Sa-hyeon um lugar no círculo, mesmo atrasado',
        disponivel: (s) => !tem(s, 'voluntario-da-muralha'),
        exige: 'Não ter se oferecido antes.',
        efeito(s) {
          marcar(s, 'entrou-tarde-na-muralha');
          atributo(s, 'corpo', 1);
          s.desgaste += 6;
          s.saudeMax = calcularSaudeMax(s);
          s.saude = Math.min(s.saude, s.saudeMax);
          reputacao(s, 'ohak', 6);
          return 'Yeom Sa-hyeon olha você por um longo instante e abre um espaço na roda, entre dois discípulos de olhos fechados. A espada que ele põe na sua mão é velha e pesa pouco. Quando o canto termina, você tem o corpo mais forte e a certeza de que vai envelhecer mais depressa.';
        },
      },
      {
        texto: 'Ficar de fora do círculo, em silêncio, até o fim da noite',
        disponivel: (s) => !tem(s, 'voluntario-da-muralha'),
        exige: 'Não ter se oferecido antes.',
        efeito(s) {
          marcar(s, 'viu-a-muralha-de-fora');
          atributo(s, 'mente', 1.2);
          return 'Você fica de pé, no escuro, até o último discípulo abrir os olhos. Nenhum deles olha para você. Alguns têm cabelos que não eram brancos de manhã. Você guarda cada rosto.';
        },
      },
      {
        texto: 'Deixar a Lâmina Serena naquela mesma noite',
        efeito(s) {
          s.seita = null;
          marcar(s, 'deixou-a-lamina');
          reputacao(s, 'ohak', -15);
          atributo(s, 'presenca', 1);
          s.prata += 10;
          return 'Você deixa a túnica cinza dobrada na esteira, com a espada de madeira por cima, e desce a escadaria no escuro. Um velho porteiro enfia dez moedas na sua mão sem dizer palavra.';
        },
      },
    ],
  },

  // ——— Culto da Lua Afogada: A Tigela de Prata ———
  {
    id: 'bambuzal-primeiro-gole',
    regiao: 'bambuzal',
    titulo: 'O primeiro gole da tigela',
    condicao: (s) => s.seita === 'lua-afogada',
    texto: () =>
      'Na clareira central do Bambuzal Negro, o patriarca Dok Gu-ryong estende a tigela de prata e a enche com a água roxa que um rezador trouxe do fundo da Fenda. "O Culto não pede fé", ele diz. "Pede que você beba e depois conte o que sentiu."',
    opcoes: [
      {
        texto: 'Beber até o fundo',
        efeito(s) {
          const c = corromper(s, 8);
          s.qi = Math.min(qiMax(s), s.qi + 30);
          marcar(s, 'bebeu-ate-o-fundo');
          marcar(s, 'bebeu-lua');
          afeicao(s, 'dok', 4);
          return `A água desce como um fio de brasa e abre uma porta no meio do peito. Você sente o bambu respirar, a névoa respirar, o próprio rio respirar. Dok sorri.`;
        },
      },
      {
        texto: 'Beber só um gole e devolver a tigela',
        efeito(s) {
          const c = corromper(s, 3);
          s.qi = Math.min(qiMax(s), s.qi + 12);
          atributo(s, 'mente', 0.6);
          marcar(s, 'bebeu-pouco');
          marcar(s, 'bebeu-lua');
          return `O gole é amargo, quente, e a clareira se inclina por um instante. O patriarca estuda o seu rosto sem dizer nada.`;
        },
      },
      {
        texto: 'Fingir que bebe e cuspir a água num pano escondido',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 10)) {
            marcar(s, 'fingiu-o-gole');
            atributo(s, 'presenca', 0.8);
            return 'A tigela volta vazia, o pano guarda o gosto de ferro, e Dok bate no seu ombro como se você já fosse de casa. ';
          }
          marcar(s, 'fingiu-o-gole');
          afeicao(s, 'dok', -4);
          reputacao(s, 'bambuzal', -4);
          return 'O pano escondido escorrega da manga e cai aos pés de Dok, roxo e encharcado. Ele sorri sem raiva: "O rio não se deixa enganar por quem sabe ouvi-lo." Os outros irmãos viram o rosto.';
        },
      },
    ],
  },
  {
    id: 'bambuzal-a-irma-que-esvaziou',
    regiao: 'bambuzal',
    titulo: 'A irmã que esvaziou',
    condicao: (s) => s.seita === 'lua-afogada' && (tem(s, 'bebeu-ate-o-fundo') || tem(s, 'bebeu-pouco') || tem(s, 'fingiu-o-gole')),
    texto: () =>
      'Uma irmã de seita, Yoo-seul, que bebeu da tigela todos os dias por três anos, está sentada à beira do poço, com o olhar vazio de quem escuta um som que mais ninguém ouve. A pele dela é branca como casca de ovo, e as veias, de um roxo que se mexe. "Ele disse que o fim é bonito", ela murmura. "É feio."',
    opcoes: [
      {
        texto: 'Ficar a noite inteira ao lado dela, com chá de raiz amarga',
        efeito(s) {
          s.qi = Math.max(0, s.qi - 6);
          s.corrupcao = Math.max(0, s.corrupcao - 2);
          reputacao(s, 'bambuzal', 3);
          marcar(s, 'salvou-yoo-seul');
          s.agenda.push({ ano: ano(s) + 3, id: 'bambuzal-yoo-seul-volta' });
          return 'Você ferve a raiz na fogueira, ajuda a irmã a engolir, segura a cabeça dela nos joelhos e gasta o seu Qi para acalmar o dela até o amanhecer. De manhã ela olha para você de verdade e diz: "Obrigada". No Bambuzal, quem diz isso é raro.';
        },
      },
      {
        texto: 'Avisar os anciões do Culto e deixar que eles decidam',
        efeito(s) {
          reputacao(s, 'bambuzal', 4);
          afeicao(s, 'dok', 2);
          marcar(s, 'entregou-yoo-seul');
          s.agenda.push({ ano: ano(s) + 5, id: 'eco-a-irma-que-voltou' });
          return 'Dois rezadores levam a irmã embora pelos braços, sem pressa. Dok faz um aceno de agradecimento a você. Você nunca mais vê Yoo-seul, e ninguém comenta o sumiço dela.';
        },
      },
      {
        texto: 'Ouvir o que ela viu no fundo da água',
        efeito(s) {
          atributo(s, 'mente', 1.2);
          marcar(s, 'ouviu-yoo-seul');
          return 'Ela fala por duas horas, aos pedaços: dois velhos de pé no escuro, um rio que corre sem ir a lugar nenhum, uma voz que repete "ainda não". Quando termina, dorme no seu colo e não acorda no mesmo dia.';
        },
      },
    ],
  },
  {
    id: 'bambuzal-sermao-de-dok',
    regiao: 'bambuzal',
    titulo: 'O sermão do patriarca',
    condicao: (s) => s.seita === 'lua-afogada' && s.reino >= 1,
    texto: () =>
      'À meia-noite, Dok Gu-ryong reúne os irmãos na clareira e fala sem levantar a voz. "O rio foi tirado do céu, e é por isso que a terra rachou. Devolvê-lo é a única cura possível. Quando a Fenda estiver cheia do que sempre quis, a rachadura não terá mais motivo para existir." Ele olha para você enquanto diz "fechará".',
    opcoes: [
      {
        texto: 'Jurar diante de todos que beberá o que for preciso',
        efeito(s) {
          marcar(s, 'jurou-ao-rio');
          s.agenda.push({ ano: ano(s) + 1, id: 'bambuzal-a-noite-da-tigela' });
          afeicao(s, 'dok', 6);
          reputacao(s, 'bambuzal', 8);
          const c = corromper(s, 4);
          return `O juramento sai da boca com o gosto de sempre ter sido seu. Dok encosta a testa na sua e sussurra o seu nome de novo, como se acabasse de aprender.`;
        },
      },
      {
        texto: 'Concordar em silêncio e anotar cada palavra',
        efeito(s) {
          atributo(s, 'mente', 1);
          marcar(s, 'anotou-o-sermao');
          s.agenda.push({ ano: ano(s) + 1, id: 'bambuzal-a-noite-da-tigela' });
          return 'Você guarda o sermão como se fosse um mapa. À luz da manhã, relê as frases e percebe que Dok não disse uma única mentira. ';
        },
      },
      {
        texto: 'Perguntar em voz alta o que acontece com quem não suportar',
        efeito(s) {
          marcar(s, 'perguntou-a-dok');
          s.agenda.push({ ano: ano(s) + 1, id: 'bambuzal-a-noite-da-tigela' });
          afeicao(s, 'dok', -3);
          atributo(s, 'presenca', 1);
          return 'O silêncio dura o bastante para ouvir o bambu estalar. Dok responde, sereno: "Vira o rio." Alguns irmãos riem, outros fecham os olhos. Você fez a pergunta que muitos tinham engolido.';
        },
      },
    ],
  },
  {
    id: 'bambuzal-a-noite-da-tigela',
    regiao: 'bambuzal',
    soAgenda: true,
    titulo: 'A noite da grande tigela',
    condicao: (s) => s.seita === 'lua-afogada',
    texto: () =>
      'Um ano depois do sermão, a clareira está cheia: duzentos irmãos de manto escuro, tochas roxas, e a grande tigela de prata do tamanho de uma banheira, transbordando. Dok Gu-ryong estende a mão para você: "Hoje o Culto prova que o rio volta ao céu. Venha beber antes de todos."',
    opcoes: [
      {
        texto: 'Beber a grande tigela diante de todos',
        efeito(s) {
          const c = corromper(s, 14);
          s.qi = Math.min(qiMax(s), s.qi + 60);
          atributo(s, 'fluxo', 2);
          marcar(s, 'bebeu-a-grande-tigela');
          afeicao(s, 'dok', 8);
          reputacao(s, 'bambuzal', 10);
          return `O rio sobe por dentro e o mundo fica transparente. Duzentos irmãos cantam seu nome, e dentro de você algo grande, frio e feliz acorda.`;
        },
      },
      {
        texto: 'Derrubar a tigela e fugir no meio da confusão',
        efeito(s) {
          s.seita = null;
          marcar(s, 'derrubou-a-tigela');
          reputacao(s, 'bambuzal', -15);
          afeicao(s, 'dok', -10);
          iniciarCombate(s, 'rezador-lua', Math.max(2, s.reino), 'Um rezador de manto negro sai da roda e fecha o seu caminho com uma faca de osso. "O rio não perdoa quem o derrama", ele diz.');
          return 'A tigela cai, o líquido corre pelo chão e os irmãos recuam como diante de sangue. Dok não grita, só olha.';
        },
      },
      {
        texto: 'Fingir devoção e, no dia seguinte, avisar a Lâmina Serena',
        efeito(s) {
          s.seita = null;
          marcar(s, 'traiu-o-culto');
          afeicao(s, 'dok', -8);
          reputacao(s, 'ohak', 10);
          reputacao(s, 'bambuzal', -12);
          s.prata += 40;
          return 'Você segue pelas trilhas até Ohak com o mapa do ritual na cabeça. Um capitão de Ohak paga quarenta de prata e anota o mapa do ritual. O Bambuzal perde um irmão e ganha um traidor para sempre.';
        },
      },
    ],
  },

  // ——— Avulsos ———
  {
    id: 'ohak-guarda-do-portao',
    regiao: 'ohak',
    titulo: 'O guarda do portão de Ohak',
    condicao: (s) => s.seita !== 'lamina-serena',
    texto: () =>
      'No portão de Ohak, um guarda de túnica cinza barra a passagem de quem não é da seita e pergunta, com uma paciência que parece cansaço: "Qual é o seu assunto aqui, gente de fora?" Atrás dele, a escadaria sobe a perder de vista.',
    opcoes: [
      {
        texto: 'Dizer a verdade: quer ver como se treina na Lâmina',
        efeito(s) {
          marcar(s, 'disse-a-verdade-no-portao');
          s.agenda.push({ ano: ano(s) + 3, id: 'ohak-o-guarda-agora-capitao' });
          reputacao(s, 'ohak', 3);
          atributo(s, 'mente', 0.3);
          return 'O guarda sorri de lado e deixa você assistir ao treino por uma grade de pedra do pátio, a uma distância respeitosa. Ninguém conversa com você, mas ninguém impede.';
        },
      },
      {
        texto: 'Oferecer cinco de prata para passar sem perguntas',
        disponivel: (s) => s.prata >= 5,
        exige: '5 de prata.',
        efeito(s) {
          s.agenda.push({ ano: ano(s) + 3, id: 'ohak-o-guarda-agora-capitao' });
          s.prata -= 5;
          marcar(s, 'subornou-o-guarda');
          reputacao(s, 'ohak', -3);
          return 'O guarda pega as moedas, olha para os lados e abre o portão por um instante. Lá dentro, um ancião vê tudo da janela e anota.';
        },
      },
      {
        texto: 'Desafiar o guarda para uma troca de golpes de madeira',
        efeito(s) {
          s.agenda.push({ ano: ano(s) + 3, id: 'ohak-o-guarda-agora-capitao' });
          marcar(s, 'trocou-golpes-com-o-guarda');
          if (teste(s, ['corpo'], 9)) {
            atributo(s, 'corpo', 0.6);
            reputacao(s, 'ohak', 2);
            return 'Três golpes, um toque de espada de madeira no ombro do guarda, e ele para, surpreso e sorrindo. "Vá treinar mais, mas volte."';
          }
          ferir(s, 4);
          return 'O guarda corrige a sua guarda com um golpe seco no cotovelo, e a lição é dolorosa e justa. Ele ajuda você a levantar, sem comentar.';
        },
      },
    ],
  },
  {
    id: 'bambuzal-neblina-que-fala',
    regiao: 'bambuzal',
    titulo: 'A neblina que fala',
    texto: () =>
      'Num trecho fechado do Bambuzal Negro, a neblina roxa sobe do chão até a altura dos joelhos e começa a repetir pedaços de conversas que você já teve. A voz de cada um é a certa, mas o ritmo é o de quem está lendo.',
    opcoes: [
      {
        texto: 'Seguir a voz da neblina até a clareira',
        efeito(s) {
          corromper(s, 2);
          atributo(s, 'fluxo', 0.8);
          s.qi = Math.min(qiMax(s), s.qi + 10);
          passar(s, 1);
          return `A névoa leva você, voz por voz, a uma clareira onde um bambu inteiro está florido em roxo, uma coisa que não acontece nesta floresta há cem anos. Ao tocá-lo, o seu Qi sobe de verdade.`;
        },
      },
      {
        texto: 'Tapar o nariz e atravessar correndo',
        efeito(s) {
          atributo(s, 'corpo', 0.5);
          ferir(s, 2);
          return 'Você corre por trinta passos sem olhar para os lados e sai com a garganta ardendo e o corpo fresco, como depois de um mergulho. A neblina ri atrás de você, e depois some.';
        },
      },
      {
        texto: 'Responder às vozes até a neblina ficar sem assunto',
        efeito(s) {
          atributo(s, 'mente', 1);
          atributo(s, 'presenca', 0.4);
          passar(s, 1);
          return 'Você responde a uma por uma, com calma. Depois de uma noite inteira, a neblina repete uma frase só, e a voz desta vez é a sua. A voz era a sua, e o Bambuzal tinha aprendido.';
        },
      },
    ],
  },
];
