import type { Estado } from '../core/estado';
import { atributo, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Evento } from './eventos';

/**
 * Cheolsan e o Lago das Sete Agulhas, lote 2 (2026-12-15): cenas que qualquer pessoa de fora encontra,
 * sem depender de seita nem de marca antiga. A lamparina azul da galeria, os vales de madeira dos Mok
 * (com uma volta depois) e a barqueira que esquece.
 */
const idade = (s: Estado) => 15 + Math.floor(s.semana / 48);

export const EVENTOS_CHEOLSAN_AGULHAS: Evento[] = [
  {
    id: 'cheolsan-a-lamparina-azul',
    regiao: 'cheolsan',
    titulo: 'A lamparina azul',
    condicao: (s) => idade(s) >= 16,
    texto: () =>
      'No fundo da galeria doze, a chama da lamparina do velho Sa Pung-gil encolhe e fica azul. Ele para de bater a picareta. "Ar podre. Sobe todo mundo." O capataz Mun Dae-sik, na boca do poço, grita de volta que os Mok contaram vinte vagonetes para hoje e só saíram onze, e que quem subir antes do sino não recebe o turno.',
    opcoes: [
      {
        texto: 'Mandar todo mundo subir e enfrentar o capataz',
        efeito(s) {
          marcar(s, 'esvaziou-a-galeria-doze');
          reputacao(s, 'cheolsan', 5);
          if (teste(s, ['presenca'], 10)) {
            atributo(s, 'presenca', 0.5);
            return 'Você sobe por último, empurrando os mais lentos pela escada de corda, e fica na frente de Dae-sik até ele baixar o braço. Meia hora depois, uma lamparina esquecida lá embaixo acende o ar, e a galeria doze estoura num clarão que arranca as escoras da entrada. Ninguém recebe o turno. Mas ninguém morre, e Pung-gil repete isso na hora da sopa. (Presença +0,5.)';
          }
          iniciarCombate(s, 'capataz-mina', Math.max(1, s.reino), 'Dae-sik não baixa o braço. Ele desce dois degraus da escada e agarra a sua gola.');
          return 'Os mineiros sobem pela escada de corda enquanto você segura o capataz no alto do poço.';
        },
      },
      {
        texto: 'Voltar ao fundo com barro e tapar a fenda do ar',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['corpo', 'fluxo'], 11)) {
            s.prata += 10;
            reputacao(s, 'cheolsan', 4);
            marcar(s, 'tapou-a-fenda-da-doze');
            return 'Com a lamparina baixa e a respiração presa, você segue o chiado até uma rachadura na parede do fundo e enche de barro molhado, camada sobre camada. A chama volta a ficar amarela. Os vinte vagonetes saem antes da noite, e Dae-sik paga dez de prata a mais sem dizer obrigado.';
          }
          ferir(s, 10);
          reputacao(s, 'cheolsan', 1);
          return 'O ar podre pega você antes da fenda. Você acorda na boca do poço, com Pung-gil batendo no seu peito e a cabeça rachando de dor. A galeria fica fechada por uma semana, e os mineiros perdem o turno do mesmo jeito.';
        },
      },
      {
        texto: 'Ficar e encher os vagonetes pelo turno dos que subiram',
        efeito(s) {
          s.prata += 15;
          reputacao(s, 'cheolsan', -3);
          marcar(s, 'ficou-no-ar-podre');
          if (teste(s, ['corpo'], 10)) {
            ferir(s, 4);
            return 'Os outros sobem. Você fica com dois rapazes que não podem perder o turno, e vocês enchem os vagonetes respirando por um pano molhado. Dae-sik paga a quem ficou o turno dos que subiram: quinze de prata. A sua cabeça dói por três dias, e Pung-gil para de falar com você.';
          }
          ferir(s, 12);
          return 'No nono vagonete, um dos rapazes cai de joelhos e você cai por cima dele. Pung-gil desce de novo, sozinho, e puxa os dois pela escada. Dae-sik paga os quinze de prata do turno. Pung-gil não aceita a parte que você oferece a ele.';
        },
      },
    ],
  },
  {
    id: 'cheolsan-os-vales-de-madeira',
    regiao: 'cheolsan',
    titulo: 'Os vales de madeira',
    texto: () =>
      'Em Cheolsan, os Mok pagam parte do salário dos britadores em vales: plaquinhas de madeira com o selo do clã, que só o armazém dos Mok aceita. A casa de contas não troca vale por prata. Wi Dong-chul, britador com a filha de cama, segura dez vales na sua frente. "O curandeiro de Yeonseong só aceita prata. Dez vales por cinco de prata. Por favor."',
    opcoes: [
      {
        texto: 'Trocar os dez vales por dez de prata, o valor cheio',
        disponivel: (s) => s.prata >= 10,
        exige: '10 de prata.',
        efeito(s) {
          s.prata -= 10;
          reputacao(s, 'cheolsan', 4);
          marcar(s, 'trocou-os-vales-de-dong-chul');
          return 'Dong-chul conta a prata duas vezes e pega a estrada de Yeonseong antes de escurecer. Você gasta os vales no armazém dos Mok, em arroz caro e sal grosso. Na fila do armazém, todo mundo já sabe quem pagou o valor cheio.';
        },
      },
      {
        texto: 'Levar os vales à casa dos Mok em Yeonseong e cobrar',
        efeito(s) {
          passar(s, 6);
          if (teste(s, ['presenca', 'mente'], 11)) {
            reputacao(s, 'cheolsan', 6);
            reputacao(s, 'yeonseong', -2);
            marcar(s, 'cobrou-os-vales-dos-mok');
            s.agenda.push({ ano: ano(s) + 1, id: 'cheolsan-o-escrivao-dos-vales' });
            return 'Na porta da casa dos Mok, você lê em voz alta, para a fila de fornecedores, o selo e o valor de cada plaquinha que a família se recusa a trocar. Um secretário puxa você para dentro e paga os dez vales em prata, só para você parar de ler. A prata chega ao curandeiro. Em Cheolsan, a casa de contas recebe uma carta com o seu nome.';
          }
          reputacao(s, 'yeonseong', -3);
          reputacao(s, 'cheolsan', -2);
          return 'O guarda da porta pega os vales, joga na sarjeta e diz que vale de mina não se cobra em casa de família. Você volta a Cheolsan seis semanas depois sem prata e sem os vales. Dong-chul não diz nada. A filha dele continua de cama.';
        },
      },
      {
        texto: 'Comprar pelo preço que ele pediu, cinco de prata',
        disponivel: (s) => s.prata >= 5,
        exige: '5 de prata.',
        efeito(s) {
          s.prata -= 5;
          atributo(s, 'corpo', 0.2);
          return 'Ele aceita sem discutir, porque foi o que ele pediu. Os dez vales enchem a sua tigela no armazém dos Mok por um mês, com carne seca nos dias de pagamento. Na fila, um mineiro reconhece as plaquinhas de Dong-chul na sua mão e cospe no chão. (Corpo +0,2.)';
        },
      },
    ],
  },
  {
    id: 'agulhas-a-barqueira-que-esquece',
    regiao: 'agulhas',
    titulo: 'A barqueira que esquece',
    texto: () =>
      'A barqueira Kye Mal-sun leva gente de uma margem à outra do lago há cinquenta anos, por duas de prata. Na metade da travessia, ela para de remar e pergunta o seu nome pela terceira vez. No fundo do barco há uma tábua riscada à faca com nomes de passageiros, e o dela está no topo. Ao desembarcar, uma agulheira diz que um ponto no alto da nuca segura a memória por uma estação, se alguém der o próprio Qi para fechar.',
    opcoes: [
      {
        texto: 'Pagar a travessia e dar o seu Qi para fechar o ponto',
        efeito(s) {
          s.prata = Math.max(0, s.prata - 2);
          passar(s, 1);
          atributo(s, 'fluxo', -0.3);
          reputacao(s, 'agulhas', 5);
          marcar(s, 'deu-qi-a-mal-sun');
          return 'A agulheira põe a sua mão na nuca da barqueira e passa a agulha entre os seus dedos, na pele dela. Um frio desce pelo seu braço e demora dias para passar. Na manhã seguinte, Mal-sun chama você pelo nome sem olhar a tábua e pergunta se você vai atravessar de novo. (Fluxo −0,3.)';
        },
      },
      {
        texto: 'Pagar e passar a tarde riscando na tábua os nomes dela',
        efeito(s) {
          s.prata = Math.max(0, s.prata - 2);
          passar(s, 1);
          atributo(s, 'mente', 0.3);
          reputacao(s, 'agulhas', 2);
          return 'Ela dita devagar: o marido, os dois filhos que foram para o Cais, a irmã morta na seca, o nome do barco. Você risca cada um com a faca dela, em letra grande e funda, para o dedo achar sem precisar de luz. Ela passa a mão pela tábua de olhos fechados e lê os nomes um por um. (Mente +0,3.)';
        },
      },
      {
        texto: 'Não pagar a travessia, já que ela não vai lembrar',
        efeito(s) {
          reputacao(s, 'agulhas', -4);
          return 'Você desce na margem e segue sem pagar as duas de prata. Mal-sun fica olhando o remo, tentando lembrar se cobrou. A agulheira do cais viu tudo e conta no pavilhão antes do jantar.';
        },
      },
    ],
  },
  // ——— Volta ———
  {
    id: 'cheolsan-o-escrivao-dos-vales',
    regiao: 'cheolsan',
    soAgenda: true,
    titulo: 'O escrivão dos vales',
    condicao: (s) => tem(s, 'cobrou-os-vales-dos-mok'),
    texto: () =>
      'Desde a cobrança em Yeonseong, Jeon Mu-gyeom, o escrivão da casa de contas, guarda a carta com o seu nome em cima da mesa. Hoje ele está na porta do armazém com dois capangas, e Wi Dong-chul está do lado de fora, com a tigela vazia. "Vale cobrado em Yeonseong não vale aqui. Nem o dele, nem o seu."',
    opcoes: [
      {
        texto: 'Passar pelos capangas e entrar no armazém com Dong-chul',
        efeito(s) {
          reputacao(s, 'cheolsan', 3);
          marcar(s, 'enfrentou-mu-gyeom');
          iniciarCombate(s, 'capanga-mok', Math.max(1, s.reino), 'O capanga da esquerda põe a mão no seu peito. O da direita já tem uma agulha entre os dedos.');
          return 'Você dá o primeiro passo para a porta do armazém.';
        },
      },
      {
        texto: 'Pagar a dívida de Dong-chul no armazém (20 de prata)',
        disponivel: (s) => s.prata >= 20,
        exige: '20 de prata.',
        efeito(s) {
          s.prata -= 20;
          reputacao(s, 'cheolsan', 4);
          return 'Mu-gyeom conta a prata, risca o nome de Dong-chul do livro e deixa os dois entrarem. Ele não tira os olhos de você enquanto Dong-chul enche a tigela. A carta continua em cima da mesa.';
        },
      },
      {
        texto: 'Deixar Dong-chul na porta e seguir caminho',
        efeito(s) {
          reputacao(s, 'cheolsan', -3);
          return 'Você entra no armazém sem olhar para ele. À noite, alguém deixa na sua esteira uma das plaquinhas de madeira, partida ao meio.';
        },
      },
    ],
  },
];
