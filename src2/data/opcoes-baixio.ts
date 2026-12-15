import type { Estado } from '../core/estado';
import { afeicao, atributo, corromper, ferir, lembrar, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import { qiMax } from '../core/cultivo';
import type { OpcaoExtra } from './opcoes-extras';

/**
 * Opções extras das cenas novas do Baixio (lote 2, 2026-12-15) e as que leem o que você fez nelas.
 * A origem e os traços aparecem já no começo da vida, onde mais fazem diferença.
 */

const origem = (id: string) => (s: Estado) => s.origem === id;
const talento = (id: string) => (s: Estado) => s.talentos.includes(id);
const defeito = (id: string) => (s: Estado) => s.defeito === id;

export const EXTRAS_BAIXIO: OpcaoExtra[] = [
  // ——— A rachadura no dique ———
  {
    evento: 'baixio-o-dique-rachado',
    selo: 'Filho dos arrozais',
    quando: origem('arrozeiro'),
    opcao: {
      texto: 'Abrir uma vala no arrozal de cima para aliviar o dique',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'mente', 0.4);
        reputacao(s, 'baixio', 6);
        marcar(s, 'fechou-o-dique');
        return 'Quem cresceu no arrozal sabe olhar para cima antes de olhar para a rachadura: a água do arrozal do moinho está alta demais. Você abre uma vala de dois palmos pelo arrozal do moinho, a água desvia para o brejo e o fio na rachadura seca antes do almoço. As sacas ficam para tapar o resto. O moleiro reclama do arrozal alagado e depois manda farinha. (Mente +0,4.)';
      },
    },
  },
  {
    evento: 'baixio-o-dique-rachado',
    selo: 'Ossos de Ferro',
    quando: talento('ossos-ferro'),
    opcao: {
      texto: 'Carregar duas sacas por vez, uma em cada ombro',
      efeito(s) {
        passar(s, 1);
        if (!teste(s, ['corpo'], 7)) {
          ferir(s, 4);
          reputacao(s, 'baixio', 3);
          marcar(s, 'fechou-o-dique');
          return 'Na sétima viagem com duas sacas, o barranco cede debaixo dos seus pés e você desce rolando com as duas. Volta a carregar uma por vez, com o joelho ralado, até o fim da noite.';
        }
        atributo(s, 'corpo', 0.8);
        reputacao(s, 'baixio', 6);
        marcar(s, 'fechou-o-dique');
        return 'Os outros sobem o barranco com uma saca e descem bufando. Você sobe com duas, e na décima viagem já não tem quem conte. A rachadura some debaixo das sacas antes da meia-noite. De manhã você mal consegue levantar os braços para comer o arroz que o chefe da aldeia manda. (Corpo +0,8.)';
      },
    },
  },
  // ——— A garça de asa roxa ———
  {
    evento: 'baixio-a-garca-ferida',
    selo: 'Aprendiz da boticária',
    quando: origem('boticario'),
    opcao: {
      texto: 'Lavar a asa com cinza de casca de arroz e vinagre',
      efeito(s) {
        passar(s, 2);
        atributo(s, 'mente', 0.5);
        reputacao(s, 'baixio', 2);
        marcar(s, 'curou-a-garca');
        s.agenda.push({ ano: ano(s) + 2, id: 'baixio-a-garca-volta' });
        return 'Gong tratava mão de pescador assim: a cinza puxa o roxo, o vinagre fecha a pele. Na terceira lavagem a pena volta a ser cinza na raiz. Em dez dias a garça sobe do arrozal sem mancar, e Gong, quando você conta, só pergunta quanto vinagre usou. (Mente +0,5.)';
      },
    },
  },
  {
    evento: 'baixio-a-garca-ferida',
    selo: 'Olhos de Garça',
    quando: talento('olhos-garca'),
    opcao: {
      texto: 'Seguir o rastro roxo na lama até onde ela pescou',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'mente', 0.4);
        reputacao(s, 'baixio', 5);
        return 'Gota a gota, o rastro leva a um poço no fim do arrozal dos Ok, onde a água brota roxa do fundo. Alguém cavou fundo demais e furou um veio da Fenda. Você avisa o chefe da aldeia, que manda tapar o poço com pedra e cal antes que as crianças nadem nele. A garça, você deixa onde está; alguém vai cuidar dela agora que sabem de onde veio o roxo. (Mente +0,4.)';
      },
    },
  },
  // ——— O cobrador e a leitoa ———
  {
    evento: 'baixio-o-cobrador',
    selo: 'Língua de Seda',
    quando: talento('lingua-seda'),
    opcao: {
      texto: 'Lembrar ao cobrador que viúva com filho pequeno não paga',
      efeito(s) {
        if (teste(s, ['presenca', 'mente'], 9)) {
          reputacao(s, 'baixio', 4);
          marcar(s, 'enganou-o-cobrador');
          s.agenda.push({ ano: ano(s) + 4, id: 'baixio-o-filho-da-viuva' });
          return 'Você fala baixo, em tom de quem ajuda: o decreto do magistrado perdoa viúva com filho menor de dez anos, e um cobrador que leva a leitoa de uma viúva assim leva também a própria cabeça a julgamento. Você não sabe se o decreto existe. O cobrador também não sabe, e solta a corda.';
        }
        reputacao(s, 'baixio', 1);
        return 'Você cita um decreto que não existe, e o cobrador conhece os decretos melhor do que você. Ele ri, agradece a aula e leva a leitoa. A viúva Na fecha a porta sem olhar para ninguém.';
      },
    },
  },
  {
    evento: 'baixio-o-cobrador',
    selo: 'Caçula de mercador',
    quando: origem('mercador'),
    opcao: {
      texto: 'Pedir o papel da dívida e conferir as contas (8 de prata)',
      disponivel: (s) => s.prata >= 8,
      exige: '8 de prata.',
      efeito(s) {
        s.prata -= 8;
        reputacao(s, 'baixio', 4);
        marcar(s, 'pagou-pela-viuva-na');
        s.agenda.push({ ano: ano(s) + 4, id: 'baixio-o-filho-da-viuva' });
        return 'Na terceira linha do papel, o cobrador somou os juros duas vezes. Você mostra o erro com o dedo, na frente dos vizinhos, e a dívida cai para 8 de prata, que você paga ali mesmo. Ele solta a corda e guarda o papel com pressa. Na casa da sua família, isso se chama ler o papel antes de pagar.';
      },
    },
  },
  // ——— O que o canal trouxe ———
  {
    evento: 'baixio-o-afogado-roxo',
    selo: 'Aprendiz da boticária',
    quando: origem('boticario'),
    opcao: {
      texto: 'Beber só um terço, diluído em água fervida',
      efeito(s) {
        const c = corromper(s, 2);
        atributo(s, 'fluxo', 0.5);
        s.qi = Math.min(qiMax(s), s.qi + 6);
        afeicao(s, 'gong', 2);
        return `Gong ensinou: o que não se conhece se prova em terços. O terço diluído aquece o Qi sem queimar, e o que sobra no frasco você mede, cheira e anota. Água de arroz, misturada no frasco dos Mok. Você conta a descoberta a Gong, que escuta até o fim e serve um prato de comida sem dizer nada. (Fluxo +0,5; Qi +6; corrupção +${c}.)`;
      },
    },
  },
  {
    evento: 'baixio-o-afogado-roxo',
    selo: 'Febre Herdada',
    quando: defeito('febre-herdada'),
    opcao: {
      texto: 'Reconhecer nos lábios roxos a febre que você carrega',
      efeito(s) {
        atributo(s, 'mente', 0.5);
        reputacao(s, 'baixio', 2);
        marcar(s, 'enterrou-o-afogado');
        return 'Os lábios dele têm o mesmo roxo que aparece nos seus quando a febre vem. Esse homem bebeu outro frasco igual a esse para segurar a febre, e o coração parou no canal. Você enterra o corpo no alto do dique e quebra o frasco na pedra. Naquela noite você entende por que, no Baixio, quem tem a febre nunca compra dos Mok. (Mente +0,5.)';
      },
    },
  },
  // ——— A festa das lanternas ———
  {
    evento: 'baixio-a-festa-das-lanternas',
    selo: 'Passo Leve',
    quando: talento('passo-leve'),
    opcao: {
      texto: 'Lutar de pés descalços, na beirada da palafita',
      efeito(s) {
        if (!teste(s, ['fluxo', 'corpo'], 9)) {
          reputacao(s, 'baixio', 2);
          return 'Os dois primeiros caem no canal sem entender o que houve. O terceiro já viu e não avança: espera você pisar na tábua molhada. Você pisa, e vai para a água com ele rindo de cima.';
        }
        s.prata += 8;
        atributo(s, 'fluxo', 0.3);
        reputacao(s, 'baixio', 5);
        marcar(s, 'venceu-a-festa');
        return 'Ninguém luta na beirada, onde a tábua está molhada. Você luta só ali. Cada adversário que avança para empurrar você encontra o vazio e o canal. Quatro caem, o porco é seu, e a filha do moleiro serve o seu vinho antes do dos velhos. (Fluxo +0,3.)';
      },
    },
  },
  {
    evento: 'baixio-a-festa-das-lanternas',
    selo: 'Medo de Água',
    quando: defeito('medo-agua'),
    opcao: {
      texto: 'Lutar sem dar um passo para trás, de costas para o canal',
      efeito(s) {
        if (teste(s, ['corpo', 'presenca'], 11)) {
          s.prata += 8;
          reputacao(s, 'baixio', 5);
          marcar(s, 'venceu-a-festa');
          return 'Atrás de você está o canal, e você não recua nem meio pé. Os adversários empurram, cansam e erram o apoio, e são eles que caem. O porco é seu. Ninguém sabe que você passou a luta inteira com o estômago gelado.';
        }
        ferir(s, 4);
        return 'O terceiro adversário empurra, você não cede e cai assim mesmo, de uma vez, como um poste, direto no canal. Tiram você da água num instante, e você passa o resto da festa longe da borda, com as mãos ainda tremendo.';
      },
    },
  },
  // ——— Ecos em Yeonseong: quem treinou com Eun-ho debaixo das palafitas ———
  {
    evento: 'duelo-eun-ho',
    selo: 'A forma das oito',
    quando: (s) => tem(s, 'treinou-com-eun-ho'),
    opcao: {
      texto: 'Pegar uma vara e fazer a forma das oito com ele',
      efeito(s) {
        marcar(s, 'duelou-eun-ho');
        afeicao(s, 'eun-ho', 6);
        atributo(s, 'fluxo', 0.4);
        lembrar(s, 'eun-ho', 'fez com ele a forma das oito na praça do mercado');
        return 'Eun-ho olha para a vara na sua mão e demora a entender. Depois ri pelo nariz, larga a espada no chão e pega outra vara de um barqueiro. Vocês fazem os oito golpes juntos no meio da praça, a volta do pé no mesmo tempo, como debaixo das palafitas. No fim, ele não diz nada. Só acena e vai embora com a espada no ombro. (Fluxo +0,4.)';
      },
    },
  },
  {
    evento: 'duelo-eun-ho',
    selo: 'O pé esquerdo',
    quando: (s) => tem(s, 'corrigiu-eun-ho'),
    opcao: {
      texto: 'Lutar mirando o pé que ele errava no quinto golpe',
      efeito(s) {
        marcar(s, 'duelou-eun-ho');
        const c = iniciarCombate(
          s,
          'rival:eun-ho',
          undefined,
          'Eun-ho abre com a forma da Lâmina. No quinto golpe, o pé esquerdo dele ainda pisa um dedo para fora.',
        );
        c.inimigo.postura = Math.max(1, Math.round(c.inimigo.postura * 0.75));
        return 'Você lembra do pilar debaixo das palafitas. Ele também lembra, e por isso corrige o pé tarde demais.';
      },
    },
  },
];
