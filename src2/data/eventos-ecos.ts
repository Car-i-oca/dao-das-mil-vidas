import { afeicao, atributo, corromper, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Estado } from '../core/estado';
import type { Evento } from './eventos';

/**
 * Lote 6: ecos. Escolhas que deixavam só uma marca no personagem agora voltam anos depois.
 * Cada eco é agendado pela opção que deixou a marca (ver os `agenda.push` com id `eco-...`)
 * e só acontece se a marca ainda estiver lá.
 */
const largar = (s: Estado, marca: string) => {
  s.marcas = s.marcas.filter((m) => m !== marca);
};

export const EVENTOS_ECOS: Evento[] = [
  {
    id: 'eco-a-caixa-de-harin',
    regiao: 'yeonseong',
    soAgenda: true,
    condicao: (s) => tem(s, 'favor-de-harin'),
    titulo: 'Uma caixa sem perguntas',
    texto: () =>
      'Um menino de recados entrega um bilhete com o selo verde dos Mok: "Você aceitou prata sem perguntar. Preciso de alguém assim de novo." Na casa de chá, Mok Ha-rin empurra pela mesa uma caixa de laca do tamanho de um tijolo. "Até o Cais. Ninguém abre."',
    opcoes: [
      {
        texto: 'Levar a caixa fechada até o Cais',
        efeito(s) {
          marcar(s, 'levou-a-caixa-de-harin-fechada');
          s.prata += 45;
          afeicao(s, 'harin', 3);
          passar(s, 2);
          return 'Duas semanas de estrada com a caixa amarrada às costas, e ela não faz barulho nenhum. No Cais, um homem de luvas verdes troca a caixa por uma bolsa com quarenta e cinco de prata. Harin manda dizer que vai lembrar.';
        },
      },
      {
        texto: 'Abrir a caixa numa estalagem do caminho',
        efeito(s) {
          marcar(s, 'abriu-a-caixa-de-harin');
          passar(s, 2);
          if (teste(s, ['mente', 'presenca'], 11)) {
            s.prata += 45;
            atributo(s, 'mente', 1);
            return 'Você levanta a tampa com a ponta da faca, sem quebrar o lacre de cera. Dentro, seis frascos de Qi selvagem e uma lista de nomes do Bambuzal Negro com valores ao lado. Você fecha tudo e entrega no Cais como se nada fosse. Harin não vai saber, mas agora você sabe para quem os Mok vendem.';
          }
          afeicao(s, 'harin', -6);
          return 'O lacre racha ao meio na sua mão. No Cais, o homem das luvas verdes olha a cera partida, guarda a caixa e não paga nada. Harin não manda mais bilhetes.';
        },
      },
      {
        texto: 'Devolver a caixa e recusar o serviço',
        efeito(s) {
          afeicao(s, 'harin', -2);
          atributo(s, 'presenca', 0.5);
          return '"Que pena", diz Harin, e parece sincera. Ela chama outro mensageiro antes que você chegue à porta. Na saída, você nota que a sua voz não tremeu nem uma vez.';
        },
      },
    ],
  },
  {
    id: 'eco-os-olhos-do-cais',
    regiao: 'cais',
    soAgenda: true,
    condicao: (s) => tem(s, 'contratou-o-rapaz'),
    titulo: 'O recado do rapaz',
    texto: () =>
      'O rapaz que você contratou para vigiar o cais aparece sem fôlego: uma barcaça sem bandeira atracou de madrugada, e quem desceu dela veste o roxo do Culto da Lua Afogada. "Estão levando jarros para o armazém do fundo. Pesados. E com cheiro de ferro."',
    opcoes: [
      {
        texto: 'Contar a Pyo Dal-su e deixar a Irmandade decidir',
        efeito(s) {
          afeicao(s, 'pyo', 3);
          reputacao(s, 'cais', 3);
          s.prata += 20;
          return 'Pyo escuta tudo sem tirar o cachimbo da boca. Na noite seguinte, os jarros somem do armazém e vão parar no fundo do rio. Ele manda vinte de prata, para você repartir com o rapaz, e um recado: "Bons olhos valem mais que bons braços."';
        },
      },
      {
        texto: 'Descer ao armazém e quebrar os jarros',
        efeito(s) {
          reputacao(s, 'cais', 2);
          iniciarCombate(s, 'rezador-lua', Math.max(1, s.reino), 'Um rezador de túnica roxa larga o jarro que carregava e abre as mãos, que já brilham.');
          return 'O rapaz segura a lamparina na porta enquanto você desce os degraus. Lá embaixo, o cheiro de ferro é tão forte que arde nos olhos.';
        },
      },
      {
        texto: 'Vender a informação ao Clã Mok',
        efeito(s) {
          s.prata += 40;
          afeicao(s, 'pyo', -4);
          return 'O homem de luvas verdes paga quarenta de prata sem regatear. Dois dias depois, os Mok compram a carga inteira por metade do preço, e o Culto nunca descobre quem contou. Pyo descobre.';
        },
      },
    ],
  },
  {
    id: 'eco-a-agulha-reconhecida',
    regiao: 'bambuzal',
    soAgenda: true,
    condicao: (s) => tem(s, 'agulha-da-peregrina'),
    titulo: 'Quem guardou a agulha',
    texto: () =>
      'Uma rezadora do Culto barra seu caminho entre os bambus e olha direto para a sua bolsa, como se enxergasse através do couro. "Você carrega uma agulha da Irmã Peregrina. Ela mandou dizer que está viva, e que a agulha abre uma porta que você ainda não usou."',
    opcoes: [
      {
        texto: 'Deixar a rezadora usar a agulha em você',
        efeito(s) {
          atributo(s, 'fluxo', 1.2);
          corromper(s, 4);
          return 'A agulha entra fria abaixo da clavícula e sai quente. Por um instante você sente o Qi correr por um caminho novo, estreito e veloz, e também o gosto roxo da Fenda no fundo da garganta.';
        },
      },
      {
        texto: 'Devolver a agulha ao Culto',
        efeito(s) {
          largar(s, 'agulha-da-peregrina');
          reputacao(s, 'bambuzal', 6);
          afeicao(s, 'dok', 2);
          return 'A rezadora recebe a agulha com as duas mãos e se curva até o chão. Dali em diante, no Bambuzal Negro, os rezadores deixam você beber dos poços deles.';
        },
      },
      {
        texto: 'Agradecer e seguir caminho',
        efeito(s) {
          atributo(s, 'mente', 0.4);
          reputacao(s, 'bambuzal', -2);
          return 'Você agradece e segue andando, a mão firme sobre a bolsa. Atrás de você, a rezadora ri baixinho, e a risada acompanha seus passos até o fim do bambuzal.';
        },
      },
    ],
  },
  {
    id: 'eco-a-carta-no-portao',
    regiao: 'yeonseong',
    soAgenda: true,
    condicao: (s) => tem(s, 'salvo-conduto-de-yeonseong'),
    titulo: 'O portão leste fechado',
    texto: () =>
      'Yeonseong fechou o portão leste por causa de um boato de batedores na estrada, e uma fila de famílias da estepe espera do lado de fora, com crianças e cabras. O capitão da guarda lê a carta do escriturário que você carrega e abre a portinhola só para você.',
    opcoes: [
      {
        texto: 'Usar a carta para fazer entrar também a família da frente da fila',
        efeito(s) {
          reputacao(s, 'estepe', 5);
          reputacao(s, 'yeonseong', -2);
          afeicao(s, 'khan', 2);
          return 'O capitão resmunga, relê o carimbo e acaba deixando passar o avô, a mãe e as três crianças. Lá dentro, o avô amarra no seu pulso uma fita de crina, o sinal de quem a estepe considera parente.';
        },
      },
      {
        texto: 'Entrar e não olhar para trás',
        efeito(s) {
          reputacao(s, 'yeonseong', 2);
          return 'A portinhola fecha atrás de você com uma tranca de ferro. O capitão bate continência ao carimbo, não a você. Do lado de fora, alguém chama um nome, e você continua andando.';
        },
      },
      {
        texto: 'Vender a carta a um mercador desesperado da fila',
        efeito(s) {
          largar(s, 'salvo-conduto-de-yeonseong');
          s.prata += 35;
          passar(s, 1);
          return 'Um mercador de sal conta trinta e cinco de prata na sua mão antes que você termine de dizer o preço, e entra com a sua carta e o seu nome. Você dorme numa vala do lado de fora e entra na cidade dias depois, com a fila.';
        },
      },
    ],
  },
  {
    id: 'eco-o-caldo-no-baixio',
    regiao: 'baixio',
    soAgenda: true,
    condicao: (s) => tem(s, 'receita-do-caldo'),
    titulo: 'Febre nas palafitas',
    texto: () =>
      'Três palafitas do Baixio amanheceram com gente tremendo e de olhos roxos: alguém bebeu água da cheia sem ferver. Os pescadores falam em mandar chamar os monges da Lamparina Fria, que estão a semanas de distância. Você sabe o ponto do caldo da Irmã Moon-ja.',
    opcoes: [
      {
        texto: 'Passar duas semanas cozinhando o caldo para todos',
        efeito(s) {
          passar(s, 2);
          reputacao(s, 'baixio', 8);
          atributo(s, 'fluxo', 0.4);
          return 'Você descasca raiz até as unhas ficarem pretas e mexe o caldo noite adentro. Na segunda semana, os olhos roxos clareiam, um por um. Uma avó das palafitas prova uma colher e diz apenas: "Faltou sal."';
        },
      },
      {
        texto: 'Ensinar a receita às mulheres da vila e seguir viagem',
        efeito(s) {
          reputacao(s, 'baixio', 4);
          atributo(s, 'presenca', 0.5);
          return 'Você ensina o corte da raiz e o tempo do fogo a quatro mulheres de mãos rápidas. Quando você parte, elas já discutem quem faz melhor, e os doentes tomam o caldo das quatro.';
        },
      },
      {
        texto: 'Vender o caldo pronto a quem puder pagar',
        efeito(s) {
          s.prata += 30;
          reputacao(s, 'baixio', -6);
          return 'Você cobra três moedas a tigela e junta trinta de prata em uma semana. Duas palafitas fecham as janelas quando você passa e não voltam a abrir.';
        },
      },
    ],
  },
  {
    id: 'eco-o-mercador-de-ossos',
    regiao: 'margens',
    soAgenda: true,
    condicao: (s) => tem(s, 'roubou-na-feira'),
    titulo: 'O dono da garra',
    texto: () =>
      'Na feira de ossos, o mesmo mercador de antes arruma a banca e para as mãos quando você chega. "Uma garra de besta sumiu daqui", ele diz, alto, para a feira inteira ouvir. "E apareceu à venda duas bancas adiante, na mão de alguém com o seu rosto."',
    opcoes: [
      {
        texto: 'Pagar o dobro do que a garra valia',
        disponivel: (s) => s.prata >= 30,
        exige: '30 de prata.',
        efeito(s) {
          marcar(s, 'pagou-a-garra-em-dobro');
          s.prata -= 30;
          reputacao(s, 'margens', 3);
          return 'Você conta trinta de prata na banca, devagar, sem desviar o olhar. O mercador guarda as moedas e diz que o assunto morreu. A feira volta a fazer barulho.';
        },
      },
      {
        texto: 'Negar com a cara mais limpa do mundo',
        efeito(s) {
          marcar(s, 'negou-a-garra');
          if (teste(s, ['presenca', 'mente'], 10)) {
            atributo(s, 'presenca', 0.6);
            return 'Você ri, pergunta quantas caras iguais à sua ele já viu nas Margens e pede para ver a garra "roubada". Ele não tem a garra nem testemunha. A feira decide que o velho se enganou.';
          }
          reputacao(s, 'margens', -5);
          return 'Um caçador se lembra do seu rosto e da manga larga daquele dia. Ninguém chama guarda nas Margens: as bancas apenas param de vender para você, uma por uma.';
        },
      },
      {
        texto: 'Mandar o velho procurar outro culpado',
        efeito(s) {
          iniciarCombate(s, 'ladrao-dique', s.reino, 'O sobrinho do mercador, um sujeito de braços tatuados, pula a banca com uma faca de esfolar.');
          return 'O velho assobia uma vez. Atrás das pilhas de ossos, alguém se levanta.';
        },
      },
    ],
  },
  {
    id: 'eco-o-veio-de-mica',
    regiao: 'margens',
    soAgenda: true,
    condicao: (s) => tem(s, 'enganou-os-mok'),
    titulo: 'A pedra que brilhava errado',
    texto: () =>
      'O homem das luvas verdes volta à sua fogueira, agora com dois capangas e sem vontade de sopa. "O cristal dos antigos era mica", ele diz. "Os Mok pagaram mineiros por três meses para tirar pedra de enfeitar janela. Alguém vai pagar esses três meses."',
    opcoes: [
      {
        texto: 'Pagar os mineiros e encerrar a conta',
        disponivel: (s) => s.prata >= 50,
        exige: '50 de prata.',
        efeito(s) {
          marcar(s, 'pagou-os-meses-de-mica');
          s.prata -= 50;
          afeicao(s, 'harin', 1);
          return 'Cinquenta de prata somem na luva verde. O homem conta duas vezes e acena para os capangas. "Harin disse que você ia pagar. Disse também que você tem graça."';
        },
      },
      {
        texto: 'Encarar os capangas dos Mok',
        efeito(s) {
          iniciarCombate(s, 'capanga-mok', s.reino, 'O capanga mais largo tira as luvas verdes, guarda no cinto e vem primeiro.');
          return 'Você chuta a panela no fogo e se levanta antes que eles terminem de cercar a fogueira.';
        },
      },
      {
        texto: 'Levá-los ao veio verdadeiro, desta vez',
        efeito(s) {
          s.prata += 20;
          reputacao(s, 'margens', -6);
          afeicao(s, 'harin', 3);
          return 'Você leva os três ao veio de verdade. O homem mede, anota e paga vinte de prata. Na semana seguinte, os caçadores encontram as estacas dos Mok cravadas na pedra que era deles.';
        },
      },
    ],
  },
  {
    id: 'eco-as-trilhas-vendidas',
    regiao: 'margens',
    soAgenda: true,
    condicao: (s) => tem(s, 'vendeu-trilhas-aos-mok'),
    titulo: 'Estacas verdes nas trilhas',
    texto: () =>
      'As trilhas que você descreveu ao cartógrafo agora têm estacas pintadas de verde e homens dos Mok cobrando pedágio nas pontes de corda. Uma família de caçadores sem dinheiro para passar está há dias parada do lado errado do penhasco.',
    opcoes: [
      {
        texto: 'Abrir um caminho novo pelas pedras para os caçadores',
        efeito(s) {
          passar(s, 2);
          reputacao(s, 'margens', 6);
          atributo(s, 'corpo', 0.6);
          return 'Você passa duas semanas marcando apoios numa encosta que ninguém usava. No fim, a família atravessa com as redes e os cães, e os caçadores dão um nome à passagem.';
        },
      },
      {
        texto: 'Denunciar o pedágio aos discípulos da Lâmina Serena',
        efeito(s) {
          reputacao(s, 'ohak', 4);
          afeicao(s, 'harin', -5);
          return 'Três discípulos de Ohak sobem as Margens e arrancam as estacas com a ponta das espadas. Os homens dos Mok somem por um tempo. Da casa de chá dos Mok chega só um bilhete seco: contrato é contrato.';
        },
      },
      {
        texto: 'Pagar o pedágio da família',
        disponivel: (s) => s.prata >= 15,
        exige: '15 de prata.',
        efeito(s) {
          s.prata -= 15;
          reputacao(s, 'margens', 2);
          return 'Você paga quinze de prata ao homem da ponte, que nem pergunta por quem. A família passa. O homem anota o pagamento num caderno de capa verde.';
        },
      },
    ],
  },
  {
    id: 'eco-a-nota-que-falta',
    regiao: 'lamparina',
    soAgenda: true,
    condicao: (s) => tem(s, 'quebrou-o-sino'),
    titulo: 'O sino com uma nota a menos',
    texto: () =>
      'No inverno, o sino de gelo toca no pátio e todos os monges ouvem o buraco no meio do som. O Abade Sem Sombra para ao seu lado durante a meditação e fala sem abrir os olhos: "Quem tirou a nota sabe onde ela está."',
    opcoes: [
      {
        texto: 'Confessar e pedir uma penitência',
        efeito(s) {
          marcar(s, 'confessou-a-nota-do-sino');
          passar(s, 4);
          afeicao(s, 'abade', 3);
          atributo(s, 'corpo', 0.6);
          return 'O Abade manda você carregar água do poço até o terraço todos os dias, por um mês, em silêncio. Você confessa no primeiro dia e não diz mais nada até o último. No fim do mês, seus ombros aguentam dois baldes de cada lado sem tremer.';
        },
      },
      {
        texto: 'Descer até Yeonseong e comprar a lasca de volta',
        disponivel: (s) => s.prata >= 40,
        exige: '40 de prata.',
        efeito(s) {
          s.prata -= 40;
          passar(s, 3);
          afeicao(s, 'abade', 5);
          atributo(s, 'mente', 0.4);
          return 'O mercador cobra quarenta de prata pela lasca que comprou por vinte e cinco, e você paga sem dizer nada. O monge sineiro encaixa a lasca com cola de arroz e gelo novo. No inverno seguinte a nota volta, um pouco mais grave que antes.';
        },
      },
      {
        texto: 'Fingir que não sabe de nada',
        efeito(s) {
          marcar(s, 'fingiu-nao-saber-do-sino');
          afeicao(s, 'abade', -4);
          atributo(s, 'fluxo', -0.3);
          return 'O Abade não insiste. Mas todo inverno, quando o sino toca, sua respiração tropeça justo no lugar da nota que falta, e você já não consegue meditar de verdade naquele pátio.';
        },
      },
    ],
  },
  {
    id: 'eco-a-sombra-que-lembra',
    regiao: 'margens',
    soAgenda: true,
    condicao: (s) => tem(s, 'poupou-o-ninho'),
    titulo: 'Asas sobre a ponte',
    texto: () =>
      'Uma besta da Fenda encurrala você numa ponte de corda quando uma sombra enorme cobre o sol. A fera do ninho que você poupou desce num mergulho, arranca a besta da ponte e sobe de volta sem olhar para trás. No penhasco em frente, onde ela pousa, alguma coisa brilha.',
    opcoes: [
      {
        texto: 'Escalar até o pouso da fera',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 10)) {
            s.prata += 38;
            atributo(s, 'corpo', 0.4);
            return 'No pouso há ossos, pedras de ímã e, no meio delas, a bolsa de couro podre de algum caçador antigo, com trinta e oito de prata dentro. A fera observa de longe e deixa você levar.';
          }
          ferir(s, 8);
          return 'Na metade da escalada a pedra solta, e você escorrega cinco braças antes de agarrar uma raiz. Quando chega ao pouso, a fera já levou tudo para outro lugar.';
        },
      },
      {
        texto: 'Fazer uma reverência e seguir viagem',
        efeito(s) {
          atributo(s, 'fluxo', 0.6);
          reputacao(s, 'margens', 2);
          return 'Você se curva para o penhasco vazio, com um pouco de vergonha. Na outra ponta da ponte, a carcaça da besta ainda balança presa nas cordas.';
        },
      },
    ],
  },
  {
    id: 'eco-a-mae-do-ninho',
    regiao: 'margens',
    soAgenda: true,
    condicao: (s) => tem(s, 'quebrou-o-ninho'),
    titulo: 'A mãe voltou',
    texto: () =>
      'Uma fera de asas encouraçadas desce o vale em círculos cada vez mais baixos, e cada volta passa mais perto de você. Os caçadores dizem que essas feras reconhecem o cheiro de quem tocou nos ovos, mesmo anos depois.',
    opcoes: [
      {
        texto: 'Enfrentar a mãe',
        efeito(s) {
          iniciarCombate(s, 'besta-fenda', Math.max(1, s.reino), 'A fera pousa de garras abertas e solta um grito que derruba pedras do penhasco.');
          return 'Você saca a arma e escolhe uma laje plana para esperar.';
        },
      },
      {
        texto: 'Correr para uma ruína e se esconder',
        efeito(s) {
          ferir(s, 12);
          corromper(s, 2);
          return 'Você corre pela trilha enquanto ela rasga o ar atrás de você. Uma garra pega o seu ombro na entrada da ruína. Você passa a noite entre as pedras, com o ombro latejando roxo, ouvindo as asas lá fora.';
        },
      },
      {
        texto: 'Chamar os caçadores',
        efeito(s) {
          reputacao(s, 'margens', -4);
          ferir(s, 4);
          return 'Os caçadores vêm com redes e lanças, e dois saem feridos antes que a fera fuja para dentro da Fenda; uma lança perdida abre um corte no seu braço. Naquele ano, ninguém nas Margens paga mais aguardente para você.';
        },
      },
    ],
  },
  {
    id: 'eco-a-nevoa-dos-lobos',
    regiao: 'estepe',
    soAgenda: true,
    condicao: (s) => tem(s, 'presa-de-lobo'),
    titulo: 'Olhos na névoa',
    texto: () =>
      'Uma névoa baixa e fria cobre a Estepe de Ferro de manhã, e dentro dela acendem olhos claros: seis, oito, dez. Lobos da névoa, muito longe de casa. A presa no seu pescoço esfria tanto que queima.',
    opcoes: [
      {
        texto: 'Segurar a presa e uivar de volta',
        efeito(s) {
          if (teste(s, ['presenca', 'fluxo'], 10)) {
            atributo(s, 'corpo', 0.6);
            reputacao(s, 'estepe', 3);
            return 'O som que sai da sua garganta não parece seu. Os olhos na névoa piscam, se juntam e recuam, um par depois do outro. Quando a névoa levanta, não há rastro nenhum na grama, só o frio da presa contra o seu peito.';
          }
          ferir(s, 10);
          return 'Você uiva, e a matilha entende outra coisa. Os lobos avançam de uma vez, e você só escapa porque um cavalo assustado distrai metade deles.';
        },
      },
      {
        texto: 'Enfrentar o maior da matilha',
        efeito(s) {
          iniciarCombate(s, 'lobo-nevoa', s.reino, 'O maior da matilha sai da névoa sozinho, de cabeça baixa. Os outros esperam para ver.');
          return 'Você arranca a presa do pescoço, aperta-a no punho como uma lâmina curta e espera.';
        },
      },
      {
        texto: 'Jogar a presa para a matilha',
        efeito(s) {
          largar(s, 'presa-de-lobo');
          reputacao(s, 'estepe', 2);
          return 'A presa cai na grama. O maior dos lobos a fareja, pega com cuidado entre os dentes e some na névoa; a matilha vai atrás. Um pastor que viu tudo de longe abre a cerca e oferece a você leite de égua e um lugar perto do fogo.';
        },
      },
    ],
  },
  {
    id: 'eco-o-desenho-e-o-abade',
    regiao: 'lamparina',
    soAgenda: true,
    condicao: (s) => tem(s, 'desenho-da-silhueta'),
    titulo: 'O desenho tremido',
    texto: () =>
      'Arrumando a bolsa no dormitório da Lamparina Fria, você acha o papel dobrado com o desenho que fez nas Margens: duas figuras paradas no meio de um golpe. O Abade Sem Sombra passa pela porta, vê o papel e para de andar.',
    opcoes: [
      {
        texto: 'Mostrar o desenho ao Abade',
        efeito(s) {
          atributo(s, 'mente', 1);
          afeicao(s, 'abade', 3);
          return 'Ele segura o papel por muito tempo. "Ela segurava a agulha assim", diz, tocando a figura menor com a unha. "Ninguém mais lembra disso." Depois devolve o desenho e não volta ao assunto, mas naquela noite medita ao seu lado até a lamparina apagar.';
        },
      },
      {
        texto: 'Guardar o papel sem dizer nada',
        efeito(s) {
          atributo(s, 'mente', 0.3);
          return 'Você dobra o papel de novo. O Abade espera um instante na porta, como quem espera uma pergunta, e segue pelo corredor. Mais tarde, na meditação, você repassa a cena e não descobre que pergunta era essa.';
        },
      },
      {
        texto: 'Queimar o desenho na lamparina',
        efeito(s) {
          largar(s, 'desenho-da-silhueta');
          atributo(s, 'fluxo', 0.6);
          return 'O papel se curva na chama e as duas figuras somem ao mesmo tempo. O Abade observa até o fim e faz uma reverência pequena, para o fogo ou para você. Naquela noite você medita sem imagem nenhuma na cabeça, pela primeira vez em meses.';
        },
      },
    ],
  },
  {
    id: 'eco-o-ritmo-da-chama',
    regiao: 'qualquer',
    soAgenda: true,
    condicao: (s) => tem(s, 'aluno-do-abade'),
    titulo: 'Um febril no caminho',
    texto: () =>
      'Um homem de olhos roxos vem cambaleando pela estrada, derruba a carroça de um vendedor e grita com uma voz que não é a dele. O Qi selvagem sai dele em ondas que você sente na pele. Todos fogem; uma menina fica presa debaixo da carroça.',
    opcoes: [
      {
        texto: 'Respirar no ritmo da chama e acalmar o Qi dele',
        efeito(s) {
          if (teste(s, ['fluxo', 'mente'], 11)) {
            atributo(s, 'fluxo', 0.8);
            reputacao(s, s.regiao, 5);
            return 'Você põe a palma no peito dele e respira devagar, no ritmo que o Abade ensinou, até o Qi dele seguir o seu. O homem cai de joelhos chorando, com os olhos castanhos de novo. A menina sai debaixo da carroça sozinha e corre para os braços do vendedor.';
          }
          corromper(s, 5);
          ferir(s, 6);
          return 'O Qi selvagem dele entra pelo seu braço antes que o seu ritmo se firme. Ele cai desacordado, e você fica com o braço dormente e um gosto de ferro que leva semanas para passar.';
        },
      },
      {
        texto: 'Tirar a menina e deixar o homem para os outros',
        efeito(s) {
          ferir(s, 3);
          reputacao(s, s.regiao, 2);
          return 'Você levanta a carroça o suficiente para puxar a menina, e uma pancada perdida do homem acerta suas costelas. Quando chegam outros com cordas, você já vai longe com ela no colo, procurando a mãe.';
        },
      },
      {
        texto: 'Derrubar o homem antes que ele machuque alguém',
        efeito(s) {
          atributo(s, 'corpo', 0.3);
          reputacao(s, s.regiao, 1);
          return 'Um golpe na nuca, seco e preciso, e o homem cai. Ninguém mais se machuca. Na manhã seguinte você fica sabendo que ele não acordou. A família dele vem buscar o corpo numa carroça emprestada.';
        },
      },
    ],
  },
  {
    id: 'eco-o-irmao-do-febril',
    regiao: 'cais',
    soAgenda: true,
    condicao: (s) => tem(s, 'deixou-o-febril'),
    titulo: 'Quem procura o febril',
    texto: () =>
      'Um barqueiro de mãos enormes aborda você no cais e mostra um retrato pintado em madeira. "Meu irmão. Pegou a febre e subiu para as Margens. Um caçador disse que você foi a última pessoa a ver ele." Você reconhece o rosto e se lembra do ruído seco depois da curva.',
    opcoes: [
      {
        texto: 'Contar a verdade inteira',
        efeito(s) {
          marcar(s, 'contou-ao-barqueiro');
          reputacao(s, 'cais', 3);
          atributo(s, 'presenca', 0.4);
          return 'Você conta da curva, do ruído e de não ter se virado. O barqueiro fica calado muito tempo. Depois agradece, porque agora pode parar de procurar, e vai embora sem apertar sua mão.';
        },
      },
      {
        texto: 'Dizer que ele morreu lutando contra uma besta',
        efeito(s) {
          marcar(s, 'mentiu-ao-barqueiro');
          reputacao(s, 'cais', 5);
          atributo(s, 'fluxo', -0.2);
          return 'O barqueiro chora de alívio: irmão que morre lutando se enterra com orgulho. Ele espalha a história pelo cais, e você ganha amigos com ela. A cada vez que alguém a repete na sua frente, a meditação daquela noite custa mais a vir.';
        },
      },
      {
        texto: 'Levar o barqueiro até a curva',
        efeito(s) {
          passar(s, 3);
          reputacao(s, 'cais', 6);
          ferir(s, 4);
          return 'Três semanas de viagem e uma descida de corda até o fundo da ravina. A corda esfola suas mãos na descida, e o que resta do irmão cabe num saco de lona. O barqueiro o leva de volta pelo rio, e no Cais a Irmandade passa a dizer o seu nome com respeito.';
        },
      },
    ],
  },
  {
    id: 'eco-o-cartaz',
    regiao: 'yeonseong',
    soAgenda: true,
    condicao: (s) => tem(s, 'saqueou-fronteira'),
    titulo: 'O seu rosto no muro',
    texto: () =>
      'No muro do mercado de Yeonseong, entre anúncios de arroz e de barcos, há um cartaz com um rosto mal desenhado e uma recompensa por quem saqueou a vila da fronteira ao lado dos cavaleiros. O desenho é ruim, mas o guarda da esquina já está comparando.',
    opcoes: [
      {
        texto: 'Pagar a multa ao magistrado e jurar não cavalgar mais com a estepe',
        disponivel: (s) => s.prata >= 50,
        exige: '50 de prata.',
        efeito(s) {
          marcar(s, 'jurou-ao-magistrado');
          s.prata -= 50;
          reputacao(s, 'yeonseong', 4);
          reputacao(s, 'estepe', -3);
          return 'O magistrado cobra cinquenta de prata e um juramento por escrito. Você assina. O cartaz sai do muro no mesmo dia, e na estepe alguém comenta que a cidade domou você.';
        },
      },
      {
        texto: 'Fugir pelos telhados',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 11)) {
            atributo(s, 'corpo', 0.4);
            reputacao(s, 'yeonseong', -3);
            return 'Três telhados, um varal e uma escada de padeiro depois, o guarda desiste. Agora há dois desenhos seus no muro, e o segundo ficou melhor.';
          }
          ferir(s, 10);
          reputacao(s, 'yeonseong', -5);
          return 'A telha cede no segundo telhado. Você cai num beco, escapa mancando e passa a noite num depósito de peixe. Na manhã seguinte, o cartaz tem um detalhe novo: manca de uma perna.';
        },
      },
      {
        texto: 'Entregar-se e cumprir a pena',
        efeito(s) {
          marcar(s, 'cumpriu-a-pena');
          passar(s, 8);
          reputacao(s, 'yeonseong', 8);
          atributo(s, 'corpo', -0.3);
          atributo(s, 'mente', 0.5);
          return 'Dois meses de cela de pedra, pão duro e tempo demais para pensar. Na saída, o magistrado em pessoa rasga o cartaz na sua frente. Os guardas passam a cumprimentar você pelo nome.';
        },
      },
    ],
  },
  {
    id: 'eco-a-irma-que-voltou',
    regiao: 'bambuzal',
    soAgenda: true,
    condicao: (s) => tem(s, 'entregou-yoo-seul'),
    titulo: 'Yoo-seul',
    texto: () =>
      'Entre os bambus, uma mulher de túnica roxa de sacerdotisa caminha descalça sobre a névoa na sua direção. Você leva um momento para reconhecer Yoo-seul: o rosto é o mesmo, os olhos estão vazios. "Os anciões me esvaziaram por sua causa", ela diz, sem raiva nenhuma. "Depois me encheram de novo."',
    opcoes: [
      {
        texto: 'Erguer a guarda contra Yoo-seul',
        efeito(s) {
          iniciarCombate(s, 'sacerdotisa-lua', Math.max(2, s.reino), 'Yoo-seul levanta uma das mãos, e a névoa inteira do bambuzal se inclina para o lado dela.');
          return 'Você não pede desculpas. Ela não parece esperar nenhuma.';
        },
      },
      {
        texto: 'Pedir perdão',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 11)) {
            atributo(s, 'presenca', 0.8);
            return 'Você se ajoelha na lama e diz o que devia ter dito anos antes. Yoo-seul fica parada muito tempo, com os punhos fechados. Depois vira as costas e vai embora pela névoa, sem atacar e sem responder.';
          }
          ferir(s, 14);
          corromper(s, 4);
          passar(s, 1);
          return 'Ela escuta até o fim e encosta dois dedos no seu peito. O Qi selvagem entra como água gelada. Você acorda dias depois entre os bambus, sem ninguém por perto e sem saber quanto tempo passou.';
        },
      },
      {
        texto: 'Fugir do Bambuzal',
        efeito(s) {
          reputacao(s, 'bambuzal', -4);
          passar(s, 1);
          return 'Você corre até a névoa ficar para trás e só para na estrada de Yeonseong. Atrás de você, nenhum passo. No Bambuzal Negro, as sentinelas passam a apontar as lanças quando você chega.';
        },
      },
    ],
  },
];
