import type { Estado } from '../core/estado';
import { atributo, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import type { Evento } from './eventos';

/**
 * Yeonseong, Seoha e Ohak, lote 3 (2026-12-15). Para quem não tem seita, eram as regiões com menos cenas
 * depois do lote de Ohak e Cais: Ohak 4,3, Seoha 5, Yeonseong 5,8 em média. Seis cenas e duas voltas.
 * Toda marca nova pesa na conduta (conduta-marcas.ts) ou é lida por uma volta deste arquivo.
 */

const idade = (s: Estado) => 15 + Math.floor(s.semana / 48);

export const EVENTOS_CIDADES: Evento[] = [
  // ——— Yeonseong ———
  {
    id: 'yeonseong-o-escrevedor',
    regiao: 'yeonseong',
    titulo: 'A banca do escrevedor',
    texto: () =>
      'Na praça do mercado, o escrevedor público So Pal-bong escreve cartas para quem não sabe escrever, a três moedas a folha. Hoje ele está com a mão direita enfaixada e uma fila de doze pessoas na frente da banca. "Você sabe segurar um pincel? Eu dito o começo e o fim, que é sempre igual. O meio, quem paga é que diz."',
    opcoes: [
      {
        texto: 'Escrever as cartas da fila até o fim do dia',
        efeito(s) {
          passar(s, 1);
          s.prata += 6;
          atributo(s, 'mente', 0.5);
          reputacao(s, 'yeonseong', 2);
          marcar(s, 'escreveu-as-cartas-da-praca');
          return 'Uma mãe que pede ao filho no exército para comer direito. Um carregador que pede perdão ao irmão por uma dívida de oito anos. Um velho que dita uma carta para a esposa morta e pede para você ler em voz alta antes de dobrar. No fim do dia, Pal-bong divide a féria com você: 6 de prata. (Mente +0,5.)';
        },
      },
      {
        texto: 'Ler as cartas antes de dobrar e vender o que interessa aos Mok',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['mente', 'presenca'], 10)) {
            s.prata += 22;
            marcar(s, 'vendeu-as-cartas-aos-mok');
            return 'Entre doze cartas, duas valem alguma coisa: um mercador da Estepe pedindo um empréstimo escondido e um guarda do portão leste marcando encontro com um barqueiro do Cais. A casa de chá dos Mok paga 22 de prata pelas duas e não pergunta como você soube.';
          }
          reputacao(s, 'yeonseong', -3);
          return 'Pal-bong vê você copiando um trecho num papel à parte. Sem uma palavra, toma o pincel da sua mão com a mão boa, e a fila inteira entende o que aconteceu. No fim da tarde, a praça já sabe.';
        },
      },
      {
        texto: 'Ensinar Pal-bong a segurar o pincel com a mão esquerda',
        efeito(s) {
          passar(s, 2);
          if (teste(s, ['mente', 'fluxo'], 10)) {
            atributo(s, 'fluxo', 0.4);
            reputacao(s, 'yeonseong', 3);
            return 'Duas semanas de traço torto, papel rasgado e paciência. Na terceira, a letra dele com a esquerda é feia, mas dá para ler, e a fila volta a andar. (Fluxo +0,4.)';
          }
          atributo(s, 'mente', 0.2);
          return 'A mão esquerda dele não obedece. Depois de duas semanas, Pal-bong agradece, fecha a banca e espera a direita sarar. A fila vai para o escrevedor do portão sul, que cobra o dobro.';
        },
      },
    ],
  },
  {
    id: 'yeonseong-a-ronda-da-muralha',
    regiao: 'yeonseong',
    titulo: 'A ronda da muralha',
    condicao: (s) => idade(s) >= 16,
    texto: () =>
      'A guarda da muralha contrata gente de fora para as rondas de inverno: uma lanterna, uma lança sem ponta e 10 de prata por um mês de noites. Na terceira noite, um homem de verde-escuro aparece no seu trecho da muralha com um cesto de frascos de Qi selvagem e uma corda. Ele põe 25 de prata no parapeito. "Você está olhando para o outro lado. Sempre esteve."',
    opcoes: [
      {
        texto: 'Recusar a prata e chamar a guarda',
        efeito(s) {
          passar(s, 4);
          s.prata += 10;
          marcar(s, 'entregou-o-contrabando');
          reputacao(s, 'yeonseong', 3);
          iniciarCombate(s, 'capanga-mok', undefined, 'O homem de verde-escuro chuta a lanterna da sua mão antes que o apito termine de soar.');
          return 'Você leva o apito à boca.';
        },
      },
      {
        texto: 'Olhar para o outro lado',
        efeito(s) {
          passar(s, 4);
          s.prata += 35;
          marcar(s, 'aceitou-a-prata-da-muralha');
          s.agenda.push({ ano: ano(s) + 1, id: 'yeonseong-a-capita-da-muralha' });
          return 'O cesto desce pela corda do lado de fora da muralha, frasco por frasco, sem um tinido. Você termina o mês com 35 de prata: 10 da guarda e 25 do parapeito. Na última noite, a capitã da ronda passa pelo seu trecho e olha um tempo para a marca da corda na pedra.';
        },
      },
      {
        texto: 'Pegar a prata e chamar a guarda assim mesmo',
        efeito(s) {
          passar(s, 4);
          if (teste(s, ['presenca', 'fluxo'], 11)) {
            s.prata += 35;
            marcar(s, 'enganou-o-contrabandista');
            reputacao(s, 'yeonseong', 2);
            return 'Você guarda as 25 moedas, espera o cesto chegar na metade da corda e apita. A guarda pega o cesto, o homem foge pelos telhados e ninguém pergunta por que você demorou para apitar. No fim do mês, são 35 de prata no total.';
          }
          s.prata += 10;
          marcar(s, 'enganou-o-contrabandista');
          iniciarCombate(s, 'capanga-mok', undefined, 'O homem de verde-escuro vê a sua mão ir ao apito e pega a prata de volta pelo seu pulso.');
          return 'Você ainda tem as moedas na mão quando ele entende.';
        },
      },
    ],
  },
  {
    id: 'yeonseong-a-espada-penhorada',
    regiao: 'yeonseong',
    titulo: 'A espada da casa de penhores',
    texto: () =>
      'Na vitrine da casa de penhores, entre panelas e brincos, há uma espada longa de bainha cinza, com o nó de seda da Lâmina Serena ainda amarrado no cabo. O penhorista diz que um velho deixou a espada há dois anos e nunca voltou para buscar. Quer 30 de prata. Ao lado, um menino de rua olha a espada com a boca aberta.',
    opcoes: [
      {
        texto: 'Comprar a espada e levar de volta a Ohak (30 de prata)',
        disponivel: (s) => s.prata >= 30,
        exige: '30 de prata.',
        efeito(s) {
          s.prata -= 30;
          passar(s, 2);
          reputacao(s, 'ohak', 6);
          atributo(s, 'presenca', 0.3);
          marcar(s, 'devolveu-a-espada-penhorada');
          return 'No portão de Ohak, o guarda reconhece o nó de seda e manda chamar um ancião. A espada era de um mestre que desceu a escadaria velho e doente, e de quem ninguém teve mais notícia. O ancião segura a bainha com as duas mãos e pergunta o seu nome para escrever no livro da seita. (Presença +0,3.)';
        },
      },
      {
        texto: 'Estudar a lâmina na vitrine enquanto o penhorista atende',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['mente'], 9)) {
            atributo(s, 'mente', 0.4);
            atributo(s, 'fluxo', 0.3);
            return 'O fio tem desgaste de um lado só, perto da ponta: o dono cortava sempre de cima para baixo, com o pulso firme. Você passa a manhã repetindo o movimento com a mão vazia, na rua dos curtumes. (Mente +0,4; Fluxo +0,3.)';
          }
          atributo(s, 'mente', 0.1);
          return 'O penhorista fecha a vitrine com um pano antes que você veja qualquer coisa. "Olhar também se paga."';
        },
      },
      {
        texto: 'Dizer ao penhorista que espada da Lâmina não se vende',
        efeito(s) {
          if (teste(s, ['presenca'], 10)) {
            reputacao(s, 'ohak', 2);
            reputacao(s, 'yeonseong', -1);
            return 'O penhorista pensa na guarda de Ohak descendo até a loja dele e tira a espada da vitrine na mesma hora. Na semana seguinte, ela não está mais lá, e ele jura que a mandou de volta. O menino de rua jura que viu um homem dos Mok sair com ela debaixo do braço.';
          }
          reputacao(s, 'yeonseong', -2);
          return 'O penhorista ri e põe a espada mais para a frente na vitrine, com o preço riscado e outro maior escrito em cima: 45.';
        },
      },
    ],
  },
  // ——— Seoha ———
  {
    id: 'seoha-o-correio-fechado',
    regiao: 'seoha',
    titulo: 'O correio fechado',
    texto: () =>
      'Atrás de uma porta pregada, o correio de Seoha ainda guarda os sacos de cartas do ano da febre. Ninguém veio buscar: quem escreveu morreu, ou fugiu, ou as duas coisas. A poeira roxa entrou pelas frestas e assentou sobre os envelopes, mas muitos ainda têm o nome e a rua legíveis. Metade é endereçada a Yeonseong.',
    opcoes: [
      {
        texto: 'Levar um saco de cartas para entregar em Yeonseong',
        efeito(s) {
          passar(s, 2);
          s.corrupcao += 1;
          marcar(s, 'levou-as-cartas-de-seoha');
          s.agenda.push({ ano: ano(s) + 1, id: 'seoha-a-carta-entregue' });
          return 'Você bate a poeira dos envelopes um por um, do lado de fora, com o rosto enrolado num pano. Mesmo assim, a garganta arde a semana inteira. São quarenta e três cartas para Yeonseong. (Corrupção +1.)';
        },
      },
      {
        texto: 'Procurar nos sacos alguma carta com dinheiro dentro',
        efeito(s) {
          passar(s, 1);
          s.corrupcao += 1;
          if (teste(s, ['mente'], 9)) {
            s.prata += 18;
            marcar(s, 'abriu-as-cartas-de-seoha');
            return 'Os envelopes com moeda dentro pesam diferente. Você acha nove e junta 18 de prata, contadas com a mão enluvada. As cartas abertas ficam no chão do correio, com a poeira entrando nelas. (Corrupção +1.)';
          }
          marcar(s, 'abriu-as-cartas-de-seoha');
          ferir(s, 4);
          return 'Você abre envelope atrás de envelope e acha papel, papel, papel e uma mecha de cabelo de criança. A poeira sobe a cada saco que vira. Você sai tossindo e de mãos vazias. (Corrupção +1.)';
        },
      },
      {
        texto: 'Pregar a porta de novo e seguir',
        efeito(s) {
          atributo(s, 'presenca', 0.2);
          return 'Você recoloca as tábuas com uma pedra no lugar do martelo. Na porta, alguém escreveu a carvão, há muito tempo, a palavra "esperem". Você não sabe se era para quem ia chegar ou para quem já tinha ido embora.';
        },
      },
    ],
  },
  {
    id: 'seoha-a-pintora-das-portas',
    regiao: 'seoha',
    titulo: 'A pintora das portas',
    texto: () =>
      'Numa rua de casas fechadas, uma mulher de cabelo branco pinta rostos nas portas, um em cada porta, com tinta de terra e um pincel de crina. Ela se chama Gam Bong-ae e morava nesta rua antes da febre. "Eu pinto quem morava em cada casa. Se eu parar, ninguém mais sabe." Faltam onze portas, e o pote de tinta está quase vazio.',
    opcoes: [
      {
        texto: 'Buscar terra vermelha na encosta para a tinta dela',
        efeito(s) {
          passar(s, 2);
          atributo(s, 'corpo', 0.3);
          marcar(s, 'trouxe-tinta-para-bong-ae');
          return 'Duas semanas carregando terra da encosta, onde a poeira roxa não chega. Bong-ae mói a terra com óleo de lamparina e volta a pintar. Na última porta antes de você ir embora, ela pinta um rosto que você não conhece e diz que é o filho dela. (Corpo +0,3.)';
        },
      },
      {
        texto: 'Sentar com ela e perguntar quem morava em cada casa',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'mente', 0.5);
          return 'O ferreiro que cantava errado. As gêmeas que roubavam pêssegos. O monge que vinha da Lamparina às quintas e foi o primeiro a ficar com as veias roxas. Ela conta cada porta como quem conta vizinhos numa festa. Quando o sol se põe, ainda faltam seis. (Mente +0,5.)';
        },
      },
      {
        texto: 'Dizer a ela que a poeira vai matá-la se ficar',
        efeito(s) {
          if (teste(s, ['presenca'], 10)) {
            passar(s, 1);
            marcar(s, 'tirou-bong-ae-de-seoha');
            reputacao(s, 'yeonseong', 1);
            return 'Ela ouve, olha as onze portas que faltam e fica um tempo calada. Depois pinta mais uma, a da casa dela, e deixa as outras dez em branco. Você leva Bong-ae e o pote vazio até Yeonseong, onde uma sobrinha dela vende sandálias perto do portão sul.';
          }
          atributo(s, 'presenca', 0.1);
          return 'Ela continua pintando enquanto você fala, e no fim responde sem virar o rosto: "Eu sei o que a poeira faz. Eu vi a rua inteira." O pincel não para.';
        },
      },
    ],
  },
  // ——— Ohak ———
  {
    id: 'ohak-o-pinheiro-marcado',
    regiao: 'ohak',
    titulo: 'O pinheiro marcado',
    condicao: (s) => s.seita !== 'lamina-serena',
    texto: () =>
      'Fora da trilha, no pinheiral, um lenhador de Yeonseong derruba pinheiros que ninguém vigia. Ele está prestes a cortar um tronco grosso, todo riscado de golpes antigos: centenas de talhos de espada, em linhas retas, a alturas diferentes, alguns tão velhos que a casca cresceu por cima. "Madeira boa. Os riscos saem na plaina."',
    opcoes: [
      {
        texto: 'Pedir um dia para estudar os talhos antes do corte',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['mente', 'fluxo'], 10)) {
            atributo(s, 'fluxo', 0.6);
            atributo(s, 'mente', 0.3);
            return 'Os talhos de baixo são de criança, curtos e tortos. Os de cima são de alguém que cresceu na frente desta árvore, cortando sempre no mesmo ponto, até o corte ficar fundo e limpo. Você passa o dia acompanhando com o dedo a mudança de um talho para o outro. (Fluxo +0,6; Mente +0,3.)';
          }
          atributo(s, 'mente', 0.2);
          return 'Você passa o dia olhando os talhos e não entende a ordem deles. O lenhador derruba a árvore ao entardecer, e os riscos vão para Yeonseong em quatro toras.';
        },
      },
      {
        texto: 'Avisar o portão da Lâmina sobre o lenhador',
        efeito(s) {
          passar(s, 1);
          reputacao(s, 'ohak', 4);
          marcar(s, 'salvou-o-pinheiro-marcado');
          return 'Dois discípulos descem com você. O lenhador vai embora com o machado e nenhuma tora. Um dos discípulos passa a mão no tronco e diz o nome de um mestre que morreu antes de ele nascer, um mestre que treinou ali a vida inteira.';
        },
      },
      {
        texto: 'Ajudar o lenhador a cortar e carregar as toras',
        efeito(s) {
          passar(s, 1);
          s.prata += 9;
          atributo(s, 'corpo', 0.3);
          marcar(s, 'cortou-o-pinheiro-marcado');
          return 'Quatro toras, duas viagens até a estrada. O lenhador paga 9 de prata e conta que em Yeonseong uma tora com risco de espada vale o dobro, porque os ricos gostam de pendurar na parede. (Corpo +0,3.)';
        },
      },
    ],
  },
  // ——— voltas ———
  {
    id: 'yeonseong-a-capita-da-muralha',
    regiao: 'yeonseong',
    soAgenda: true,
    titulo: 'A capitã da ronda',
    condicao: (s) => tem(s, 'aceitou-a-prata-da-muralha'),
    texto: () =>
      'A capitã da ronda de inverno, Dan Ok-hui, espera você numa casa de chá com um frasco vazio em cima da mesa. Ela achou o cesto: os frascos de Qi selvagem foram parar nas mãos de meninos do portão sul, e dois deles estão na casa dos febris. "A marca da corda estava no seu trecho."',
    opcoes: [
      {
        texto: 'Contar quem pagou e como o homem era',
        efeito(s) {
          reputacao(s, 'yeonseong', 2);
          marcar(s, 'contou-a-capita');
          return 'Você descreve o homem de verde-escuro, a voz, a corda. Ok-hui escreve tudo e não diz nada sobre a prata. Na saída, ela deixa claro que a próxima ronda de inverno já tem gente.';
        },
      },
      {
        texto: 'Dar à capitã a prata do parapeito para a casa dos febris (25)',
        disponivel: (s) => s.prata >= 25,
        exige: '25 de prata.',
        efeito(s) {
          s.prata -= 25;
          reputacao(s, 'yeonseong', 3);
          marcar(s, 'pagou-os-febris-do-portao');
          return 'Ok-hui conta as moedas, guarda no cinto e manda um garoto levar à casa dos febris. "Isso não apaga a corda." Mas, quando você sai, ela já está falando de outra coisa com o homem do balcão.';
        },
      },
      {
        texto: 'Negar tudo',
        efeito(s) {
          if (teste(s, ['presenca'], 12)) {
            return 'Você diz que a corda podia estar em qualquer trecho e que no seu ninguém passou. Ok-hui ouve até o fim, guarda o frasco e paga o chá dos dois. Você sai sem saber se ela acreditou.';
          }
          reputacao(s, 'yeonseong', -5);
          marcar(s, 'mentiu-a-capita');
          return 'Ok-hui deixa você terminar e põe na mesa a lanterna da ronda, com o seu número pintado nela, achada embaixo do seu trecho no dia seguinte. A partir daí, o seu rosto é conhecido em todos os portões.';
        },
      },
    ],
  },
  {
    id: 'seoha-a-carta-entregue',
    regiao: 'yeonseong',
    soAgenda: true,
    titulo: 'A carta de Seoha',
    condicao: (s) => tem(s, 'levou-as-cartas-de-seoha'),
    texto: () =>
      'Das quarenta e três cartas de Seoha, você entregou trinta e uma: as outras eram para casas que já não existem. Hoje, uma mulher que recebeu uma delas atravessa o mercado para falar com você. É da irmã dela, escrita no último dia antes de o portão de Seoha fechar. "Ela escreveu que não estava com medo. Eu passei a vida achando que ela tinha morrido com medo."',
    opcoes: [
      {
        texto: 'Ouvir o que mais a carta dizia',
        efeito(s) {
          atributo(s, 'presenca', 0.4);
          reputacao(s, 'yeonseong', 2);
          return 'Ela lê a carta inteira em voz alta, no meio do mercado, e as pessoas param para ouvir. É sobre um gato, um pé de ameixa e a receita de um bolinho. Quando termina, um homem da banca ao lado diz que a irmã dele também morava em Seoha e pergunta se sobrou alguma carta. (Presença +0,4.)';
        },
      },
      {
        texto: 'Voltar a Seoha atrás das cartas que sobraram no correio',
        efeito(s) {
          passar(s, 4);
          s.corrupcao += 2;
          reputacao(s, 'yeonseong', 4);
          return 'Mais um mês de poeira e de nomes de rua. Você traz o último saco do correio de Seoha e entrega carta por carta, de porta em porta, em Yeonseong. Algumas portas não abrem. A maioria abre. (Corrupção +2.)';
        },
      },
    ],
  },
];
