import type { Estado } from '../core/estado';
import { atributo, corromper, ferir, marcar, reputacao, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { OpcaoExtra } from './opcoes-extras';

/**
 * Opções extras das cenas novas de Ohak, Cais, Lamparina e Yeonseong (2026-12-15).
 * Cada uma usa o que o traço é (o corpo, o olho, a origem), e não só o nome dele.
 */

const origem = (id: string) => (s: Estado) => s.origem === id;
const talento = (id: string) => (s: Estado) => s.talentos.includes(id);
const defeito = (id: string) => (s: Estado) => s.defeito === id;

export const EXTRAS_REGIOES: OpcaoExtra[] = [
  // ——— Ohak ———
  {
    evento: 'ohak-o-aguadeiro',
    selo: 'Ossos de Ferro',
    quando: talento('ossos-ferro'),
    opcao: {
      texto: 'Levar os baldes de Jae-man e os seus, quatro de uma vez',
      efeito(s) {
        passar(s, 1);
        if (teste(s, ['corpo'], 8)) {
          atributo(s, 'corpo', 0.8);
          reputacao(s, 'ohak', 3);
          marcar(s, 'subiu-a-agua-de-jae-man');
          return 'Dois baldes em cada mão e as costas retas. Você chega ao pátio antes do sino com a água de dois aguadeiros, e Jae-man, que subiu atrás devagar, recebe o pagamento da semana inteiro. Na descida, ele conta para cada aguadeiro que cruza. (Corpo +0,8.)';
        }
        atributo(s, 'corpo', 0.3);
        ferir(s, 2);
        marcar(s, 'subiu-a-agua-de-jae-man');
        return 'No degrau novecentos, o pé escorrega no limo, um dos baldes bate na pedra e se esvazia, e o joelho vai junto. Os outros três chegam ao pátio com o sino. Jae-man recebe a semana com desconto, mas recebe. (Corpo +0,3.)';
      },
    },
  },
  {
    evento: 'ohak-a-neve-fora-de-tempo',
    selo: 'Faro para o Perigo',
    quando: talento('faro-perigo'),
    opcao: {
      texto: 'Levar a família à fenda na rocha, longe da encosta carregada',
      efeito(s) {
        passar(s, 1);
        reputacao(s, 'ohak', 4);
        marcar(s, 'guiou-os-peregrinos-na-neve');
        return 'A encosta acima da escadaria está pesada de neve nova, e a sua nuca arrepia toda vez que você olha para ela. Vocês descem até uma fenda na rocha e acendem um fogo pequeno com galho de pinheiro. Antes do amanhecer, a encosta solta e cobre trinta degraus. De manhã, a neve parou, e vocês sobem por cima dela até o portão.';
      },
    },
  },
  {
    evento: 'ohak-o-pinheiro-marcado',
    selo: 'Olhos de Garça',
    quando: talento('olhos-garca'),
    opcao: {
      texto: 'Achar nos talhos a ordem em que foram feitos',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'fluxo', 0.6);
        atributo(s, 'mente', 0.3);
        return 'A casca que cresceu por cima mostra quais talhos são mais velhos. Lidos em ordem, mostram um golpe que mudou de ângulo depois de um ferimento no ombro e foi ficando raso com a idade de quem cortava. Você repete o ângulo antigo e o novo até o lenhador perder a paciência. (Fluxo +0,6; Mente +0,3.)';
      },
    },
  },
  // ——— Cais ———
  {
    evento: 'cais-a-greve',
    selo: 'Caçula de mercador',
    quando: origem('mercador'),
    opcao: {
      texto: 'Mostrar ao capataz a conta do arroz que apodrece',
      efeito(s) {
        reputacao(s, 'cais', 5);
        marcar(s, 'falou-pelos-carregadores');
        return 'O seu pai fazia essa conta toda vez que um barco atrasava. Você a faz em voz alta, com o preço do arroz de Yeonseong desta semana: em duas semanas de cais parado, os Mok perdem mais do que economizaram no ano com o corte. O capataz manda chamar um escrevente, faz a conta de novo e volta ao pagamento antigo.';
      },
    },
  },
  {
    evento: 'cais-a-travessia',
    selo: 'Medo de Água',
    quando: defeito('medo-agua'),
    opcao: {
      texto: 'Ficar em terra, na corda de segurança da margem',
      efeito(s) {
        reputacao(s, 'cais', 2);
        atributo(s, 'presenca', 0.3);
        return 'Você fica na margem, com a corda que se joga aos remadores quando uma canoa vira. Na metade da correnteza, a canoa favorita vira, e é a sua corda que puxa três remadores de volta para a areia. Man-bok perde a corrida por meio barco. (Presença +0,3.)';
      },
    },
  },
  {
    evento: 'cais-a-velha-das-redes',
    selo: 'Órfão dos canais',
    quando: origem('canais'),
    opcao: {
      texto: 'Mostrar a ela o nó que os meninos dos canais usam',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'mente', 0.4);
        reputacao(s, 'cais', 3);
        return 'Ela olha o nó e ri. É o nó de pescador dela, com uma volta a menos, aprendido de olho por gente que nunca teve rede. Ela ensina a volta que falta e diz que foi a mãe dela quem ensinou esse nó nos canais do Baixio, quando ainda havia peixe para pegar. (Mente +0,4.)';
      },
    },
  },
  // ——— Lamparina ———
  {
    evento: 'lamparina-o-hospede-dos-fundos',
    selo: 'Aprendiz da boticária',
    quando: origem('boticario'),
    opcao: {
      texto: 'Fazer para Ahn o chá de raiz-fria que Gong ensinou',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'mente', 0.3);
        reputacao(s, 'lamparina', 4);
        marcar(s, 'segurou-ahn-na-crise');
        s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-ahn-ensina' });
        return 'A cozinha do mosteiro tem raiz-fria seca, e Gong fazia esse chá para os febris do Baixio: três raízes, fervura curta, beber morno. Ahn bebe tremendo e vomita a primeira tigela. A segunda fica. Antes da meia-noite, as veias dele voltam à cor de antes. Quando os monges descem da vigília, o mais velho cheira a panela e pergunta quem ensinou. (Mente +0,3.)';
      },
    },
  },
  {
    evento: 'lamparina-a-sala-do-vapor',
    selo: 'Febre Herdada',
    quando: defeito('febre-herdada'),
    opcao: {
      texto: 'Pedir o banco de quem nasceu com a febre na família',
      efeito(s) {
        passar(s, 6);
        s.corrupcao = Math.max(0, s.corrupcao - 6);
        return 'O monge da porta olha o roxo de nascença nas veias do seu pulso e leva você a um banco mais fundo, perto da fonte. "Febre de família sai devagar e por baixo." Seis semanas de vapor de manhã, com os pés na água quente, e de tarde na cozinha. (Corrupção −6.)';
      },
    },
  },
  {
    evento: 'lamparina-os-iaques',
    selo: 'Cria da Estepe',
    quando: origem('estepe'),
    opcao: {
      texto: 'Chamar os iaques com o assobio dos pastores da estepe',
      efeito(s) {
        passar(s, 1);
        reputacao(s, 'lamparina', 4);
        atributo(s, 'presenca', 0.3);
        return 'Dois dedos na boca, o assobio longo e o curto, como se chama o rebanho na estepe. Ao meio-dia, nove cabeças descem da neve em fila. O décimo iaque fica no fundo de uma ravina, e o pastor desce sozinho para buscar o couro. À noite, ele pergunta onde você aprendeu. (Presença +0,3.)';
      },
    },
  },
  // ——— Yeonseong ———
  {
    evento: 'yeonseong-a-ronda-da-muralha',
    selo: 'Faro para o Perigo',
    quando: talento('faro-perigo'),
    opcao: {
      texto: 'Apitar antes, por causa do segundo homem no telhado',
      efeito(s) {
        passar(s, 4);
        s.prata += 10;
        reputacao(s, 'yeonseong', 4);
        marcar(s, 'entregou-o-contrabando');
        return 'Enquanto ele fala, uma telha estala no telhado da torre: tem mais alguém lá em cima, esperando a sua resposta. Você apita antes de responder. A guarda sobe pelos dois lados, o do telhado foge e o do cesto é preso com os frascos. No fim do mês, a capitã paga os seus 10 de prata e pergunta se você quer a ronda do ano que vem.';
      },
    },
  },
  {
    evento: 'yeonseong-o-escrevedor',
    selo: 'Caçula de mercador',
    quando: origem('mercador'),
    opcao: {
      texto: 'Cobrar pela carta difícil, como no balcão do seu pai',
      efeito(s) {
        passar(s, 1);
        s.prata += 12;
        marcar(s, 'escreveu-as-cartas-da-praca');
        atributo(s, 'mente', 0.3);
        return 'Carta curta continua a uma moeda. Carta de dívida, de perdão ou de herança, que pede duas folhas e muito cuidado com cada palavra, sai a três. Ninguém na fila reclama: é a carta que cada um mais tem medo de errar. No fim do dia, Pal-bong conta a féria duas vezes e divide meio a meio: 12 de prata. (Mente +0,3.)';
      },
    },
  },
  {
    evento: 'yeonseong-a-espada-penhorada',
    selo: 'Língua de Seda',
    quando: talento('lingua-seda'),
    opcao: {
      texto: 'Convencer o penhorista a vender pela metade (15 de prata)',
      disponivel: (s) => s.prata >= 15,
      exige: '15 de prata.',
      efeito(s) {
        s.prata -= 15;
        passar(s, 1);
        reputacao(s, 'ohak', 6);
        marcar(s, 'devolveu-a-espada-penhorada');
        return 'Você lembra a ele, com voz de amigo, que espada da Lâmina na vitrine chama discípulo da Lâmina na porta, e que discípulo da Lâmina não pergunta preço. Ele vende por 15. Na casa de chá, os dois discípulos da Lâmina que descem toda semana para comprar papel recebem a espada de pé e levam a Ohak o seu nome junto com ela.';
      },
    },
  },
  // ——— Cheolsan e Lago ———
  {
    evento: 'cheolsan-a-lamparina-azul',
    selo: 'Pulmão Fraco',
    quando: defeito('pulmao-fraco'),
    opcao: {
      texto: 'Subir tossindo, com os mineiros que conhecem a sua tosse',
      efeito(s) {
        reputacao(s, 'cheolsan', 4);
        marcar(s, 'esvaziou-a-galeria-doze');
        return 'O seu peito já tinha fechado minutos antes, como sempre fecha em lugar abafado. Você grita junto com Pung-gil, tossindo, e os mineiros, que já viram essa tosse virar desmaio, sobem atrás de você sem olhar para o capataz. Ninguém recebe o turno. Quando a galeria estoura, não há ninguém lá embaixo.';
      },
    },
  },
  {
    evento: 'agulhas-a-barqueira-que-esquece',
    selo: 'Meridianos Largos',
    quando: talento('meridianos-largos'),
    opcao: {
      texto: 'Pagar e deixar a agulheira tirar o Qi pelos seus canais largos',
      efeito(s) {
        s.prata = Math.max(0, s.prata - 2);
        passar(s, 1);
        atributo(s, 'fluxo', -0.1);
        reputacao(s, 'agulhas', 4);
        marcar(s, 'deu-qi-a-mal-sun');
        return 'A agulheira mal encosta a agulha e o Qi já passa, largo e sem esforço. Ela para, olha a sua mão e diz que, com canais assim, daria para fechar o ponto de três barqueiras. Na outra margem, Mal-sun risca o seu nome na tábua, logo abaixo do dela. (Fluxo −0,1.)';
      },
    },
  },
  {
    evento: 'agulhas-a-barqueira-que-esquece',
    selo: 'Memória de Pedra',
    quando: talento('memoria-pedra'),
    opcao: {
      texto: 'Decorar a tábua e repetir os nomes para ela',
      efeito(s) {
        s.prata = Math.max(0, s.prata - 2);
        passar(s, 2);
        atributo(s, 'mente', 0.2);
        reputacao(s, 'agulhas', 3);
        return 'Você lê a tábua uma vez e não esquece mais. Por duas semanas, toda manhã, atravessa o lago com Mal-sun e repete os nomes da tábua, na ordem, enquanto ela rema. Ela cobra só a primeira travessia. No fim, ainda pergunta o seu nome, mas agora espera você dizer os outros. (Mente +0,2.)';
      },
    },
  },
  // ——— Os traços que tinham menos opções ———
  {
    evento: 'yeonseong-a-ronda-da-muralha',
    selo: 'Sangue Frio',
    quando: talento('sangue-frio'),
    opcao: {
      texto: 'Beber um gole do frasco para provar o que ele carrega',
      efeito(s) {
        passar(s, 4);
        const c = corromper(s, 4);
        s.prata += 13;
        reputacao(s, 'yeonseong', 3);
        marcar(s, 'entregou-o-contrabando');
        return `Você tira um frasco do cesto, bebe e sente o roxo descer frio, sem tremer. O homem olha para você como se visse um fantasma e larga o cesto para correr. Você apita. A guarda pega o homem na escada da torre, e a capitã paga os 10 de prata da ronda e mais 3 pela prova que você engoliu. (Corrupção +${c}.)`;
      },
    },
  },
  {
    evento: 'seoha-o-sino-do-mercado',
    selo: 'Fama de Ladrão',
    quando: defeito('fama-ladrao'),
    opcao: {
      texto: 'Dizer aos saqueadores que esse sino já foi vendido a você',
      efeito(s) {
        passar(s, 1);
        marcar(s, 'guardou-o-sino-de-seoha');
        if (teste(s, ['presenca', 'mente'], 9)) {
          reputacao(s, 'seoha', 3);
          return 'Eles já ouviram falar de você nas estradas e não querem briga com ladrão de mais fama. Desmontam a roldana resmungando e vão embora antes do meio-dia. Dal-bong espera que eles sumam, olha para você de lado e pergunta quanto você quer pelo sino. Você diz que nada, e ele demora a acreditar.';
        }
        reputacao(s, 'seoha', 1);
        iniciarCombate(s, 'saqueador-ruinas', Math.max(1, s.reino), 'O maior dos saqueadores ri. "Se o sino é seu, desce para buscar."');
        return 'Você repete a mentira com a cara mais séria que tem.';
      },
    },
  },
  {
    evento: 'ohak-a-neve-fora-de-tempo',
    selo: 'Estrela Torta',
    quando: defeito('azarado'),
    opcao: {
      texto: 'Subir com eles, com a corda e a lenha que você sempre leva',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'corpo', 0.3);
        reputacao(s, 'ohak', 4);
        marcar(s, 'guiou-os-peregrinos-na-neve');
        return 'Com a sua sorte, você nunca sobe essa escadaria sem corda, lenha e um pote de banha no fardo. No degrau setecentos, a escada some debaixo de uma língua de neve que desce da encosta, e é a corda que segura a mãe pela cintura. A lenha dura a noite inteira, até o portão se abrir de manhã. (Corpo +0,3.)';
      },
    },
  },
  {
    evento: 'lamparina-o-hospede-dos-fundos',
    selo: 'Meridiano Torto',
    quando: defeito('meridiano-torto'),
    opcao: {
      texto: 'Ensinar Ahn a respirar como quem tem um canal torto',
      efeito(s) {
        passar(s, 1);
        reputacao(s, 'lamparina', 3);
        marcar(s, 'segurou-ahn-na-crise');
        s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-ahn-ensina' });
        return 'Você nasceu com um canal que trava no meio, e aprendeu cedo a respirar devagar, por cima do nó, até a dor passar para o outro lado. Você põe a mão dele no seu peito e respira assim, contando alto. Ahn erra a conta, recomeça e erra de novo. Perto do amanhecer, as mãos dele param de tremer.';
      },
    },
  },
];
