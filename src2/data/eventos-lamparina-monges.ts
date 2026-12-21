import { atributo, corromper, ferir, marcar, reputacao, teste } from '../core/efeitos';
import type { Evento } from './eventos';

/**
 * Duas cenas da vida de monge da Lamparina Fria. Quem é do mosteiro passa a
 * maior parte do tempo no planalto e tinha uma só cena livre da seita ali.
 */
export const EVENTOS_LAMPARINA_MONGES: Evento[] = [
  {
    id: 'lamparina-o-frasco-debaixo-da-esteira',
    regiao: 'lamparina',
    titulo: 'O frasco debaixo da esteira',
    condicao: (s) => s.seita === 'lamparina-fria',
    texto: () =>
      'Na sua noite de vigia na sala dos febris, o carregador Ha Jin-seok, que chegou do Cais com as veias do pescoço roxas, dorme pela primeira vez sem gemer. Ao ajeitar o cobertor dele, você acha um frasco dos Mok ainda pela metade, com o lacre do armazém sete. Ele acorda com o barulho do vidro e segura o seu pulso. "Só um gole por noite. Sem ele eu não durmo."',
    opcoes: [
      {
        texto: 'Quebrar o frasco na pedra do braseiro',
        efeito(s) {
          reputacao(s, 'lamparina', 2);
          marcar(s, 'quebrou-o-frasco-de-jin-seok');
          return 'O Qi selvagem chia na pedra quente e some num vapor roxo. Jin-seok passa a noite acordado, xingando você e depois a si mesmo. De manhã, ele pede uma tigela de caldo, a primeira em uma semana.';
        },
      },
      {
        texto: 'Passar a noite ao lado dele ensinando a respiração do frio',
        efeito(s) {
          marcar(s, 'respirou-com-jin-seok');
          if (teste(s, ['fluxo', 'mente'], 12)) {
            atributo(s, 'fluxo', 0.6);
            reputacao(s, 'lamparina', 3);
            return 'Quatro tempos para dentro, oito para fora, até a lamparina da sala parar de tremer. Perto do amanhecer, o próprio Jin-seok derrama o resto no braseiro. O Abade Sem Sombra passa pela porta, para um instante, olha o frasco vazio no chão e segue sem dizer nada. (Fluxo +0,6.)';
          }
          ferir(s, 3);
          reputacao(s, 'lamparina', 1);
          return 'A respiração dele não acompanha a sua. No meio da noite ele bebe o gole escondido, e o roxo sobe pelo pescoço. Você o segura enquanto ele treme, e a sua mão fica dormente até o meio-dia.';
        },
      },
      {
        texto: 'Beber o resto do frasco para que ele não beba',
        efeito(s) {
          atributo(s, 'fluxo', 1);
          const c = corromper(s, 8);
          reputacao(s, 'lamparina', -2);
          marcar(s, 'bebeu-o-frasco-de-jin-seok');
          return `O gosto é de ferro e de flor podre. O mundo fica nítido demais, e a lamparina da sala parece apontar para você. Na manhã seguinte, o monge que troca o óleo vê o roxo nas suas unhas e passa a semana sem falar com você. (Fluxo +1, corrupção +${c}.)`;
        },
      },
    ],
  },
  {
    id: 'lamparina-o-carvao-do-inverno',
    regiao: 'lamparina',
    titulo: 'O carvão do inverno',
    condicao: (s) => s.seita === 'lamparina-fria',
    texto: () =>
      'A neve fechou a subida por Ohak antes de chegar o último carro de carvão. A irmã Pi Ga-on, que cuida do depósito, conta os sacos na frente dos monges: dá para manter acesas as lamparinas do salão até a primavera ou para aquecer a sala dos febris. Não dá para as duas coisas. Ela pergunta o que você acha, porque foi você quem trouxe os últimos febris.',
    opcoes: [
      {
        texto: 'Aquecer os febris e deixar o salão no escuro',
        efeito(s) {
          reputacao(s, 'lamparina', 2);
          marcar(s, 'deu-o-carvao-aos-febris');
          return 'Os monges meditam no escuro o inverno inteiro, e alguns não perdoam. Até a primavera, nenhum febril morre. O Abade acende a primeira lamparina do salão com as próprias mãos e não pergunta de quem foi a ideia.';
        },
      },
      {
        texto: 'Manter as lamparinas do salão acesas, como manda a regra',
        efeito(s) {
          reputacao(s, 'lamparina', 1);
          marcar(s, 'manteve-as-lamparinas-acesas');
          return 'O salão fica claro, e a sala dos febris fica com dois braseiros em vez de seis. Até a primavera, morrem dois febris. Ga-on anota os dois nomes no livro do depósito, logo abaixo da conta do carvão.';
        },
      },
      {
        texto: 'Propor que os monges durmam com os febris e respirem o frio',
        efeito(s) {
          marcar(s, 'dormiu-com-os-febris-no-inverno');
          if (teste(s, ['corpo', 'fluxo'], 13)) {
            atributo(s, 'fluxo', 0.8);
            atributo(s, 'corpo', 0.4);
            reputacao(s, 'lamparina', 3);
            return 'Metade do carvão vai para o salão, metade para os febris, e os monges levam as esteiras para lá. No frio, a respiração lenta de vinte pessoas esquenta a sala mais do que os braseiros. Você aprende a dormir com o corpo quieto e o Qi acordado. (Fluxo +0,8, Corpo +0,4.)';
          }
          ferir(s, 6);
          reputacao(s, 'lamparina', 1);
          return 'Na terceira semana, você tosse sangue e passa o resto do inverno na mesma sala, agora numa esteira de doente. Os monges que vieram com você ficam.';
        },
      },
    ],
  },
];
