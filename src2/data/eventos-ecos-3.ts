import { afeicao, atributo, corromper, faz, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import { calcularSaudeMax } from '../core/estado';
import type { Evento } from './eventos';

/**
 * Ecos, lote 3: marcas que eram gravadas e nunca lidas (escadaria, conselho da Muralha, sala das espadas,
 * sermão de Dok, tigela derrubada, chama largada...). Cada evento lê a marca anos depois.
 */
export const EVENTOS_ECOS_3: Evento[] = [
  {
    id: 'eco3-ohak-os-degraus-de-novo',
    regiao: 'ohak',
    titulo: 'Os degraus, outra vez',
    condicao: (s) => faz(s, 'ajudou-na-escadaria', 2) || faz(s, 'trapaceou-na-escadaria', 2),
    texto: (s) =>
      tem(s, 'ajudou-na-escadaria')
        ? 'Dia de prova em Ohak. No degrau setecentos, você reconhece Min Hae-gyu, o rapaz de Yeonseong que você carregou nas costas anos atrás. Ele usa agora a faixa de instrutor e sobe ao lado de uma novata que mal respira. "O regulamento continua igual", ele diz. "Quem mudou fui eu."'
        : 'Dia de prova em Ohak. A trilha de cabras do degrau quatrocentos ganhou um portão de bambu e um aviso pregado: "Quem passa por aqui sobe de novo." Quem vigia o portão é Kwak Do-hyun, o discípulo que reparou na sua túnica seca naquele dia. Ele vê você e cruza os braços.',
    opcoes: [
      {
        texto: 'Pegar a espada de madeira da novata e subir com os dois',
        disponivel: (s) => tem(s, 'ajudou-na-escadaria'),
        exige: 'Ter ajudado na escadaria.',
        efeito(s) {
          atributo(s, 'corpo', 0.8);
          reputacao(s, 'ohak', 4);
          return 'Vocês três chegam ao topo no fim da tarde. Yeom Sa-hyeon olha a novata, olha Hae-gyu, olha você, e de novo não anota nada. À noite, no refeitório, Hae-gyu conta aos instrutores quem carregou quem primeiro.';
        },
      },
      {
        texto: 'Confessar o atalho a Do-hyun e subir os mil degraus de novo',
        disponivel: (s) => tem(s, 'trapaceou-na-escadaria'),
        exige: 'Ter cortado caminho na escadaria.',
        efeito(s) {
          marcar(s, 'confessou-o-atalho');
          if (teste(s, ['corpo', 'fluxo'], 12)) {
            atributo(s, 'corpo', 1.2);
            reputacao(s, 'ohak', 6);
            return 'Do-hyun conta os degraus junto, do portão para cima, em voz alta. No topo, a sua túnica pinga de suor, e ele diz que agora o seu nome vale alguma coisa na escadaria. Na mesma semana, a história do atalho para de circular entre os novatos.';
          }
          ferir(s, 8);
          reputacao(s, 'ohak', 3);
          return 'No degrau oitocentos, as pernas travam e você vence os últimos duzentos apoiando as mãos na pedra, com Do-hyun dois degraus atrás, calado. Ele não elogia. Mas, quando um novato pergunta quem foi o do atalho, Do-hyun responde que essa pessoa subiu duas vezes.';
        },
      },
      {
        texto: 'Pagar o almoço dos novatos que chegarem ao topo',
        disponivel: (s) => s.prata >= 12,
        exige: '12 de prata.',
        efeito(s) {
          s.prata -= 12;
          reputacao(s, 'ohak', 3);
          atributo(s, 'presenca', 0.5);
          return tem(s, 'ajudou-na-escadaria')
            ? 'Doze moedas viram quarenta tigelas de arroz com rabanete no alto da escadaria. Hae-gyu serve a novata primeiro e, quando ela pergunta quem pagou, aponta para você com a concha.'
            : 'Doze moedas viram quarenta tigelas de arroz no alto da escadaria. Do-hyun aceita uma, come em silêncio e diz que cinco moedas de aposta não se pagam com arroz, mas que é um começo.';
        },
      },
      {
        texto: 'Passar pela escadaria sem parar e seguir caminho',
        efeito(s) {
          atributo(s, 'mente', 0.6);
          reputacao(s, 'ohak', -1);
          return tem(s, 'ajudou-na-escadaria')
            ? 'Hae-gyu acena e não insiste. Da curva de cima, você ainda o ouve contar os degraus para a novata, um por um, sem pressa.'
            : 'Do-hyun acompanha você com os olhos até a curva. Mais adiante, dois novatos apontam para a trilha de cabras e cochicham o seu nome.';
        },
      },
    ],
  },
  {
    id: 'eco3-ohak-a-lista-e-a-pergunta',
    regiao: 'ohak',
    titulo: 'A lista e a pergunta',
    condicao: (s) => faz(s, 'anotou-os-voluntarios', 4) || faz(s, 'questionou-yeom', 4),
    texto: (s) =>
      tem(s, 'anotou-os-voluntarios')
        ? 'Anos depois do conselho da Muralha, um ancião da sala das espadas quebradas procura você com um pincel e um maço de etiquetas em branco. "Disseram que você anotou quem deu o passo à frente naquele dia. Os nossos registros têm buracos. Preciso da sua lista."'
        : 'Anos depois do conselho, três discípulos esperam você no pátio. A mais velha, Oh Min-chae, fala pelos três: "Um em cada três, em dez anos, ele disse. Nós contamos: já foram onze. Queremos perguntar de novo, em público, e precisamos de quem perguntou da primeira vez."',
    opcoes: [
      {
        texto: 'Fazer o que pedem, ali mesmo',
        efeito(s) {
          if (tem(s, 'anotou-os-voluntarios')) {
            reputacao(s, 'ohak', 5);
            atributo(s, 'mente', 0.6);
            return 'Você lê nome por nome, e o ancião escreve uma etiqueta para cada um que já não está no pátio. São dezenove. Ele amarra a última com um nó apertado e agradece com uma reverência curta, coisa que ninguém da sala costuma fazer.';
          }
          if (teste(s, ['presenca', 'mente'], 12)) {
            reputacao(s, 'ohak', 3);
            atributo(s, 'presenca', 1);
            return 'Você repete a pergunta diante de Yeom Sa-hyeon, agora com os números de Min-chae. Ele conta nos dedos e corrige: "Doze. Esqueceram um." Depois manda pendurar no pátio, à vista de todos, a lista dos que a Muralha já levou.';
          }
          reputacao(s, 'ohak', -5);
          atributo(s, 'presenca', 0.5);
          return 'A voz falha no meio da pergunta, e Yeom responde antes de você terminar: "Já respondi isso uma vez." Min-chae fica ao seu lado até o fim, mas os outros dois descem a escadaria antes do jantar.';
        },
      },
      {
        texto: 'Recusar: não é assunto seu',
        efeito(s) {
          if (tem(s, 'anotou-os-voluntarios')) {
            reputacao(s, 'ohak', -3);
            atributo(s, 'mente', 0.8);
            return 'Você guarda a lista no peito. O ancião não discute: volta para a sala e escreve etiquetas com os nomes de que se lembra. Faltam sete, e você sabe exatamente quais.';
          }
          reputacao(s, 'ohak', 2);
          atributo(s, 'mente', 0.5);
          return 'Min-chae assente sem esconder o desprezo. Os três perguntam sem você na semana seguinte, e Yeom manda os três para a vigília da borda. O seu nome continua limpo no registro da seita.';
        },
      },
      {
        texto: 'Pedir antes uma conversa a sós com Yeom Sa-hyeon',
        efeito(s) {
          atributo(s, 'mente', 1);
          reputacao(s, 'ohak', 1);
          return tem(s, 'anotou-os-voluntarios')
            ? 'Yeom recebe você no terraço e lê a lista sem pressa. "Você contou melhor que os meus anciões", diz, e devolve o papel. "Entregue a eles. E continue contando."'
            : 'Yeom ouve da sua boca os números de Min-chae e não contesta nenhum. "Diga a ela que pergunte", responde. "Eu respondo a quem pergunta de frente. Só não prometo outra resposta."';
        },
      },
    ],
  },
  {
    id: 'eco3-lamparina-a-ala-dos-cabelos-brancos',
    regiao: 'lamparina',
    titulo: 'A ala dos cabelos brancos',
    condicao: (s) => faz(s, 'entrou-tarde-na-muralha', 2) || faz(s, 'viu-a-muralha-de-fora', 2) || faz(s, 'deixou-a-lamina', 2),
    texto: (s) =>
      'Na Lamparina Fria, uma ala nova abriga discípulos da Lâmina Serena que saíram do círculo da Muralha com cabelo branco aos vinte anos. ' +
      (tem(s, 'entrou-tarde-na-muralha')
        ? 'Irmão Seo-dam olha para as suas têmporas e aponta uma esteira vazia: "A sua também já começou."'
        : tem(s, 'viu-a-muralha-de-fora')
          ? 'Você reconhece três rostos daquela noite, dos que guardou da beira do círculo. Um deles, Pyeon Jae-mun, nunca viu o seu e pergunta quem é você.'
          : 'Numa das esteiras está Pyeon Jae-mun, que dormia ao lado da sua no alojamento de Ohak. "Você desceu a escadaria naquela noite", ele diz. "Eu fiquei."'),
    opcoes: [
      {
        texto: 'Trabalhar na ala durante o inverno',
        efeito(s) {
          passar(s, 12);
          atributo(s, 'fluxo', 1);
          reputacao(s, 'lamparina', 4);
          reputacao(s, 'ohak', 2);
          if (tem(s, 'entrou-tarde-na-muralha'))
            return 'Doze semanas trocando panos e esquentando caldo para gente que segurou a mesma espada que você. No fim do inverno, você já sabe, pelo tremor das mãos, quem ainda tem anos e quem tem meses.';
          if (tem(s, 'viu-a-muralha-de-fora'))
            return 'Doze semanas ao lado de Jae-mun e dos outros dois. Eles contam a noite do círculo pelo lado de dentro, você conta pelo lado de fora, e as duas versões quase não batem.';
          return 'Doze semanas trocando os panos de Jae-mun. Ele nunca toca no assunto da escadaria. No último dia, pede que você queime a espada velha dele no forno da cozinha, para que ela não volte a Ohak.';
        },
      },
      {
        texto: 'Deixar prata para o óleo e o caldo da ala',
        disponivel: (s) => s.prata >= 20,
        exige: '20 de prata.',
        efeito(s) {
          s.prata -= 20;
          reputacao(s, 'lamparina', 3);
          reputacao(s, 'ohak', 2);
          const fim = tem(s, 'entrou-tarde-na-muralha')
            ? 'Seo-dam anota o seu nome na lista de quem paga e, logo abaixo, na de quem vai precisar.'
            : tem(s, 'viu-a-muralha-de-fora')
              ? 'Jae-mun diz que nunca soube o nome de quem ficou olhando naquela noite, e agora sabe.'
              : 'Jae-mun recusa a primeira tigela feita com aquela prata e aceita a segunda.';
          return 'Irmã Moon-ja empilha as vinte moedas na mesa da cozinha e compra raiz amarga para um mês inteiro. ' + fim;
        },
      },
      {
        texto: 'Deitar na esteira e deixar Seo-dam tratar você',
        disponivel: (s) => tem(s, 'entrou-tarde-na-muralha'),
        exige: 'Ter entrado tarde na Muralha.',
        efeito(s) {
          passar(s, 4);
          s.desgaste = Math.max(0, s.desgaste - 3);
          s.saudeMax = calcularSaudeMax(s);
          s.saude = Math.min(s.saude, s.saudeMax);
          return 'Quatro semanas de agulhas quentes nas costas e de caldo amargo. O branco das têmporas não volta a escurecer, mas o corpo recupera um pouco do que a espada levou, e a escada cansa menos.';
        },
      },
      {
        texto: 'Perguntar a Jae-mun o que se vê de dentro do círculo',
        disponivel: (s) => !tem(s, 'entrou-tarde-na-muralha'),
        exige: 'Não ter entrado no círculo.',
        efeito(s) {
          atributo(s, 'mente', 1);
          return tem(s, 'viu-a-muralha-de-fora')
            ? '"Nada", ele responde. "A gente fecha os olhos. Quem viu foi você." Ele pede que você descreva os rostos, um por um, e escuta de olhos fechados até o último.'
            : '"Um buraco no ar e cem respirações", ele responde. "Depois, só o cansaço." Ele fala olhando para o teto e não pergunta por que você foi embora.';
        },
      },
    ],
  },
  {
    id: 'eco3-cheolsan-os-cabos-sem-lamina',
    regiao: 'cheolsan',
    titulo: 'Os cabos sem lâmina',
    condicao: (s) => faz(s, 'leu-as-etiquetas', 2) || faz(s, 'perguntou-sobre-a-muralha', 2),
    texto: (s) =>
      'Numa forja de Cheolsan, o ferreiro Choi Pil-seong separa num cesto dezenas de cabos de espada sem lâmina, cada um com um fio cortado na ponta. Chegaram de Ohak, vendidos por peso. ' +
      (tem(s, 'leu-as-etiquetas')
        ? 'Num deles ainda pende uma etiqueta, e você conhece o nome: estava entre os duzentos e doze que você leu.'
        : '"A Lâmina manda os cabos velhos para virar espada nova da Muralha", ele explica. É mais do que o ancião de Ohak quis contar a você.'),
    opcoes: [
      {
        texto: 'Comprar um dos cabos e devolvê-lo a Ohak',
        disponivel: (s) => s.prata >= 15,
        exige: '15 de prata.',
        efeito(s) {
          s.prata -= 15;
          reputacao(s, 'ohak', 4);
          atributo(s, 'presenca', 0.5);
          return tem(s, 'leu-as-etiquetas')
            ? 'Pil-seong cobra pelo peso e não pergunta nada. Você manda o cabo a Ohak por um tropeiro, com a etiqueta intacta, e a resposta do ancião vem curta: o cabo voltou ao mesmo fio de onde saiu.'
            : 'Pil-seong cobra pelo peso. Você manda o cabo de volta a Ohak com um bilhete de três palavras: "Eu já sei." O ancião não responde, mas o cesto seguinte de Ohak chega a Cheolsan sem nenhum fio cortado.';
        },
      },
      {
        texto: 'Trabalhar uma semana na forja ao lado de Pil-seong',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'corpo', 0.8);
          reputacao(s, 'cheolsan', 3);
          return 'Você aprende a ouvir o ferro na bigorna. O dos cabos de Ohak soa mais agudo, cheio de Qi velho. Pil-seong diz que a espada feita com ele corta melhor e dura menos, igual a quem a segurava.';
        },
      },
      {
        texto: 'Contar aos mineiros de onde vem aquele ferro',
        efeito(s) {
          reputacao(s, 'ohak', -4);
          reputacao(s, 'cheolsan', 2);
          atributo(s, 'presenca', 0.8);
          return 'Na taverna da boca da mina, a história corre de mesa em mesa. Dois forjadores juram não trabalhar mais para Ohak, Pil-seong dobra o preço para a Lâmina, e o próximo mensageiro da seita pergunta por você pelo nome.';
        },
      },
    ],
  },
  {
    id: 'eco3-ohak-a-lista-da-vigilia',
    regiao: 'ohak',
    titulo: 'A lista da vigília',
    condicao: (s) => faz(s, 'cumpriu-vigilia', 2) && s.seita === 'lamina-serena',
    texto: () =>
      'Yeom Sa-hyeon entrega a você um papel com vinte nomes e um pincel. "Você vigiou a borda e voltou. Esta noite, quem comanda a vigília é você. Escolha dez." Metade da lista são veteranos de barba grisalha; a outra metade, novatos que nunca viram uma besta subir pelas pedras.',
    opcoes: [
      {
        texto: 'Escolher os dez veteranos',
        efeito(s) {
          reputacao(s, 'ohak', 3);
          atributo(s, 'mente', 0.6);
          return 'A noite passa sem um ruído que os veteranos não reconheçam, e ao amanhecer todos voltam. Os novatos ficaram no pátio, e no refeitório um deles leva a tigela para a outra ponta da mesa quando você se senta.';
        },
      },
      {
        texto: 'Levar os novatos e ir na frente deles',
        efeito(s) {
          reputacao(s, 'ohak', 5);
          iniciarCombate(s, 'besta-fenda', Math.max(1, s.reino), 'Na segunda hora, algo sobe pelas pedras, e dez novatos olham para as suas costas.');
          return 'Você distribui os novatos em duplas e fica no ponto mais baixo da borda, onde a pedra é mais lisa e a subida é mais fácil.';
        },
      },
      {
        texto: 'Ir só com três veteranos e cobrir o trecho inteiro',
        efeito(s) {
          if (teste(s, ['corpo', 'fluxo'], 12)) {
            atributo(s, 'corpo', 1);
            reputacao(s, 'ohak', 6);
            return 'Quatro pessoas para um trecho de dez. Vocês andam a noite toda de uma ponta à outra, e só duas coisas sobem; nenhuma passa. De manhã, Yeom risca da lista os dezessete que dormiram em paz.';
          }
          ferir(s, 12);
          reputacao(s, 'ohak', -2);
          return 'Uma besta sobe exatamente no trecho que ficou vazio. Você chega a tempo de fechar a passagem, não sem um corte fundo no flanco. De manhã, Yeom só pergunta por que eram quatro.';
        },
      },
    ],
  },
  {
    id: 'eco3-ohak-a-posicao-do-mestre',
    regiao: 'ohak',
    titulo: 'A posição do mestre Kwon',
    condicao: (s) => faz(s, 'apresentado-a-ohak', 2) && s.seita !== 'lamina-serena',
    texto: () =>
      'Chega um recado de Kwon Il-han, o mestre de postura que explicou uma posição a você no pátio externo de Ohak. São duas linhas: "Da outra vez, você assistiu. Desta vez, você segura." No pátio, ele espera de pé, com uma vara de bambu na mão e vinte discípulos olhando.',
    opcoes: [
      {
        texto: 'Segurar a posição até ele mandar parar',
        efeito(s) {
          if (teste(s, ['corpo', 'mente'], 11)) {
            atributo(s, 'corpo', 1.2);
            reputacao(s, 'ohak', 4);
            return 'A vara toca seu joelho, seu cotovelo, seu queixo, e cada correção fica. Na hora do sino, Kwon manda parar e diz aos discípulos que alguém de fora acabou de segurar mais do que eles.';
          }
          ferir(s, 5);
          atributo(s, 'corpo', 0.5);
          passar(s, 1);
          return 'As coxas cedem antes do sino. Kwon não ri: corrige o ângulo do seu pé com a vara e manda voltar no dia seguinte. Você volta todos os dias daquela semana, até as pernas aguentarem o sino inteiro.';
        },
      },
      {
        texto: 'Levar a Kwon um pacote de chá de Yeonseong',
        disponivel: (s) => s.prata >= 10,
        exige: '10 de prata.',
        efeito(s) {
          s.prata -= 10;
          reputacao(s, 'ohak', 3);
          atributo(s, 'presenca', 0.6);
          return 'Kwon cheira o chá, aprova com um grunhido e serve duas xícaras antes de qualquer lição. A conversa vai da posição do cavalo ao preço do arroz, e no fim ele chama dois instrutores para conhecer você.';
        },
      },
      {
        texto: 'Perguntar por que ele ensina alguém de fora',
        efeito(s) {
          atributo(s, 'mente', 0.8);
          reputacao(s, 'ohak', 1);
          return '"Porque os de dentro param de perguntar no segundo ano", Kwon responde. Ele mostra a posição de novo, devagar, e explica o que o manual da seita deixa de fora: onde o peso deve ficar quando o chão treme.';
        },
      },
    ],
  },
  {
    id: 'eco3-lamparina-a-resposta-de-yeom',
    regiao: 'lamparina',
    titulo: 'A resposta de Yeom',
    condicao: (s) => faz(s, 'carta-ao-mestre-yeom', 2),
    texto: () =>
      'Yeom Sa-hyeon sobe ao planalto sem escolta, com a sua carta dobrada no cinto. Em vez das duas linhas de sempre, traz uma pergunta: "O rapaz que você escondeu virou o melhor instrutor de novatos que eu tenho. Quero saber o que este mosteiro ensinou a ele que Ohak não ensina."',
    opcoes: [
      {
        texto: 'Mostrar o depósito de lenha e contar tudo',
        efeito(s) {
          reputacao(s, 'ohak', 4);
          atributo(s, 'mente', 0.6);
          return 'Você mostra a pilha de lenha, o canto seco, a fresta por onde passava a tigela de caldo. Yeom ouve tudo de pé, com as mãos nas costas. "Ser escondido", diz por fim. "Isso não está em nenhum dos nossos manuais."';
        },
      },
      {
        texto: 'Levar Yeom ao Abade para uma noite de chá',
        efeito(s) {
          reputacao(s, 'lamparina', 3);
          reputacao(s, 'ohak', 3);
          afeicao(s, 'abade', 1);
          return 'Os dois conversam até a lamparina baixar, quase sem se olhar. Você serve o chá e ouve pouco: a Fenda, a Muralha, um nome antigo que o Abade não termina de dizer. De manhã, Yeom desce sem se despedir, e o Abade fica no terraço até o meio-dia.';
        },
      },
      {
        texto: 'Pedir que ele troque o castigo dos degraus por outro',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 12)) {
            reputacao(s, 'ohak', 3);
            atributo(s, 'presenca', 1);
            return 'Yeom pensa por um tempo longo. "Dois anos de joelhos fizeram um instrutor", diz. "Quantos desistiram, eu não contei." Ele escreve uma linha no verso da sua carta e a guarda de volta no cinto.';
          }
          reputacao(s, 'ohak', -3);
          atributo(s, 'presenca', 0.4);
          return '"Você escreveu uma carta e acha que ganhou assento no conselho", ele responde, sem levantar a voz. Yeom desce o planalto na mesma tarde, e a pergunta dele fica sem resposta.';
        },
      },
    ],
  },
  {
    id: 'eco3-seoha-o-sermao-repetido',
    regiao: 'seoha',
    titulo: 'O sermão repetido',
    condicao: (s) => faz(s, 'anotou-o-sermao', 2) || faz(s, 'perguntou-a-dok', 2) || faz(s, 'jurou-ao-rio', 2),
    texto: (s) =>
      'Numa praça de Seoha, um pregador do Culto, Uhm Bom-sae, repete o sermão de Dok Gu-ryong para trinta refugiados sentados nos degraus de casas sem porta. ' +
      (tem(s, 'anotou-o-sermao')
        ? 'Você tem as palavras de Dok anotadas e percebe a troca: onde o patriarca disse "fechará", ele diz "abrirá".'
        : tem(s, 'perguntou-a-dok')
          ? '"Um irmão perguntou um dia o que acontece com quem não suporta", ele diz, apontando as casas. "Vira o rio. Como esta cidade."'
          : 'No fim, ele aponta para você: "Esta pessoa jurou diante de Dok. Que jure de novo, aqui."'),
    opcoes: [
      {
        texto: 'Contradizer o pregador diante dos refugiados',
        efeito(s) {
          reputacao(s, 'bambuzal', -4);
          reputacao(s, 'seoha', 3);
          atributo(s, 'presenca', 0.8);
          if (tem(s, 'anotou-o-sermao'))
            return 'Você lê em voz alta a frase como Dok a disse. Bom-sae gagueja, e metade dos refugiados se levanta antes do fim: o Culto prometia fechar a Fenda, não abri-la.';
          if (tem(s, 'perguntou-a-dok'))
            return 'Você conta o que viu no Bambuzal: veias roxas que se mexem, olhos que não acordam. Bom-sae tenta retomar o sermão, mas os refugiados já olham as casas sem porta de outro jeito.';
          afeicao(s, 'dok', -4);
          return 'Você diz que jurou uma vez e que não jura de novo. Bom-sae empalidece. A notícia sobe ao Bambuzal antes de você sair de Seoha, e Dok fica sabendo quem negou a palavra diante de trinta refugiados.';
        },
      },
      {
        texto: 'Conversar a sós com Bom-sae depois da pregação',
        efeito(s) {
          atributo(s, 'mente', 0.8);
          reputacao(s, 'seoha', 1);
          const fim = tem(s, 'anotou-o-sermao')
            ? 'Você mostra as suas anotações, e ele copia a frase certa na manga, com carvão.'
            : tem(s, 'perguntou-a-dok')
              ? 'Ele admite que nunca viu ninguém "virar o rio"; só repete o que ouviu.'
              : 'Ele quer saber como é a voz de Dok de perto. Você conta, e ele escuta sem piscar.';
          return 'Bom-sae é mais novo do que parece e decorou o sermão de ouvido, numa noite de chuva. ' + fim;
        },
      },
      {
        texto: 'Repetir o sermão com ele, palavra por palavra',
        efeito(s) {
          corromper(s, 3);
          afeicao(s, 'dok', 3);
          reputacao(s, 'bambuzal', 4);
          reputacao(s, 'seoha', -2);
          return 'As duas vozes ecoam entre as casas sem porta. No fim, doze refugiados pedem a tigela, e Bom-sae aponta para você como prova de quem já bebeu. Quando você deixa a praça, sente no peito o mesmo frio da clareira.';
        },
      },
    ],
  },
  {
    id: 'eco3-yeonseong-a-tigela-no-leilao',
    regiao: 'yeonseong',
    titulo: 'A tigela no leilão',
    condicao: (s) => faz(s, 'derrubou-a-tigela', 2),
    texto: () =>
      'No salão de leilões do Clã Mok, em Yeonseong, puxam para o tablado uma tigela de prata do tamanho de uma banheira, com a borda amassada de um lado. Você sabe de que tombo é aquele amassado. Na primeira fila, um rezador de manto escuro dá lance atrás de lance. Então ele vira o rosto e vê você.',
    opcoes: [
      {
        texto: 'Cobrir os lances do rezador e levar a tigela',
        disponivel: (s) => s.prata >= 40,
        exige: '40 de prata.',
        efeito(s) {
          s.prata -= 25;
          reputacao(s, 'bambuzal', -3);
          reputacao(s, 'yeonseong', 2);
          return 'A tigela sai para você por quarenta de prata. Você a leva a um ourives da rua da seda, que a derrete na mesma tarde e paga quinze pelo metal. O rezador assiste da porta da oficina e vai embora antes de o último lingote esfriar.';
        },
      },
      {
        texto: 'Esperar o rezador na viela dos fundos',
        efeito(s) {
          reputacao(s, 'bambuzal', -2);
          iniciarCombate(s, 'rezador-lua', Math.max(2, s.reino), 'O rezador entra na viela com a faca de osso já na mão. "Quem derrama o rio paga com o que tem dentro", ele diz.');
          return 'Você espera atrás das caixas de chá da viela, de onde se vê a porta dos fundos do salão.';
        },
      },
      {
        texto: 'Contar ao leiloeiro de onde veio a tigela',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 11)) {
            reputacao(s, 'yeonseong', 3);
            reputacao(s, 'bambuzal', -4);
            return 'O leiloeiro ouve "Culto" e "ritual" e suspende o lote. Dois guardas dos Mok acompanham o rezador até a rua, e a tigela desce para o cofre da família, onde ninguém do Bambuzal entra.';
          }
          reputacao(s, 'yeonseong', -3);
          atributo(s, 'presenca', 0.5);
          return 'O leiloeiro sorri e diz que, no salão dos Mok, prata não tem passado. A tigela sai para o rezador por trinta e duas moedas, e ele inclina a cabeça para você ao passar com ela.';
        },
      },
    ],
  },
  {
    id: 'eco3-lamparina-as-noites-de-seo-dam',
    regiao: 'lamparina',
    titulo: 'As noites de Seo-dam',
    condicao: (s) => faz(s, 'deixou-a-chama', 4),
    texto: () =>
      'Anos depois da noite em que a chama tremeu, você encontra Irmão Seo-dam encostado na parede do salão alto, magro, com os dedos roxos de frio. Desde aquela noite, é ele quem segura a lamparina sempre que o vento aperta. Ele não pede nada. Só não consegue mais levantar sem apoio.',
    opcoes: [
      {
        texto: 'Assumir as vigílias dele por uma estação',
        efeito(s) {
          passar(s, 12);
          s.qi = Math.max(0, s.qi - 10);
          atributo(s, 'fluxo', 1);
          reputacao(s, 'lamparina', 5);
          afeicao(s, 'abade', 3);
          return 'Doze semanas de noites no salão alto, com as mãos no bronze sempre que o vento muda. Seo-dam dorme a noite inteira pela primeira vez em anos. No fim da estação, o Abade põe o seu nome de volta na escala da vigília, sem comentar.';
        },
      },
      {
        texto: 'Pagar o caldo de raiz que ele precisa tomar',
        disponivel: (s) => s.prata >= 15,
        exige: '15 de prata.',
        efeito(s) {
          s.prata -= 15;
          reputacao(s, 'lamparina', 2);
          afeicao(s, 'abade', 1);
          return 'Irmã Moon-ja ferve o caldo com a raiz que a sua prata comprou, e Seo-dam toma sem reclamar do gosto. Os dedos dele voltam a ter cor. E ele continua segurando a chama sem ninguém ao lado.';
        },
      },
      {
        texto: 'Lembrar a ele que a chama voltou sozinha da outra vez',
        efeito(s) {
          reputacao(s, 'lamparina', -3);
          atributo(s, 'presenca', 0.6);
          afeicao(s, 'abade', -2);
          return 'Seo-dam olha para você por um longo tempo. "Voltou porque eu fiquei aquela hora inteira com a mão no bronze", diz. "Você estava de braços cruzados, a três passos, e não quis ver." Ele se levanta sem apoio, com esforço, só para sair de perto.';
        },
      },
    ],
  },
  {
    id: 'eco3-ohak-o-rapaz-dos-degraus',
    regiao: 'ohak',
    titulo: 'O rapaz que você entregou',
    condicao: (s) => faz(s, 'entregou-o-fugitivo', 2),
    texto: () =>
      'Na escadaria de Ohak, um rapaz de joelhos esfolados esfrega os degraus com uma escova curta. É o fugitivo que você entregou ao mensageiro na cozinha da Lamparina. O castigo, ele conta sem erguer os olhos, é limpar os mil degraus até o conselho mandar parar. "O selo que deram a você ainda vale alguma coisa?"',
    opcoes: [
      {
        texto: 'Gastar o selo de recomendação pedindo o perdão dele',
        efeito(s) {
          reputacao(s, 'ohak', -3);
          atributo(s, 'presenca', 1);
          return 'O ancião do conselho aceita o selo e risca o resto do castigo com uma linha só. O rapaz se levanta sem pedir licença pela primeira vez desde a Lamparina. A recomendação que você tinha em Ohak acaba ali.';
        },
      },
      {
        texto: 'Pegar outra escova e limpar com ele até o anoitecer',
        efeito(s) {
          atributo(s, 'corpo', 0.6);
          reputacao(s, 'ohak', 2);
          return 'Vocês esfregam cento e quarenta degraus sem conversar. No último, ele diz o próprio nome, Kang Ra-on, e conta que desde a volta ninguém em Ohak tinha perguntado.';
        },
      },
      {
        texto: 'Dizer que o entregaria de novo',
        efeito(s) {
          atributo(s, 'presenca', 0.8);
          reputacao(s, 'ohak', 3);
          return 'Ele concorda com a cabeça e volta a esfregar. Um ancião que passava ouviu tudo e repete no refeitório que você tem a firmeza que a seita pede. O rapaz nunca mais ergue os olhos quando você passa.';
        },
      },
    ],
  },
  {
    id: 'eco3-cheolsan-o-menino-das-mulas',
    regiao: 'cheolsan',
    titulo: 'O menino das mulas',
    condicao: (s) => faz(s, 'ouviu-o-tropeiro', 2),
    texto: () =>
      'Na boca da mina de Cheolsan, você reconhece as três mulas antes das pessoas. O tropeiro que trouxe notícias ao planalto agora carrega minério, e o menino, já quase da altura das mulas, desce às galerias toda manhã. "O preço do arroz que eu contei", diz o tropeiro. "Pagamos com isto. A dívida com os Mok está no nome dele."',
    opcoes: [
      {
        texto: 'Pagar parte da dívida do menino aos Mok',
        disponivel: (s) => s.prata >= 30,
        exige: '30 de prata.',
        efeito(s) {
          s.prata -= 30;
          reputacao(s, 'cheolsan', 4);
          atributo(s, 'presenca', 0.6);
          return 'O escrivão dos Mok risca trinta moedas do livro e avisa que ainda faltam quarenta e uma. O menino sobe da galeria naquela tarde e passa a separar minério na boca da mina, à luz do dia. O tropeiro aperta a sua mão com as duas dele.';
        },
      },
      {
        texto: 'Trocar notícias com o tropeiro, como no planalto',
        efeito(s) {
          atributo(s, 'mente', 0.9);
          reputacao(s, 'cheolsan', 1);
          return 'Desta vez é ele quem escuta: você conta da Fenda e das seitas. Em troca, ele conta das galerias que os Mok fecharam sem explicar e do capataz que pesa o minério numa balança que sempre puxa para baixo.';
        },
      },
      {
        texto: 'Tirar o menino da galeria na frente do capataz',
        efeito(s) {
          reputacao(s, 'cheolsan', 2);
          iniciarCombate(s, 'capataz-mina', Math.max(1, s.reino), 'O capataz larga a balança e vem com a barra de ferro na mão. "Dívida não sai da mina de mãos dadas", ele diz.');
          return 'Você desce a rampa e segura o menino pelo ombro, diante de vinte mineiros parados com as picaretas no ar.';
        },
      },
    ],
  },
  {
    id: 'eco3-margens-ainda-nao',
    regiao: 'margens',
    titulo: 'A voz que diz "ainda não"',
    condicao: (s) => faz(s, 'ouviu-yoo-seul', 2),
    texto: () =>
      'Na borda da Fenda, numa noite sem vento, uma voz sobe do fundo, tão baixa que parece nascer dentro da sua cabeça: "ainda não". São as palavras que Yoo-seul repetia no seu colo, à beira do poço. Lá embaixo, onde a luz roxa acaba, alguma coisa corre sem sair do lugar.',
    opcoes: [
      {
        texto: 'Descer pela corda até onde a voz fica clara',
        efeito(s) {
          if (teste(s, ['fluxo', 'mente'], 12)) {
            marcar(s, 'sabe-do-leito');
            atributo(s, 'fluxo', 1);
            return 'Trinta braças abaixo, o roxo escurece e a voz fica nítida. Por baixo dela corre água de verdade, e há um som de duas lâminas encostadas que não se separam. Yoo-seul não sonhou: no fundo, dois velhos ainda seguram alguma coisa.';
          }
          ferir(s, 10);
          corromper(s, 3);
          return 'A corda gira, a luz roxa entra pelos olhos e o Qi selvagem gruda na pele. Você sobe de volta sem saber quanto tempo passou ali. Só a voz continua, igual: "ainda não".';
        },
      },
      {
        texto: 'Responder à voz, em voz alta',
        efeito(s) {
          corromper(s, 4);
          atributo(s, 'mente', 1);
          return 'Você pergunta: "Quando, então?" A voz não responde, mas o chão sim: um tremor curto, de baixo para cima, e um fio de luz roxa que sobe até o seu peito e fica. Os caçadores da fogueira mais próxima juram que a Fenda nunca respondeu a ninguém.';
        },
      },
      {
        texto: 'Acampar longe da borda e voltar com a luz do dia',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'corpo', 0.4);
          return 'De dia, o mesmo trecho é só pedra e vento. Você espera a semana inteira, deixa uma marca de carvão na rocha, no ponto exato, e a voz não volta a subir enquanto você está ali.';
        },
      },
    ],
  },
  {
    id: 'eco3-ohak-a-respiracao-de-du-seok',
    regiao: 'ohak',
    titulo: 'A respiração de Du-seok',
    condicao: (s) => faz(s, 'ensinou-du-seok', 2),
    texto: () =>
      'Han Du-seok, agora de mechas brancas e ainda de pé, leva você ao terraço de Yeom Sa-hyeon. A respiração curta que você ensinou correu o círculo inteiro. "Na última Muralha morreram quatro, em vez de doze", diz Yeom. "E o selo fechou um dedo a menos. Quero ouvir de quem ensinou se devo proibi-la."',
    opcoes: [
      {
        texto: 'Defender a respiração: quatro mortos são melhores que doze',
        efeito(s) {
          s.mundo.fenda = Math.min(100, s.mundo.fenda + 1);
          reputacao(s, 'ohak', -2);
          atributo(s, 'presenca', 1);
          return 'Yeom ouve sem interromper e não proíbe nada. Du-seok desce do terraço quase correndo para contar aos outros. O círculo continua respirando curto, e a Fenda, naquele ano, alarga um dedo a mais.';
        },
      },
      {
        texto: 'Ensinar a respiração ao próprio Yeom, para ele decidir',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'mente', 1);
          reputacao(s, 'ohak', 4);
          return 'Uma semana de madrugadas no terraço. Yeom aprende rápido e não diz o que decidiu. No último dia, fala apenas: "Agora sei o que estou proibindo, se proibir."';
        },
      },
      {
        texto: 'Pedir a Du-seok que pare de ensinar',
        efeito(s) {
          s.mundo.fenda = Math.max(0, s.mundo.fenda - 0.5);
          reputacao(s, 'ohak', 4);
          atributo(s, 'mente', 0.5);
          return 'Du-seok obedece sem discutir. Yeom proíbe a respiração curta no círculo na mesma tarde, e o selo volta a fechar inteiro, pago do jeito antigo. Dali em diante, Du-seok troca de fila no refeitório quando você entra.';
        },
      },
    ],
  },
  {
    id: 'eco3-bambuzal-a-promessa-quebrada',
    regiao: 'bambuzal',
    titulo: 'A promessa quebrada',
    condicao: (s) => faz(s, 'prometeu-nao-voltar-ao-bambuzal', 1),
    texto: () =>
      'Mal você pisa na primeira trilha do Bambuzal, o mesmo irmão de manto escuro que pesou a sua bolsa sai da névoa, agora com cinco atrás dele. "Quarenta moedas compraram a sua ausência", diz. "Você está pisando nela."',
    opcoes: [
      {
        texto: 'Pagar de novo, em dobro',
        disponivel: (s) => s.prata >= 80,
        exige: '80 de prata.',
        efeito(s) {
          marcar(s, 'pagou-a-promessa-em-dobro');
          s.prata -= 80;
          reputacao(s, 'bambuzal', -2);
          afeicao(s, 'dok', -2);
          return 'Ele pesa a bolsa na mão, como da outra vez, e depois abre e conta as oitenta moedas devagar, para que os outros vejam. "Dok vai saber que o preço subiu", avisa, e abre caminho. Os seis somem entre os bambus sem tirar os olhos de você.';
        },
      },
      {
        texto: 'Abrir caminho na lâmina',
        efeito(s) {
          reputacao(s, 'bambuzal', -3);
          iniciarCombate(s, 'rezador-lua', Math.max(2, s.reino), 'O irmão da frente puxa a faca de osso. "A promessa era sua. A conta, agora, é nossa."');
          return 'Você não abre a bolsa. Os cinco de trás se espalham pela trilha para que ninguém fuja, nem você, nem eles.';
        },
      },
      {
        texto: 'Dizer que está só de passagem e mostrar as mãos vazias',
        efeito(s) {
          if (teste(s, ['presenca', 'mente'], 12)) {
            atributo(s, 'presenca', 1);
            reputacao(s, 'bambuzal', -2);
            return 'Eles não tocam nas armas. Seguem você seis passos atrás o dia inteiro, e em cada curva de trilha um deles já está esperando, com a mão longe da faca.';
          }
          ferir(s, 8);
          reputacao(s, 'bambuzal', -4);
          return 'O irmão da frente não acredita. Um corte rápido na sua coxa serve de recibo, e os seis somem na névoa antes que você levante a guarda.';
        },
      },
    ],
  },
];
