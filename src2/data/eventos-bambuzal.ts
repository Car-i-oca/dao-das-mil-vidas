import type { Estado } from '../core/estado';
import { atributo, corromper, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Evento } from './eventos';

/**
 * Bambuzal Negro, lote 2 (2026-12-15). Quase todas as cenas do Bambuzal pediam ser do Culto ou ter
 * bebido da tigela; quem só atravessava a floresta via duas. Quatro cenas abertas a todos e uma volta.
 * Toda marca nova pesa na conduta (conduta-marcas.ts) ou é lida por uma volta deste arquivo.
 */

const idade = (s: Estado) => 15 + Math.floor(s.semana / 48);

export const EVENTOS_BAMBUZAL: Evento[] = [
  {
    id: 'bambuzal-o-filho-do-cortador',
    regiao: 'bambuzal',
    titulo: 'O filho do cortador',
    texto: () =>
      'Na beira do Bambuzal, um cortador de bambu de mãos rachadas segura você pela manga. O filho dele, Gu Seon-u, entrou na névoa há dois dias atrás do bambu negro, que vale dez vezes o comum, e não voltou. "Ele conhece o caminho. Por isso mesmo foi mais fundo do que devia."',
    opcoes: [
      {
        texto: 'Entrar na névoa atrás do rapaz',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['corpo', 'fluxo'], 11)) {
            reputacao(s, 'bambuzal', 3);
            marcar(s, 'trouxe-seon-u-da-nevoa');
            s.agenda.push({ ano: ano(s) + 3, id: 'bambuzal-seon-u-volta' });
            return 'Você o acha ao meio-dia do segundo dia, sentado num tronco, conversando com ninguém. Ele não reconhece você e não quer sair. Você o carrega nas costas até onde a névoa afina. O pai chora; o rapaz só pergunta, várias vezes, onde ficou a moça que cantava.';
          }
          iniciarCombate(s, 'lobo-nevoa', Math.max(1, s.reino), 'A névoa engrossa e, dentro dela, algo anda do seu lado, no mesmo passo que você.');
          return 'Você não acha o rapaz. Acha os rastros dele, e depois outros rastros, de quatro patas, em cima dos dele.';
        },
      },
      {
        texto: 'Amarrar uma corda na entrada e ir até onde ela alcança',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'mente', 0.5);
          reputacao(s, 'bambuzal', 2);
          return 'Cem passos de corda e nenhum sinal dele. Na volta, você deixa a corda amarrada nos bambus, para o caso de Seon-u achar o caminho. Na manhã seguinte, a corda está cortada a dez passos da entrada, com um corte limpo, de faca. (Mente +0,5.)';
        },
      },
      {
        texto: 'Dizer ao pai que o filho não volta mais',
        efeito(s) {
          atributo(s, 'presenca', 0.2);
          return 'Você diz o que todo mundo na beira do Bambuzal sabe e ninguém fala para o pai. Ele solta a sua manga e senta no chão. Quando você olha para trás, na curva da estrada, ele ainda está lá, de frente para a névoa.';
        },
      },
    ],
  },
  {
    id: 'bambuzal-o-bambu-que-sangra',
    regiao: 'bambuzal',
    titulo: 'O bambu que sangra',
    texto: () =>
      'Um bambu negro caído atravessa a trilha. Onde o vento quebrou o caule, escorre uma seiva roxa e grossa, que brilha no escuro e cheira a vinho de arroz azedo. Em volta, as formigas estão paradas, de pé, como se escutassem alguma coisa. Os boticários dos Mok pagam por essa seiva sem perguntar de onde vem.',
    opcoes: [
      {
        texto: 'Provar a seiva na ponta do dedo',
        efeito(s) {
          const c = corromper(s, 4);
          atributo(s, 'fluxo', 0.7);
          s.qi += 8;
          marcar(s, 'provou-a-seiva');
          return `Doce primeiro, depois amargo, depois nada. O Qi sobe de uma vez pelos meridianos e, por uma hora, a névoa do Bambuzal tem cheiro, cor e voz. Quando passa, você está no chão, com as formigas subindo pela sua perna. (Fluxo +0,7; Qi +8; corrupção +${c}.)`;
        },
      },
      {
        texto: 'Encher um odre de seiva para vender',
        efeito(s) {
          passar(s, 1);
          const c = corromper(s, 1);
          s.prata += 18;
          marcar(s, 'vendeu-a-seiva-aos-mok');
          return `O odre pesa pouco e esquenta a mão. Em Yeonseong, um aprendiz dos Mok paga 18 de prata e, sem querer, deixa escapar o nome do que vão fazer com ela: pílula de Qi. A pele das suas mãos fica roxa nas rugas por uma semana. (Corrupção +${c}.)`;
        },
      },
      {
        texto: 'Cobrir o caule com terra e seguir',
        efeito(s) {
          atributo(s, 'mente', 0.3);
          marcar(s, 'cobriu-a-seiva');
          return 'Você cobre o corte com terra úmida até a seiva parar de brilhar. As formigas voltam a andar. Pode ser que não sirva de nada, porque o Bambuzal está cheio de caules quebrados, mas por este caminho, pelo menos, ninguém vai passar provando. (Mente +0,3.)';
        },
      },
    ],
  },
  {
    id: 'bambuzal-a-flauta-na-nevoa',
    regiao: 'bambuzal',
    titulo: 'A flauta na névoa',
    condicao: (s) => idade(s) >= 16,
    texto: () =>
      'Uma flauta toca dentro da névoa, à esquerda da trilha. É uma canção de ninar do Baixio, a mesma que as mães cantam nas palafitas, e quem toca sabe exatamente onde respirar. Os viajantes dizem que a flauta do Bambuzal sempre toca a música de casa de quem está ouvindo.',
    opcoes: [
      {
        texto: 'Seguir a música até quem toca',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['mente', 'fluxo'], 12)) {
            atributo(s, 'mente', 0.6);
            reputacao(s, 'bambuzal', 2);
            return 'No fim da música, uma menina do Culto, de uns doze anos, com uma flauta de bambu negro. Ela toca para atrair viajantes ao templo, porque os mais velhos mandam. Quando vê que você não está com os olhos parados, ela se assusta e confessa: nunca ouviu a canção. Só toca o que a névoa sopra. (Mente +0,6.)';
          }
          const c = corromper(s, 3);
          ferir(s, 3);
          return `Você anda meia noite em círculos atrás da música, que está sempre a dez passos. De manhã, acorda numa clareira com os pés sangrando e a boca roxa, e não lembra de ter bebido nada. (Corrupção +${c}.)`;
        },
      },
      {
        texto: 'Tapar os ouvidos com cera e seguir pela trilha',
        efeito(s) {
          atributo(s, 'mente', 0.4);
          return 'A cera de vela abafa tudo menos o próprio sangue. Você caminha olhando para o chão, contando os passos até a névoa afinar. Só tira a cera quando vê o céu, e mesmo assim, por dias, a canção de ninar volta à sua cabeça sem convite. (Mente +0,4.)';
        },
      },
      {
        texto: 'Cantar a mesma canção de volta, mais alto',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['presenca'], 10)) {
            atributo(s, 'presenca', 0.6);
            reputacao(s, 'bambuzal', 1);
            return 'Você canta a segunda estrofe, aquela que a flauta não tocou. A música para no meio. Depois de um tempo, recomeça mais baixo, errando as notas, como quem toca para si. Você atravessa o Bambuzal com a canção ao lado, a dez passos, sem chegar mais perto. (Presença +0,6.)';
          }
          return 'Sua voz falha na segunda estrofe. A flauta espera, termina a canção certinha, como quem corrige um aluno, e para. O silêncio depois dela é pior. Você atravessa o resto do Bambuzal sem parar para descansar.';
        },
      },
    ],
  },
  {
    id: 'bambuzal-o-santuario-alagado',
    regiao: 'bambuzal',
    titulo: 'O santuário alagado',
    texto: () =>
      'Num lago escuro no meio do Bambuzal, o telhado de um santuário antigo aparece meio afundado. À noite, a lua se reflete exatamente dentro do pátio submerso, e os peregrinos do Culto dizem que foi ali que o primeiro patriarca viu a lua se afogar. Na margem, oferendas novas: arroz, fitas e um dente de lobo.',
    opcoes: [
      {
        texto: 'Mergulhar até o pátio e ver o que há lá',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 11)) {
            atributo(s, 'mente', 0.5);
            atributo(s, 'fluxo', 0.4);
            return 'No fundo do pátio, uma estela coberta de lodo. Você limpa com a mão e lê, no escuro, só o começo: "O rio não caiu do céu. Foi tirado". O resto está quebrado. Você sobe sem ar, com a frase na cabeça e uma dúvida nova sobre tudo o que o Culto prega. (Mente +0,5; Fluxo +0,4.)';
          }
          ferir(s, 5);
          return 'A água é mais funda do que parece, e mais fria. Você bate a cabeça numa viga a meio caminho e sobe tossindo, sem ter visto nada além de lodo. Na margem, um peregrino olha a cena sem ajudar e volta às orações.';
        },
      },
      {
        texto: 'Meditar na margem na noite de lua cheia',
        efeito(s) {
          passar(s, 1);
          const c = corromper(s, 2);
          atributo(s, 'fluxo', 0.6);
          return `A lua desce para dentro do lago e o seu Qi desce junto, como se alguém puxasse um fio de dentro do peito. Você aguenta até a lua passar do telhado. De manhã, o Qi está mais fundo e o reflexo da água, quando você se debruça, demora um instante a mais do que devia. (Fluxo +0,6; corrupção +${c}.)`;
        },
      },
      {
        texto: 'Pegar as oferendas da margem',
        efeito(s) {
          s.prata += 4;
          reputacao(s, 'bambuzal', -4);
          marcar(s, 'roubou-as-oferendas-do-lago');
          return 'O arroz não vale nada; o dente de lobo, enrolado em fita de seda, vale 4 de prata em Yeonseong. Quando você volta pela trilha, a névoa está mais densa do que na ida, e você ouve, ou acha que ouve, alguém chorando dentro do lago.';
        },
      },
    ],
  },
  // ——— volta ———
  {
    id: 'bambuzal-seon-u-volta',
    regiao: 'qualquer',
    soAgenda: true,
    titulo: 'A moça que cantava',
    condicao: (s) => tem(s, 'trouxe-seon-u-da-nevoa'),
    texto: () =>
      'Gu Seon-u, o filho do cortador de bambu, aparece na sua porta três anos depois. Está mais magro e com os olhos limpos. "Lembrei de tudo no inverno passado. A moça que cantava era do Culto. Ela me pediu para voltar e levar alguém junto. Eu disse sim." Ele mostra a ponta de um bambu negro no bornal. "Vou voltar. Vim avisar, porque foi você que me trouxe."',
    opcoes: [
      {
        texto: 'Convencer Seon-u a ficar longe do Bambuzal',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['presenca', 'mente'], 11)) {
            atributo(s, 'presenca', 0.5);
            reputacao(s, 'bambuzal', -2);
            marcar(s, 'segurou-seon-u');
            return 'A noite inteira conversando. No fim, ele quebra o bambu negro no joelho e o joga no fogo. "Se ela me chamar de novo, eu venho bater na sua porta." Três semanas depois, o pai dele manda um feixe de bambu comum, cortado na medida, para o seu telhado. (Presença +0,5.)';
          }
          return 'Ele escuta tudo, concorda com tudo e vai embora antes do amanhecer. Na beira do Bambuzal, dias depois, alguém vê um rapaz de bornal entrando na névoa sem olhar para trás.';
        },
      },
      {
        texto: 'Ir com ele até a moça, para ver com os próprios olhos',
        efeito(s) {
          passar(s, 2);
          const c = corromper(s, 2);
          atributo(s, 'mente', 0.6);
          reputacao(s, 'bambuzal', 3);
          return `A moça mora numa cabana no meio da névoa e não é do Culto há muito tempo; ela fugiu e se escondeu ali. Cantava para não esquecer a própria voz. Seon-u fica com ela. Você faz o caminho de volta sem ele, com a garganta ardendo de três dias de névoa. (Mente +0,6; corrupção +${c}.)`;
        },
      },
    ],
  },
];
