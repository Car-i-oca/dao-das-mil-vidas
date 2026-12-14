import type { Estado } from '../core/estado';
import { afeicao, atributo, corromper, ferir, lembrar, marcar, reputacao, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import { deMeridiano, qiMax } from '../core/cultivo';
import type { OpcaoExtra } from './opcoes-extras';

/**
 * Opções extras abertas por talentos e defeitos: a saída que só quem carrega o traço enxerga.
 * Três por traço, cada uma numa região diferente, pendurada em eventos comuns.
 * Marcas novas deste arquivo são de controle ou pesam na conduta (ver conduta-marcas.ts).
 */

const talento = (id: string) => (s: Estado) => s.talentos.includes(id);
const defeito = (id: string) => (s: Estado) => s.defeito === id;

export const EXTRAS_TRACOS: OpcaoExtra[] = [
  // ── Olhos de Garça: vê o que está escondido na cena ─────────────────────
  {
    evento: 'seoha-a-mesa-posta',
    selo: 'Olhos de Garça',
    quando: talento('olhos-garca'),
    opcao: {
      texto: 'Reparar na quarta tigela, a única sem pó',
      efeito(s) {
        passar(s, 1);
        afeicao(s, 'jin-sol', 3);
        reputacao(s, 'seoha', 4);
        marcar(s, 'levou-da-on-ao-templo');
        lembrar(s, 'jin-sol', 'trouxe Gu Da-on da Rua dos Tintureiros');
        return 'Alguém come ali toda noite. No andar de cima, atrás de um baú de tintas, você acha Gu Da-on, nove anos, de unhas roxas, guardando as sobras da casa como quem guarda um altar. Ela só desce quando você promete não contar ao bando de Yang. Na porta do templo, a guardiã dos Velados recebe a menina e abre espaço numa esteira.';
      },
    },
  },
  {
    evento: 'margens-cartografo-de-mok',
    selo: 'Olhos de Garça',
    quando: talento('olhos-garca'),
    opcao: {
      texto: 'Ler o mapa dele de ponta-cabeça enquanto ele fala',
      efeito(s) {
        atributo(s, 'mente', 0.5);
        marcar(s, 'pista-do-ninho');
        marcar(s, 'sabe-do-veio');
        return 'Enquanto ele mede a corda, você lê a tábua de cabeça para baixo e acha duas cruzes que ninguém tinha mostrado a você: uma ruína de colunas com um ninho desenhado ao lado, e um veio de cristal num paredão negro, com a distância até a ponte. Você diz que não sabe de nada. À noite, copia as duas cruzes num papel seu.';
      },
    },
  },
  {
    evento: 'yeonseong-leitura-das-contas',
    selo: 'Olhos de Garça',
    quando: talento('olhos-garca'),
    opcao: {
      texto: 'Procurar o livro que não cheira a tinta nova',
      efeito(s) {
        atributo(s, 'mente', 0.5);
        afeicao(s, 'harin', 5);
        marcar(s, 'achou-o-livro-verdadeiro');
        s.agenda.push({ ano: ano(s) + 2, id: 'yeonseong-harin-cobra' });
        return 'Livros iguais com tinta fresca são cópias para quem vier olhar. A lamparina quente está ao lado de um banco de perna curta, e no assento oco fica o livro de verdade, de capa gasta. Só ele vai para Ha-rin. Ali o tio anota cada frasco de Qi selvagem e as iniciais do comprador que as cópias escondem. Nas estantes, nada parece mexido.';
      },
    },
  },

  // ── Língua de Seda: convence quem ia recusar ─────────────────────────────
  {
    evento: 'lamparina-fugitivo-da-lamina',
    selo: 'Língua de Seda',
    quando: talento('lingua-seda'),
    opcao: {
      texto: 'Convencer o mensageiro de que o rapaz seguiu para o Cais',
      efeito(s) {
        reputacao(s, 'lamparina', 3);
        reputacao(s, 'ohak', 1);
        afeicao(s, 'abade', 2);
        marcar(s, 'despistou-o-mensageiro');
        return 'Você serve chá ao mensageiro e conta, sem pressa, que um rapaz de túnica cinza pediu o caminho do Cais e pagou lugar numa carroça de sal. Ele anota, agradece a ajuda do mosteiro e desce o planalto antes da neve. Na mesma tarde, o rapaz sai pela trilha do norte com um pão de cevada no bolso, e o Abade manda varrer da neve as pegadas dele.';
      },
    },
  },
  {
    evento: 'cheolsan-um-lote-dois-senhores',
    selo: 'Língua de Seda',
    quando: talento('lingua-seda'),
    opcao: {
      texto: 'Convencer os dois compradores a dividir o lote',
      efeito(s) {
        if (teste(s, ['presenca', 'mente'], 11)) {
          s.prata += 15;
          reputacao(s, 'ohak', 2);
          reputacao(s, 'estepe', 2);
          reputacao(s, 'cheolsan', 2);
          return 'Você mostra a Seon-hwa que sessenta espadas não ficam prontas antes do inverno, e ao cavaleiro que lança sem ponta não vai à guerra. Vinte lingotes para cada um, e o ferro de veio torto dividido também. Os dois assinam o mesmo recibo sem se olhar, e Yang Bok-dong manda quinze de prata pela paz na balança.';
        }
        s.prata += 5;
        reputacao(s, 'ohak', -2);
        reputacao(s, 'estepe', -2);
        return 'Os dois ouvem até o fim e depois se viram contra você: Seon-hwa acha que você puxa para a estepe, o cavaleiro jura que você fala como Ohak. Cada um leva vinte lingotes resmungando, e Yang Bok-dong paga só cinco de prata.';
      },
    },
  },
  {
    evento: 'assoalho-da-gong',
    selo: 'Língua de Seda',
    quando: talento('lingua-seda'),
    opcao: {
      texto: 'Convencer Gong a escrever a carta agora, sem as aulas',
      efeito(s) {
        afeicao(s, 'gong', 2);
        atributo(s, 'presenca', 0.5);
        marcar(s, 'carta-gong');
        lembrar(s, 'gong', 'arrancou dela uma carta para Ohak numa noite de conversa');
        return 'Você fala até a lamparina baixar: de Ohak, da pergunta que ela fez e ninguém respondeu, da que você também quer fazer. Gong ri pela primeira vez e escreve a carta com o selo velho, sem ensinar nada. "Língua assim abre portão. Respirar, você vai aprender com eles." (Carta de recomendação.)';
      },
    },
  },

  // ── Faro para o Perigo: pressente a emboscada ────────────────────────────
  {
    evento: 'vigilia-da-muralha',
    selo: 'Faro para o Perigo',
    quando: talento('faro-perigo'),
    opcao: {
      texto: 'Escolher o trecho da borda onde o ar parece prender',
      efeito(s) {
        marcar(s, 'cumpriu-vigilia');
        reputacao(s, 'ohak', 7);
        const c = iniciarCombate(s, 'besta-fenda', Math.max(1, s.reino), 'Na terceira hora, algo sobe exatamente pelas pedras que você escolheu e encontra a sua lâmina já erguida.');
        c.inimigo.aberto = 2;
        return 'Os outros nove se espalham pela borda. Você fica onde a névoa não se mexe e o musgo das pedras está raspado de baixo para cima. Ninguém mais quer aquele trecho.';
      },
    },
  },
  {
    evento: 'saque-da-fronteira',
    selo: 'Faro para o Perigo',
    quando: talento('faro-perigo'),
    opcao: {
      texto: 'Avisar o khan de que a vila está quieta demais',
      efeito(s) {
        reputacao(s, 'estepe', 4);
        afeicao(s, 'khan', 3);
        atributo(s, 'mente', 0.5);
        marcar(s, 'farejou-a-emboscada');
        return 'Não há cachorro latindo nem fumaça de cozinha, e as cercas novas têm estacas viradas para fora. O khan manda um batedor dar a volta, e ele traz notícia de besteiros de Yeonseong deitados no feno. Os cinquenta cavaleiros dão meia-volta antes do alcance das bestas. Ninguém morre, nada queima, e o khan olha para você por mais tempo do que costuma.';
      },
    },
  },
  {
    evento: 'lamparina-peregrina-da-lua',
    selo: 'Faro para o Perigo',
    quando: talento('faro-perigo'),
    opcao: {
      texto: 'Esperar fora do portão, longe da luz, os passos que só você ouve',
      efeito(s) {
        marcar(s, 'abrigou-a-peregrina');
        s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-a-peregrina-escreve' });
        reputacao(s, 'lamparina', 3);
        reputacao(s, 'bambuzal', -2);
        const c = iniciarCombate(s, 'rezador-lua', Math.max(1, s.reino), 'O rezador sobe a trilha de cabeça baixa, contando os passos, e só vê você quando já está ao alcance.');
        c.inimigo.aberto = 2;
        return 'Você dá a esteira a ela e não dorme. Lá fora, há passos na neve que param quando o vento para e recomeçam com ele. Na segunda noite, ela põe na sua mão um frasco de vidro roxo, "para o caso de você não voltar", e você sai para esperar do lado de fora do portão, longe da luz da lamparina.';
      },
    },
  },

  // ── Sangue Frio: aguenta o Qi selvagem que derrubaria outro ─────────────
  {
    evento: 'margens-veio-de-cristal',
    selo: 'Sangue Frio',
    quando: talento('sangue-frio'),
    opcao: {
      texto: 'Pôr a palma no veio e deixar o zumbido entrar',
      efeito(s) {
        passar(s, 1);
        const c = corromper(s, 7);
        atributo(s, 'fluxo', 1.5);
        s.qi = Math.min(qiMax(s), s.qi + 15);
        return `O zumbido sobe pelo braço como água quente num cano, e qualquer outro largaria na metade. Você aguenta até ele calar. O palmo de cristal debaixo da sua mão fica cinzento, morto, e o seu Qi corre mais largo que antes. O caçador que falou do "doce da cabeça" olha de longe e não chega perto. (Corrupção +${c}.)`;
      },
    },
  },
  {
    evento: 'bambuzal-primeiro-gole',
    selo: 'Sangue Frio',
    quando: talento('sangue-frio'),
    opcao: {
      texto: 'Beber até o fundo e descrever a Dok cada canal que se abre',
      efeito(s) {
        const c = corromper(s, 8);
        s.qi = Math.min(qiMax(s), s.qi + 30);
        atributo(s, 'mente', 0.6);
        afeicao(s, 'dok', 6);
        marcar(s, 'bebeu-ate-o-fundo');
        marcar(s, 'bebeu-lua');
        return `A água arde até o estômago, e você não fecha os olhos. Conta a Dok, em ordem, o que se abre: o pulso esquerdo, a nuca, um canal atrás do joelho que você nem sabia que tinha. Os irmãos param de cantar para ouvir. Dok pede que você repita devagar e anota tudo numa tira de bambu. (Corrupção +${c}.)`;
      },
    },
  },
  {
    evento: 'cheolsan-o-achado-de-chang-ho',
    selo: 'Sangue Frio',
    quando: talento('sangue-frio'),
    opcao: {
      texto: 'Segurar o lingote até o fio roxo apagar',
      efeito(s) {
        const c = corromper(s, 5);
        s.qi = Math.min(qiMax(s), s.qi + 20);
        atributo(s, 'fluxo', 0.8);
        reputacao(s, 'cheolsan', 2);
        marcar(s, 'apagou-o-lingote');
        return `Você fecha a mão no ferro morno e deixa o Qi do fio entrar pelo pulso, devagar, até o cotovelo, até o ombro. Leva um turno inteiro. Quando você abre a mão, o cristal virou um risco cinza, e o lingote é só ferro negro. Chang-ho entrega o achado ao capataz como sucata e ganha uma tigela de arroz a mais. (Corrupção +${c}.)`;
      },
    },
  },

  // ── Memória de Pedra: lembra um detalhe que os outros esqueceram ────────
  {
    evento: 'lamparina-monge-do-silencio',
    selo: 'Memória de Pedra',
    quando: talento('memoria-pedra'),
    opcao: {
      texto: 'Decorar o caminho da vassoura e refazê-lo sem ele',
      efeito(s) {
        atributo(s, 'fluxo', 0.8);
        atributo(s, 'mente', 0.6);
        s.corrupcao = Math.max(0, s.corrupcao - 2);
        marcar(s, 'decorou-a-vassoura');
        passar(s, 2);
        return 'Por uma semana você só olha: ele começa na terceira laje, volta duas, cruza em diagonal e nunca pisa na junta do meio. Numa manhã em que ele se atrasa, você varre o trecho no caminho exato, e o ar muda do mesmo jeito. Quando ele chega, pega a vassoura da sua mão e, pela primeira vez, inclina a cabeça. (Corrupção −2.)';
      },
    },
  },
  {
    evento: 'estepe-poco-seco',
    selo: 'Memória de Pedra',
    quando: talento('memoria-pedra'),
    opcao: {
      texto: 'Lembrar por onde corria o Rio Gyeol antes da Fenda',
      efeito(s) {
        passar(s, 2);
        marcar(s, 'achou-agua');
        reputacao(s, 'estepe', 6);
        afeicao(s, 'khan', 4);
        atributo(s, 'mente', 0.5);
        return 'Numa casa de chá de Yeonseong, você viu um mapa do vale de antes da Fenda, e o Gyeol fazia uma curva larga a leste das pedras de ímã. Você conta os passos e manda cavar onde a curva devia estar. A três braças, a areia escurece e brota água fria, guardada no leito de um rio que caiu há trezentos anos. O khan bebe primeiro.';
      },
    },
  },
  {
    evento: 'duelo-eun-ho',
    selo: 'Memória de Pedra',
    quando: (s) => s.talentos.includes('memoria-pedra') && s.npcs['eun-ho'] !== undefined,
    opcao: {
      texto: 'Lutar lembrando de cada vez que viu Eun-ho se mexer',
      efeito(s) {
        marcar(s, 'duelou-eun-ho');
        const c = iniciarCombate(s, 'rival:eun-ho');
        c.revela = 3;
        c.intencaoVista = true;
        return 'O pé esquerdo sempre vem primeiro, e o ombro avisa meio segundo antes do golpe. Ele não mudou isso em anos, e você não esqueceu. Vocês se afastam três passos, e você já sabe para que lado ele vai.';
      },
    },
  },

  // ── Passo Leve: chega antes ou sai antes ─────────────────────────────────
  {
    evento: 'corrida-no-dique',
    selo: 'Passo Leve',
    quando: talento('passo-leve'),
    opcao: {
      texto: 'Correr pela mureta estreita, onde Eun-ho não pisa',
      efeito(s) {
        marcar(s, 'venceu-eun-ho');
        afeicao(s, 'eun-ho', 4);
        reputacao(s, 'baixio', 2);
        atributo(s, 'fluxo', 0.4);
        return 'Ele corre pelo caminho largo do dique. Você corre por cima da mureta de pedra, da largura de um pé, onde a lama não segura ninguém. Toca a roda do moinho e volta antes que ele chegue lá. Eun-ho olha a mureta, olha os seus pés e não fala em covardia. Fala em revanche.';
      },
    },
  },
  {
    evento: 'estepe-o-cativo-de-yeonseong',
    selo: 'Passo Leve',
    quando: talento('passo-leve'),
    opcao: {
      texto: 'Levar o rapaz até o rio e voltar antes da contagem',
      efeito(s) {
        marcar(s, 'soltou-o-cativo');
        s.agenda.push({ ano: ano(s) + 4, id: 'estepe-o-escriturario-volta' });
        reputacao(s, 'yeonseong', 4);
        atributo(s, 'fluxo', 0.5);
        return 'Você corta as cordas na troca da guarda e leva o escriturário pela vala seca, de cabeça baixa, até o vau do rio. Aponta a outra margem e volta correndo pelas pedras, sem deixar rastro na grama. Quando a corneta da contagem toca, você está na sua tenda, com as botas ao lado da esteira. Os dois de guarda levam a culpa pelo cochilo, e ninguém olha para você.';
      },
    },
  },
  {
    evento: 'margens-ninho-na-ruina',
    selo: 'Passo Leve',
    quando: talento('passo-leve'),
    opcao: {
      texto: 'Esperar a mãe voltar e segui-la de longe quando sair',
      efeito(s) {
        s.prata += 20;
        reputacao(s, 'margens', 3);
        atributo(s, 'mente', 0.4);
        marcar(s, 'seguiu-a-mae-do-ninho');
        passar(s, 1);
        return 'Você espera entre as colunas até ela chegar, enorme, e se deitar sobre os ovos. Ao anoitecer, ela sai de novo, e você vai atrás, pisando onde a cinza é funda e não estala. A trilha dela desce até um vão onde os caçadores nunca procuram. Na fogueira, eles pagam vinte de prata pelo desenho, para saber por onde não passar.';
      },
    },
  },

  // ── Ossos de Ferro: aguenta o que quebraria outro ───────────────────────
  {
    evento: 'ohak-prova-dos-degraus',
    selo: 'Ossos de Ferro',
    quando: talento('ossos-ferro'),
    opcao: {
      texto: 'Subir com o discípulo caído nas costas, sem parar',
      efeito(s) {
        marcar(s, 'subiu-os-degraus');
        marcar(s, 'ajudou-na-escadaria');
        atributo(s, 'corpo', 0.8);
        reputacao(s, 'ohak', 4);
        return 'No degrau quatrocentos, um rapaz de Yeonseong cai e não levanta. Você o põe nas costas, por cima da espada de madeira, e segue no mesmo ritmo. Os ossos rangem e aguentam. No topo, Yeom Sa-hyeon olha para o rapaz, depois para você, e diz que o regulamento proíbe apoio, não proíbe carregar. Ele anota os dois nomes.';
      },
    },
  },
  {
    evento: 'febris-do-planalto',
    selo: 'Ossos de Ferro',
    quando: talento('ossos-ferro'),
    opcao: {
      texto: 'Segurar os febris nas crises, um por um, o inverno todo',
      efeito(s) {
        atributo(s, 'corpo', 1);
        atributo(s, 'fluxo', 0.8);
        reputacao(s, 'lamparina', 4);
        marcar(s, 'segurou-os-febris');
        passar(s, 12);
        return 'Quando a febre sobe, eles se debatem com a força de três, e os monges velhos amarram. Você não amarra: segura. Leva mordidas, cotoveladas e uma cabeçada que racharia outra testa. No fim do inverno, ninguém da ala tem marca de corda nos pulsos, e os monges chamam você na hora das crises.';
      },
    },
  },
  {
    evento: 'ponte-de-corda',
    selo: 'Ossos de Ferro',
    quando: talento('ossos-ferro'),
    opcao: {
      texto: 'Abraçar a corda que estala e virar o esteio da ponte',
      efeito(s) {
        ferir(s, 7);
        atributo(s, 'corpo', 0.5);
        reputacao(s, 'margens', 5);
        marcar(s, 'salvou-cacador');
        return 'Você enrola a corda partida no antebraço e finca os pés nas tábuas. A ponte inteira pesa no seu ombro, e o caçador sobe por ela como por uma escada. Ele se chama Do Seok. A corda deixa no seu braço uma marca em espiral que demora um mês para sumir. Do Seok amarra a ponta partida com um nó de caçador e jura que vai trocar a ponte inteira.';
      },
    },
  },

  // ── Meridianos Largos: sente e aguenta o fluxo ──────────────────────────
  {
    evento: 'agulhas-a-esteira-de-tratamento',
    selo: 'Meridianos Largos',
    quando: talento('meridianos-largos'),
    opcao: {
      texto: 'Pedir as duas coisas na mesma tarde',
      disponivel: (s) => s.prata >= 40 && s.meridianos.includes(0),
      exige: '40 de prata e um meridiano fechado.',
      efeito(s) {
        s.prata -= 40;
        passar(s, 2);
        ferir(s, 5);
        const i = s.meridianos.indexOf(0);
        s.meridianos[i] = 1;
        s.corrupcao = Math.max(0, s.corrupcao - 8);
        return `Ok-ran mede os seus pulsos três vezes antes de aceitar. "Canal largo assim eu vi duas vezes na vida." Abre o meridiano ${deMeridiano(i)}, vira você de bruços e puxa o roxo pelas costas na mesma tarde. Você treme até a noite e dorme dois dias inteiros. (Corrupção −8.)`;
      },
    },
  },
  {
    evento: 'lamparina-vigilia-do-braseiro',
    selo: 'Meridianos Largos',
    quando: talento('meridianos-largos'),
    opcao: {
      texto: 'Deixar o Qi correr solto e sentir para onde a chama puxa',
      efeito(s) {
        marcar(s, 'chama-inclinada');
        atributo(s, 'fluxo', 1);
        s.qi = Math.min(qiMax(s), s.qi + 10);
        passar(s, 1);
        return 'Você senta de pernas cruzadas e deixa o Qi correr largo, sem segurar. Lá pela quarta hora, sente o mesmo puxão que entorta a chama: não vem do ar, vem de baixo, da rocha, e segue para o norte como fumaça puxada por uma chaminé. Seu Qi quer ir junto. Ao amanhecer, você o traz de volta, mais pesado do que saiu.';
      },
    },
  },
  {
    evento: 'seoha-a-febre-de-bo-ram',
    selo: 'Meridianos Largos',
    quando: talento('meridianos-largos'),
    opcao: {
      texto: 'Abrir os seus canais e deixar a febre dele transbordar em você',
      efeito(s) {
        marcar(s, 'salvou-bo-ram');
        const c = corromper(s, 6);
        afeicao(s, 'jin-sol', 5);
        atributo(s, 'fluxo', 0.5);
        return `Seus canais são largos o bastante para receber o que transborda dele. A febre entra pelas palmas, quente e roxa, e se espalha pelo seu peito como água numa bacia funda. Bo-ram para de ranger os dentes antes da meia-noite. Jin-sol vê as suas veias acesas e traz uma tigela de água fria, sem dizer nada. (Corrupção +${c}.)`;
      },
    },
  },

  // ── Fama de Ladrão: o outro ladrão reconhece você ───────────────────────
  {
    evento: 'margens-fogueira-dos-cacadores',
    selo: 'Fama de Ladrão',
    quando: defeito('fama-ladrao'),
    opcao: {
      texto: 'Contar à fogueira o que dizem de você, sem enfeitar',
      efeito(s) {
        marcar(s, 'pista-do-ninho');
        reputacao(s, 'margens', 2);
        atributo(s, 'presenca', 0.4);
        return 'Os caçadores riem, e o mais velho ri mais alto: aos vinte anos, ele limpou o cofre de um mercador de Yeonseong e fugiu para as Margens, onde ninguém pergunta nada. Ele passa o odre para você e conta, de graça, onde viu três ovos do tamanho de uma cabeça, entre as colunas de um posto caído. "Gente como nós não paga rodada para gente como nós."';
      },
    },
  },
  {
    evento: 'agulhas-a-expulsa',
    selo: 'Fama de Ladrão',
    quando: defeito('fama-ladrao'),
    opcao: {
      texto: 'Pagar metade e costurar o caderno no forro do casaco',
      disponivel: (s) => s.prata >= 15,
      exige: '15 de prata.',
      efeito(s) {
        s.prata -= 15;
        atributo(s, 'mente', 1.5);
        marcar(s, 'caderno-de-chae-yeon');
        return 'Chae-yeon ouve o seu nome e ri pela primeira vez: "Ladrão não conta às agulheiras quem vendeu." Ela pede quinze em vez de trinta. Você costura o caderno no forro do casaco antes de voltar à palafita, e Ok-ran, que expulsa quem aparece com ele na mão, não vê nada. À noite, com a lamparina tapada, você decora os pontos que fecham um braço.';
      },
    },
  },
  {
    evento: 'yeonseong-balanca-viciada',
    selo: 'Fama de Ladrão',
    quando: defeito('fama-ladrao'),
    opcao: {
      texto: 'Fazer à velha o sinal de quem conhece o truque',
      efeito(s) {
        atributo(s, 'mente', 0.5);
        s.saude = Math.min(s.saudeMax, s.saude + 8);
        marcar(s, 'sabe-o-segredo-da-velha');
        return 'Dois dedos batidos de leve no prato, o sinal dos ladrões de feira. A velha para de pesar e chama você para trás da barraca, como quem chama um colega. "O fiscal é quem mede os pesos da feira, e meu filho deve a ele uma taxa que nunca acaba", ela conta, baixinho. Depois embrulha de graça um maço das ervas boas, as que ela não pesa para ninguém.';
      },
    },
  },

  // ── Estrela Torta: o azar abre uma porta estranha ───────────────────────
  {
    evento: 'margens-eco-do-abismo',
    selo: 'Estrela Torta',
    quando: defeito('azarado'),
    opcao: {
      texto: 'Chegar mais perto da borda para ouvir de novo',
      efeito(s) {
        ferir(s, 8);
        passar(s, 1);
        const c = corromper(s, 3);
        marcar(s, 'falou-com-o-eco');
        return `A borda se desfaz debaixo dos seus pés, como sempre acontece com você. Você cai dez braças até uma saliência que ninguém usa, e ali a voz não é mais eco: fala de perto, com hálito de ferro molhado, e diz o seu nome como quem acha um papel perdido. Você leva um dia para subir de volta, com as mãos esfoladas. (Corrupção +${c}.)`;
      },
    },
  },
  {
    evento: 'torneio-cem-laminas',
    selo: 'Estrela Torta',
    quando: defeito('azarado'),
    opcao: {
      texto: 'Inscrever-se, sabendo que o sorteio vai ser o pior',
      disponivel: (s) => s.prata >= 10,
      exige: '10 de prata.',
      efeito(s) {
        s.prata += 15; // paga 10, recebe 25
        ferir(s, 8);
        afeicao(s, 'harin', 2);
        reputacao(s, 'yeonseong', 2);
        return 'O sorteio põe você contra o favorito da Lâmina Serena na primeira luta, e no segundo golpe você escorrega na água de um balde chutado. A arena ri. Mok Jae-pil, primo de Ha-rin, não ri: apostou na derrota mais rápida do dia, a quarenta por um. À noite, manda vinte e cinco de prata e um bilhete: "Nunca ganhei tanto com alguém caindo."';
      },
    },
  },
  {
    evento: 'seoha-o-portao-trancado',
    selo: 'Estrela Torta',
    quando: defeito('azarado'),
    opcao: {
      texto: 'Entrar na guarita, mesmo com o assoalho rangendo',
      efeito(s) {
        ferir(s, 6);
        atributo(s, 'mente', 0.5);
        reputacao(s, 'seoha', 5);
        afeicao(s, 'jin-sol', 2);
        marcar(s, 'achou-a-capita');
        return 'O assoalho cede no segundo passo, claro. Você cai num porão fechado desde o ano 61. Os ossos da capitã Ryeo Sun-ae estão ali, encostados na parede, com as chaves no colo e um segundo livro: os nomes de quem ficou do lado de dentro. Você sobe com o livro e o tornozelo torcido, e os Velados leem os nomes em voz alta no templo até a noite cair.';
      },
    },
  },

  // ── Febre Herdada: os febris e o Culto reconhecem o seu sangue ──────────
  {
    evento: 'seoha-a-guardia-do-templo',
    selo: 'Febre Herdada',
    quando: defeito('febre-herdada'),
    opcao: {
      texto: 'Mostrar a ela as veias roxas com que você nasceu',
      efeito(s) {
        passar(s, 1);
        afeicao(s, 'jin-sol', 5);
        marcar(s, 'conheceu-jin-sol');
        s.corrupcao = Math.max(0, s.corrupcao - 4);
        return 'Jin-sol puxa a sua manga e olha as veias por um tempo longo. "Febre de berço. Alguém antes de você bebeu." Ela deixa você passar da esteira da porta e faz você sentar entre os Velados para aprender o que eles fazem toda noite: contar as respirações até cem, devagar, para a febre não subir junto. No fim da semana, a sua desce um pouco. (Corrupção −4.)';
      },
    },
  },
  {
    evento: 'margens-febril-vagando',
    selo: 'Febre Herdada',
    quando: defeito('febre-herdada'),
    opcao: {
      texto: 'Cantar com ele a canção de ninar',
      efeito(s) {
        passar(s, 3);
        const c = corromper(s, 2);
        reputacao(s, 'lamparina', 5);
        afeicao(s, 'abade', 2);
        marcar(s, 'salvou-febril');
        return `É a canção que cantavam para você quando a febre de berço subia. Ele para, vira a cabeça e reconhece o roxo nas suas veias como quem reconhece um parente. Não morde. Caminha ao seu lado por três semanas até a Lamparina Fria, cantarolando, e o Abade manda abrir o portão antes de vocês baterem. (Corrupção +${c}.)`;
      },
    },
  },
  {
    evento: 'lamparina-caldo-dos-febris',
    selo: 'Febre Herdada',
    quando: defeito('febre-herdada'),
    opcao: {
      texto: 'Mostrar à Irmã Moon-ja as unhas roxas de nascença',
      efeito(s) {
        passar(s, 1);
        s.corrupcao = Math.max(0, s.corrupcao - 6);
        s.saude = Math.min(s.saudeMax, s.saude + 8);
        reputacao(s, 'lamparina', 2);
        marcar(s, 'caldo-de-berco');
        return '"De berço", diz Moon-ja, sem perguntar mais nada. Ela tira do fogo uma panela pequena que ninguém mexe, mais escura e mais amarga, e serve uma tigela. "Este é para quem já nasce devendo. Os outros não aguentam o gosto." Você toma uma tigela por dia durante uma semana, e a febre que sempre morou nas suas veias baixa a cabeça. (Corrupção −6.)';
      },
    },
  },

  // ── Medo de Água: lê o rio porque o teme ────────────────────────────────
  {
    evento: 'cheia-do-baixio',
    selo: 'Medo de Água',
    quando: defeito('medo-agua'),
    opcao: {
      texto: 'Ler a correnteza do dique e ir aos Ok por cima dos muros',
      efeito(s) {
        atributo(s, 'mente', 0.4);
        reputacao(s, 'baixio', 7);
        marcar(s, 'salvou-ok');
        s.agenda.push({ ano: ano(s) + 8, id: 'ok-agradecem' });
        return 'Você não entra na água. Do dique, vê onde ela gira e onde as coisas de escamas se juntam, e vai pela crista dos muros do arrozal, que só aparece para quem passou a vida olhando a água com medo dela. Chega aos Ok pelo telhado e volta pelo mesmo caminho, com as duas crianças, sem molhar o joelho. De manhã, o Baixio inteiro repete o seu caminho.';
      },
    },
  },
  {
    evento: 'mergulho-do-tratado',
    selo: 'Medo de Água',
    quando: defeito('medo-agua'),
    opcao: {
      texto: 'Ler a correnteza do barco e guiar uma remadora mais barata',
      disponivel: (s) => s.prata >= 40,
      exige: '40 de prata.',
      efeito(s) {
        s.prata -= 40;
        atributo(s, 'mente', 0.5);
        marcar(s, 'metade-ryu');
        marcar(s, 'pyo-sabe-do-tratado');
        return 'Você não chega perto da borda. Do meio do barco, conta as folhas que passam boiando: viram à esquerda sobre o casco afundado e param três respirações antes de seguir. Com o caminho dito, a remadora cobra quarenta em vez de oitenta, desce e volta com a caixa de bronze: dentro, a metade de Ryu Cheon-gak. Pyo assiste a tudo da proa e não pergunta nada.';
      },
    },
  },
  {
    evento: 'agulhas-a-agua-baixou',
    selo: 'Medo de Água',
    quando: defeito('medo-agua'),
    opcao: {
      texto: 'Ficar no barco e vigiar as bolhas de quem desceu',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'mente', 0.5);
        reputacao(s, 'agulhas', 5);
        afeicao(s, 'ye-rin', 2);
        return 'Você não desce. Fica de joelhos na borda do barco, contando as bolhas que sobem da claraboia. No terceiro dia, as de Pae Seung-ri, sobrinho de Mun-gyu, param no meio da contagem. Você puxa a corda antes de qualquer outro perceber, e ele sobe azul, vivo, tossindo água verde. Mun-gyu aperta a sua mão com as duas dele e não diz nada.';
      },
    },
  },

  // ── Pulmão Fraco: o corpo que falha ensina outro jeito ──────────────────
  {
    evento: 'agulhas-o-barco-dos-ki',
    selo: 'Pulmão Fraco',
    quando: defeito('pulmao-fraco'),
    opcao: {
      texto: 'Ensinar ao menino a respirar curto, como você respira',
      efeito(s) {
        reputacao(s, 'agulhas', 4);
        atributo(s, 'fluxo', 0.5);
        s.agenda.push({ ano: ano(s) + 5, id: 'agulhas-ha-neul' });
        passar(s, 1);
        return 'O peito dele não aguenta puxar fundo, e o seu nunca aguentou. Você deita ao lado dele e mostra: três goles pequenos de ar, uma pausa, três de novo, para o Qi não subir de uma vez. Com o fôlego medido, Ok-ran drena devagar e não precisa de ninguém que aguente o que sai. Ha-neul dorme antes do amanhecer, e Bong-su segue repetindo os goles ao lado do filho.';
      },
    },
  },
  {
    evento: 'yeonseong-incendio-no-armazem',
    selo: 'Pulmão Fraco',
    quando: defeito('pulmao-fraco'),
    opcao: {
      texto: 'Ficar embaixo e guiar a criança pela voz, rente ao chão',
      efeito(s) {
        ferir(s, 2);
        reputacao(s, 'yeonseong', 6);
        marcar(s, 'salvou-do-incendio');
        s.agenda.push({ ano: ano(s) + 3, id: 'yeonseong-a-divida-do-armazem' });
        return 'Subir na fumaça, você não aguenta, e sabe disso há anos. Sabe também onde a fumaça não chega. Você grita para a menina deitar, descer a escada de bruços e ir até a janela dos fundos, a que dá para o telhado baixo. Ela vem engatinhando, com um gato agarrado ao peito, e cai nos seus braços. Você passa a noite tossindo no pátio.';
      },
    },
  },
  {
    evento: 'lamparina-sino-de-gelo',
    selo: 'Pulmão Fraco',
    quando: defeito('pulmao-fraco'),
    opcao: {
      texto: 'Soprar a nota no gelo, com o pouco fôlego que você tem',
      efeito(s) {
        if (teste(s, ['fluxo', 'mente'], 10)) {
          atributo(s, 'fluxo', 1);
          s.corrupcao = Math.max(0, s.corrupcao - 5);
          reputacao(s, 'lamparina', 2);
          return 'Os monges batem com a palma; você encosta a boca no gelo e sopra curto, como respira desde criança. A nota sai fina e certa, e o sino inteiro canta junto. De muito longe, o rio responde no mesmo fio de voz. Um monge velho anota na tábua de cera que este ano o sino respondeu a um sopro. (Corrupção −5.)';
        }
        atributo(s, 'mente', 0.5);
        return 'O sopro falha no meio, como falha na escada e na corrida. O sino só embaça. Um monge velho põe a mão nas suas costas e mostra onde o ar devia começar: mais embaixo, perto do umbigo, e não no peito. Você guarda o lugar.';
      },
    },
  },

  // ── Meridiano Torto: o Qi que faz a curva acha outro caminho ────────────
  {
    evento: 'agulhas-ye-rin-na-agulha',
    selo: 'Meridiano Torto',
    quando: defeito('meridiano-torto'),
    opcao: {
      texto: 'Dizer que nasceu assim e pedir que ela leia o desvio',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'fluxo', 1);
        afeicao(s, 'ye-rin', 3);
        marcar(s, 'conheceu-ye-rin');
        return '"Nasceu", ela repete, e larga a rede. Por uma semana, Ye-rin segue com a agulha de osso o caminho que o seu Qi faz em vez do que devia fazer: sobe pelo lado de fora do braço e volta por dentro. "Isso não é defeito. É um atalho que ninguém pintou." Ela marca três pontos de carvão no seu antebraço e manda você respirar por eles.';
      },
    },
  },
  {
    evento: 'cheolsan-a-forja-que-nao-esfria',
    selo: 'Meridiano Torto',
    quando: defeito('meridiano-torto'),
    opcao: {
      texto: 'Mostrar a ele a mão que treme quando o Qi entorta',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'corpo', 0.5);
        atributo(s, 'fluxo', 0.5);
        afeicao(s, 'gi-tae', 3);
        marcar(s, 'conheceu-gi-tae');
        lembrar(s, 'gi-tae', 'aprendeu a bater o martelo com a mão torta');
        return 'Gi-tae olha a sua mão e mostra a dele, de dedos tortos desde a mina. "Ferro também entorta antes de endurecer." Ele ensina você a bater pelo lado para onde a mão foge, não contra ele, e por uma semana o lingote sai reto do seu jeito torto. No fim, pendura um martelo pequeno no cravo ao lado do contrato. "Esse é seu."';
      },
    },
  },
  {
    evento: 'margens-silhueta-do-duelo',
    selo: 'Meridiano Torto',
    quando: defeito('meridiano-torto'),
    opcao: {
      texto: 'Deixar o ombro cair para o lado que o seu Qi já cai',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'corpo', 1);
        atributo(s, 'fluxo', 0.6);
        return 'A silhueta exige que o ombro caia um dedo além do natural. O seu já cai, desde sempre, porque o Qi faz a curva por ali. Em uma semana você acerta a postura que custa semanas a quem tem o corpo reto, e por um instante, com o sol batendo, a pedra esfria debaixo dos seus pés como esfria em volta dela.';
      },
    },
  },
];
