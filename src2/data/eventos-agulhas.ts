import type { Estado } from '../core/estado';
import { afeicao, atributo, corromper, faz, ferir, lembrar, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import { deMeridiano } from '../core/cultivo';
import type { Evento } from './eventos';

/**
 * Lago das Sete Agulhas: 8 eventos do lago (com o arco de Bok Ye-rin), 3 consequências agendadas
 * e 4 ecos de marcas antigas (silhueta das Margens, ralo, peregrina e óleo da Lamparina).
 */

/** Troca o primeiro meridiano na ordem pedida (2 = podre, 0 = fechado) por um aberto e limpo. */
function tratarCanal(s: Estado, ordem: (0 | 2)[]): string | null {
  for (const v of ordem) {
    const i = s.meridianos.indexOf(v);
    if (i >= 0) {
      s.meridianos[i] = 1;
      return `meridiano ${deMeridiano(i)}`;
    }
  }
  return null;
}

const limpar = (s: Estado, n: number) => {
  s.corrupcao = Math.max(0, s.corrupcao - n);
};

const yeRin = (s: Estado) => s.npcs['ye-rin'] ?? 0;

/** Levou as paredes para fora do lago (e não desfez) ou ajudou a Lâmina a copiá-las. */
const traiuOLago = (s: Estado) =>
  tem(s, 'guiou-a-lamina') || tem(s, 'vendeu-a-copia') || (tem(s, 'copiou-as-paredes') && !tem(s, 'queimou-a-copia'));

export const EVENTOS_AGULHAS: Evento[] = [
  // ——— O lago ———
  {
    id: 'agulhas-a-esteira-de-tratamento',
    regiao: 'agulhas',
    titulo: 'A esteira das agulheiras',
    texto: () =>
      'Na palafita de tratamento, Yoo Ok-ran deita você numa esteira de junco e conta doze agulhas sobre um pano branco. "Numa tarde eu abro um meridiano fechado ou puxo para fora o que a Fenda deixou. As duas coisas juntas, não: o corpo não aguenta." O preço está escrito a carvão no poste: vinte de prata.',
    opcoes: [
      {
        texto: 'Abrir um meridiano fechado',
        disponivel: (s) => s.prata >= 20 && s.meridianos.includes(0),
        exige: '20 de prata e um meridiano fechado.',
        efeito(s) {
          s.prata -= 20;
          passar(s, 1);
          const m = tratarCanal(s, [0]);
          if (!m) {
            atributo(s, 'fluxo', 0.5);
            return 'Ok-ran procura um canal fechado e não acha nenhum. Cobra assim mesmo, "pelo tempo", e espeta dois pontos nos pulsos para o Qi correr mais solto.';
          }
          if (teste(s, ['corpo'], 8)) {
            return `Ok-ran enfia a agulha mais comprida dois dedos abaixo da clavícula e gira devagar. Algo estala por dentro, morno, e o ${m} se abre. Você dorme a semana inteira e acorda com fome.`;
          }
          ferir(s, 6);
          return `O seu corpo trava de dor e Ok-ran precisa prender seu ombro com o joelho. O ${m} se abre assim mesmo, mas você passa a semana sem conseguir erguer o braço.`;
        },
      },
      {
        texto: 'Puxar para fora a corrupção',
        disponivel: (s) => s.prata >= 20,
        exige: '20 de prata.',
        efeito(s) {
          s.prata -= 20;
          passar(s, 1);
          limpar(s, 8);
          const p = tratarCanal(s, [2]);
          return `Ok-ran espeta onze agulhas ao longo das suas costas e espera. De cada uma escorre uma gota escura, quase roxa, que ela recolhe numa concha.${p ? ` O ${p}, que estava podre, volta a correr limpo.` : ''} (Corrupção −8.)`;
        },
      },
      {
        texto: 'Pagar com trabalho: ferver ataduras',
        efeito(s) {
          passar(s, 3);
          limpar(s, 3);
          reputacao(s, 'agulhas', 3);
          return 'Três semanas mexendo um caldeirão de ataduras com um remo. No fim de cada dia, Ok-ran enfia uma agulha só, entre o polegar e o indicador, "para não dizerem que trabalhou de graça". O peito pesa menos. (Corrupção −3.)';
        },
      },
    ],
  },
  {
    id: 'agulhas-a-agua-baixou',
    regiao: 'agulhas',
    titulo: 'O telhado debaixo do lago',
    texto: () =>
      'No fim da seca, a água baixa um palmo por dia e o telhado do salão principal aparece no meio do lago, verde de limo. As agulheiras remam até lá com baldes e cordas. Pae Mun-gyu, o agulheiro que guarda a corda de mergulho, avisa: "Desce quem tem fôlego. Papel e carvão ficam no barco."',
    opcoes: [
      {
        texto: 'Mergulhar pela claraboia e estudar uma parede',
        efeito(s) {
          passar(s, 2);
          if (teste(s, ['corpo', 'fluxo'], 11)) {
            const m = tratarCanal(s, [0]);
            if (!m) atributo(s, 'fluxo', 1);
            return `À luz verde da claraboia, a parede mostra um corpo de perfil com um canal pintado em vermelho, ponto por ponto. Você desce todo dia, por duas semanas, até o seu Qi aprender o caminho${m ? ` e o ${m} se abrir` : ' de cor'}.`;
          }
          ferir(s, 10);
          return 'A corda enrosca numa viga e você engole água verde antes que Mun-gyu puxe. Passa as duas semanas tossindo e só guarda da parede uma mão pintada, com as pontas dos dedos em vermelho.';
        },
      },
      {
        texto: 'Descer com carvão e papel encerado escondidos',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'mente', 1.2);
          reputacao(s, 'agulhas', -6);
          afeicao(s, 'ye-rin', -3);
          marcar(s, 'copiou-as-paredes');
          s.agenda.push({ ano: ano(s) + 3, id: 'agulhas-a-copia' });
          return 'Você esfrega o carvão sobre o papel encerado, contra a parede, e um meridiano inteiro sai na folha. Ao subir, Mun-gyu vê a ponta preta dos seus dedos e não diz nada. Recolhe a corda, e à noite todas as agulheiras já sabem.';
        },
      },
      {
        texto: 'Raspar o limo das telhas com as agulheiras',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'corpo', 0.8);
          reputacao(s, 'agulhas', 3);
          return 'Uma semana de joelhos no telhado, com água na canela, raspando o limo com conchas. Debaixo dele as telhas são azuis e cada uma tem uma agulha gravada. Yoo Ok-ran jura que a Rainha mandou fazer setecentas; vocês contam até onde a água deixa.';
        },
      },
    ],
  },
  {
    id: 'agulhas-a-expulsa',
    regiao: 'agulhas',
    titulo: 'A agulheira da margem',
    texto: () =>
      'Na margem sul, Do Chae-yeon espera um barco com uma trouxa no ombro. As agulheiras quebraram as agulhas dela uma por uma, na frente de todos, porque ela vendia a estranhos os pontos que fecham meridianos. Ela abre a trouxa para você: um caderno costurado à mão. "Trinta de prata. Ou me tire daqui sem que me sigam."',
    opcoes: [
      {
        texto: 'Escoltá-la até o Baixio',
        efeito(s) {
          passar(s, 2);
          reputacao(s, 'agulhas', -3);
          atributo(s, 'fluxo', 0.8);
          marcar(s, 'escoltou-chae-yeon');
          return 'Duas semanas de estrada alagada. Na última noite, ela mostra de graça onde apertar para o Qi parar de correr num braço inteiro, "para você saber o que eu vendia". No dique do Baixio, ela some entre as palafitas sem se despedir.';
        },
      },
      {
        texto: 'Comprar o caderno de pontos',
        disponivel: (s) => s.prata >= 30,
        exige: '30 de prata.',
        efeito(s) {
          s.prata -= 30;
          atributo(s, 'mente', 1.5);
          reputacao(s, 'agulhas', -4);
          marcar(s, 'caderno-de-chae-yeon');
          return 'O caderno tem quarenta páginas de pontos, cada um com a profundidade da agulha medida em grãos de arroz. Metade serve para curar. A outra metade, para deixar alguém sem Qi no meio de uma luta. Ok-ran vê o caderno na sua mão e manda você sair da palafita.';
        },
      },
      {
        texto: 'Tomar o caderno e devolvê-lo às agulheiras',
        efeito(s) {
          reputacao(s, 'agulhas', 4);
          afeicao(s, 'ye-rin', 2);
          iniciarCombate(s, 'agulheira-renegada', Math.max(2, s.reino), 'Do Chae-yeon amarra as mangas e prende três agulhas entre os dedos. "Elas quebraram as minhas. Estas eu comprei dos Mok."');
          return 'Você estende a mão para o caderno. Chae-yeon recua um passo, a trouxa cai na lama, e as agulheiras na margem param de remar para olhar.';
        },
      },
    ],
  },
  {
    id: 'agulhas-o-barco-dos-ki',
    regiao: 'agulhas',
    titulo: 'O barco dos Ki',
    texto: () =>
      'Um barco de arroz encosta no cais das agulheiras com um menino deitado no fundo, enrolado em mantas. Ki Ha-neul, doze anos, tem as unhas roxas e o hálito quente da febre de Qi. O pai, Ki Bong-su, oferece o barco em troca. Yoo Ok-ran toma o pulso dele e franze a testa: "Sozinha eu não dou conta de drenar. Preciso de alguém que aguente o que sair."',
    opcoes: [
      {
        texto: 'Segurar as mãos do menino enquanto ela drena',
        efeito(s) {
          passar(s, 1);
          const c = corromper(s, 5);
          reputacao(s, 'agulhas', 5);
          s.agenda.push({ ano: ano(s) + 5, id: 'agulhas-ha-neul' });
          return `Ok-ran espeta o menino da nuca aos calcanhares, e o Qi selvagem sai por onde acha passagem: pelas mãos dele, para as suas. Você segura até o amanhecer. Ha-neul dorme sem febre, e seus dedos ficam roxos por uma semana. (Corrupção +${c}.)`;
        },
      },
      {
        texto: 'Pagar a viagem dele até a Lamparina Fria',
        disponivel: (s) => s.prata >= 20,
        exige: '20 de prata.',
        efeito(s) {
          s.prata -= 20;
          reputacao(s, 'lamparina', 3);
          reputacao(s, 'agulhas', 1);
          marcar(s, 'mandou-os-ki-a-lamparina');
          s.agenda.push({ ano: ano(s) + 3, id: 'agulhas-carta-dos-ki' });
          return 'Você paga um carroceiro para levar os Ki ao mosteiro, três semanas de estrada. Bong-su beija a sua mão e você não sabe onde pôr a outra. Ok-ran enfia duas agulhas no menino para a viagem e manda tirar só no portão.';
        },
      },
      {
        texto: 'Achar com os dedos onde o Qi dele emperra',
        efeito(s) {
          if (teste(s, ['fluxo', 'mente'], 12)) {
            passar(s, 1);
            const c = corromper(s, 1);
            atributo(s, 'fluxo', 0.8);
            reputacao(s, 'agulhas', 3);
            s.agenda.push({ ano: ano(s) + 5, id: 'agulhas-ha-neul' });
            return `Você corre dois dedos pelo braço do menino e para onde o Qi engrossa. Ok-ran acerta a agulha ali na primeira. A febre cede antes do meio-dia, e ela olha para as suas mãos como quem mede uma ferramenta. (Fluxo +0,8; corrupção +${c}.)`;
          }
          ferir(s, 4);
          passar(s, 1);
          reputacao(s, 'agulhas', -2);
          return 'Você aponta o lugar errado. A agulha entra, o menino grita, e Bong-su empurra você do cais para a lama. Ok-ran recomeça do zero, de boca apertada. Ha-neul atravessa a noite, mas o pai não olha mais para você.';
        },
      },
    ],
  },
  {
    id: 'agulhas-as-bombas-da-lamina',
    regiao: 'agulhas',
    titulo: 'As bombas da Lâmina Serena',
    texto: () =>
      'Uma barcaça com a bandeira cinza da Lâmina Serena ancora entre as agulhas de pedra, com seis discípulos e duas bombas de bambu. O mais velho, Jeon Sang-uk, grita para a margem: "A Muralha precisa saber onde os canais se cruzam. Vamos baixar o lago e copiar as paredes. Ninguém se fere se ninguém atrapalhar."',
    opcoes: [
      {
        texto: 'Ficar na margem ao lado das agulheiras',
        efeito(s) {
          reputacao(s, 'agulhas', 5);
          reputacao(s, 'ohak', -4);
          afeicao(s, 'ye-rin', 2);
          marcar(s, 'defendeu-o-lago');
          iniciarCombate(s, 'discipulo-arrogante', Math.max(1, s.reino), 'Jeon Sang-uk salta da barcaça para o raso e desembainha. "Quem é de fora não fala pelo lago."');
          return 'As agulheiras não se mexem. Você dá um passo à frente delas, e é a você que a barcaça responde.';
        },
      },
      {
        texto: 'Entregar o caderno de Chae-yeon no lugar das paredes',
        disponivel: (s) => tem(s, 'caderno-de-chae-yeon'),
        exige: 'O caderno de Do Chae-yeon.',
        efeito(s) {
          s.prata += 25;
          reputacao(s, 'ohak', 4);
          reputacao(s, 'agulhas', 2);
          return 'Sang-uk folheia o caderno em pé na proa. "Pontos que fecham. A Muralha pode usar isto." Ele paga vinte e cinco de prata e a barcaça vai embora no mesmo dia. As agulheiras não sabem se agradecem ou se cospem, e fazem as duas coisas.';
        },
      },
      {
        texto: 'Guiar a barcaça até o ponto mais raso',
        efeito(s) {
          s.prata += 30;
          reputacao(s, 'ohak', 3);
          reputacao(s, 'agulhas', -8);
          afeicao(s, 'ye-rin', -4);
          marcar(s, 'guiou-a-lamina');
          return 'Você mostra onde o telhado chega mais perto da superfície. As bombas chiam por uma semana e os discípulos copiam três paredes antes de a chuva voltar. Bok Ye-rin passa a semana sentada na agulha mais alta, de costas para a barcaça.';
        },
      },
    ],
  },

  // ——— Arco de Bok Ye-rin ———
  {
    id: 'agulhas-ye-rin-na-agulha',
    regiao: 'agulhas',
    titulo: 'A velha na agulha de pedra',
    texto: () =>
      'Na mais baixa das sete agulhas de pedra, com os pés na água, uma velha remenda uma rede com uma agulha de osso. É Bok Ye-rin, a mais velha do lago, de um ramo tão distante da família da Rainha que, diz ela, só sobrou o sobrenome. Ela não levanta os olhos. "Seu pulso está errado do lado esquerdo. Quer saber por quê?"',
    opcoes: [
      {
        texto: 'Estender o pulso e deixar que ela leia',
        efeito(s) {
          const fenda = s.corrupcao >= 15;
          marcar(s, 'conheceu-ye-rin');
          afeicao(s, 'ye-rin', 2);
          ferir(s, 3);
          limpar(s, 3);
          return `Ye-rin aperta três dedos no seu pulso e crava a agulha de osso na dobra do cotovelo, sem aviso. ${fenda ? '"Tem Fenda aqui dentro. Não beba mais nada que brilhe."' : '"Fenda, não. Só pressa: você respira pela metade."'} A dor some num instante e o braço fica leve.`;
        },
      },
      {
        texto: 'Perguntar sobre a Rainha das Sete Agulhas',
        efeito(s) {
          marcar(s, 'conheceu-ye-rin');
          atributo(s, 'mente', 0.6);
          afeicao(s, 'ye-rin', -1);
          return '"Todo mundo pergunta da Rainha", ela diz, puxando a linha. "Ninguém pergunta das discípulas, e foram elas que afundaram a casa com as próprias mãos." Ela volta à rede e não diz mais nada naquele dia.';
        },
      },
      {
        texto: 'Segurar a outra ponta da rede',
        efeito(s) {
          marcar(s, 'conheceu-ye-rin');
          passar(s, 1);
          afeicao(s, 'ye-rin', 3);
          atributo(s, 'presenca', 0.5);
          return 'Você mantém a rede esticada enquanto ela costura. Ela não pergunta seu nome. No fim da semana, quer saber se você nada de olhos abertos. Você diz que sim. "Isso vai servir", ela responde, e vai embora remando.';
        },
      },
    ],
  },
  {
    id: 'agulhas-ye-rin-as-sete-lamparinas',
    regiao: 'agulhas',
    titulo: 'Sete lamparinas na água',
    condicao: (s) => tem(s, 'conheceu-ye-rin') && yeRin(s) >= 1,
    texto: () =>
      'Uma vez por ano, as agulheiras acendem uma lamparina na ponta de cada agulha de pedra. Ye-rin explica enquanto enche os pavios: "Eram oito discípulos na casa quando a Rainha não voltou do rio. As sete discípulas ficaram lá dentro, segurando as comportas abertas até a água cobrir o teto. Uma agulha para cada uma." Ela não fala do oitavo.',
    opcoes: [
      {
        texto: 'Remar com ela e acender as sete',
        efeito(s) {
          passar(s, 1);
          afeicao(s, 'ye-rin', 3);
          reputacao(s, 'agulhas', 3);
          s.agenda.push({ ano: ano(s) + 4, id: 'agulhas-ye-rin-o-estojo' });
          return 'Ela sobe em cada pedra com uma firmeza que não combina com os cabelos brancos. Quando a sétima acende, o lago fica dourado e as agulheiras cantam baixo uma lista de sete nomes. Na volta, Ye-rin diz que quer você por perto quando as mãos dela não aguentarem mais.';
        },
      },
      {
        texto: 'Perguntar pelo oitavo',
        efeito(s) {
          atributo(s, 'mente', 0.8);
          afeicao(s, 'ye-rin', 1);
          marcar(s, 'perguntou-do-oitavo');
          s.agenda.push({ ano: ano(s) + 4, id: 'agulhas-ye-rin-o-estojo' });
          return '"Foi atrás da mestra, para o rio, na noite em que ela não voltou. Dizem que voltou e bateu na porta, e que elas não abriram." Ye-rin acende o pavio. "Ninguém escreveu que ele morreu. Quando a água baixar muito, eu mostro a parede dos nomes."';
        },
      },
      {
        texto: 'Treinar na margem: luto alheio não é seu',
        efeito(s) {
          atributo(s, 'fluxo', 0.6);
          afeicao(s, 'ye-rin', -2);
          return 'Você treina na margem enquanto elas remam. À noite, as sete luzes tremem sobre a água e ninguém olha para o seu lado. Ye-rin passa por você no cais sem diminuir o passo.';
        },
      },
    ],
  },
  {
    id: 'agulhas-ye-rin-a-parede-dos-nomes',
    regiao: 'agulhas',
    titulo: 'A parede dos nomes',
    condicao: (s) => tem(s, 'perguntou-do-oitavo') && s.reino >= 2,
    texto: () =>
      'A água baixa mais do que Ye-rin já viu. Ela leva você pela claraboia até o fundo do salão, onde oito nomes foram pintados em fila. Sete estão cobertos de sal branco. O oitavo foi raspado a ponta de agulha, traço por traço. "Quando eu era menina, um monge sem sombra vinha todo inverno à margem olhar a água. Nunca entrou."',
    opcoes: [
      {
        texto: 'Ler os traços pelo sulco da agulha',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['mente', 'fluxo'], 14)) {
            marcar(s, 'leu-o-nome');
            marcar(s, 'segredo-abade');
            atributo(s, 'mente', 1);
            return 'Com a ponta dos dedos, você lê o que a agulha não apagou. Ao lado do nome, em letra menor, alguém escreveu: "Voltou na sétima noite, sem sombra. Bebeu do rio que caiu. Não abrimos." Você sobe sabendo quem guarda a Lamparina Fria há trezentos anos.';
          }
          ferir(s, 10);
          return 'Os sulcos são finos demais e o fôlego acaba antes. Você sobe com o peito em fogo, e quando desce de novo a água já turvou. Ye-rin enrola a corda sem comentar, e a chuva da semana seguinte devolve o salão ao fundo do lago.';
        },
      },
      {
        texto: 'Deixar o nome raspado em paz',
        efeito(s) {
          passar(s, 1);
          afeicao(s, 'ye-rin', 3);
          atributo(s, 'presenca', 0.8);
          marcar(s, 'deixou-o-nome');
          return 'Você passa a mão pela fila de sal sem tocar no nome raspado e sobe. Ye-rin sobe logo depois e se senta na borda do barco sem se secar. "Ele mesmo se raspou", diz por fim. "Quem faz isso quer ser esquecido, e a gente devia deixar."';
        },
      },
      {
        texto: 'Contar a ela o que o Abade disse no terraço',
        disponivel: (s) => tem(s, 'segredo-abade'),
        exige: 'Saber o segredo do Abade.',
        efeito(s) {
          afeicao(s, 'ye-rin', 4);
          atributo(s, 'mente', 0.6);
          marcar(s, 'contou-a-ye-rin');
          return 'Você repete as palavras do Abade sobre a Fenda e a luz que passa por ele. Ye-rin escuta com a mão espalmada na parede. "Trezentos anos olhando uma porta que não abriram para ele", diz. "Talvez eu suba aquela montanha antes de morrer."';
        },
      },
    ],
  },

  // ——— Consequências agendadas ———
  {
    id: 'agulhas-ye-rin-o-estojo',
    regiao: 'agulhas',
    soAgenda: true,
    titulo: 'O estojo de Ye-rin',
    texto: (s) => {
      if (traiuOLago(s))
        return 'Yoo Ok-ran espera você no cais. "As mãos de Ye-rin já não seguram agulha. Ela está dando os estojos a quem ficou." Ok-ran cruza os braços. "Ela sabe o que você fez com as paredes do lago. Mandou dizer que não vai receber você."';
      const fala = tem(s, 'contou-a-ye-rin')
        ? ' "Subi a montanha. Ele me reconheceu pelo sobrenome e chorou sem lágrima."'
        : tem(s, 'leu-o-nome')
          ? ' "Você leu a parede. Agora sabe por que eu nunca subi a montanha."'
          : tem(s, 'deixou-o-nome')
            ? ' "Você deixou o nome dele em paz. Poucos deixam."'
            : '';
      return `Ye-rin manda buscar você na palafita mais alta. As mãos dela tremem tanto que a agulha de osso bate na tigela. Sobre a esteira, um estojo de couro com nove agulhas de prata, da casa da Rainha.${fala}`;
    },
    opcoes: [
      {
        texto: 'Receber o estojo da casa Bok',
        disponivel: (s) => !traiuOLago(s) && yeRin(s) >= 6,
        exige: 'Ye-rin precisa confiar muito em você.',
        efeito(s) {
          passar(s, 4);
          limpar(s, 10);
          let p = tratarCanal(s, [2]);
          while (p && s.meridianos.includes(2)) p = tratarCanal(s, [2]);
          const m = tratarCanal(s, [0]);
          atributo(s, 'fluxo', 1);
          marcar(s, 'estojo-de-ye-rin');
          lembrar(s, 'ye-rin', 'recebeu o estojo da casa Bok');
          return `Durante um mês ela ensina com a voz o que as mãos já não fazem, e você crava as agulhas no próprio corpo sob o olhar dela.${p ? ' Os canais podres saem limpos.' : ''}${m ? ` No último dia, o ${m} se abre.` : ''} Ela fecha o estojo nas suas mãos. (Corrupção −10.)`;
        },
      },
      {
        texto: 'Sentar ao lado dela e ouvir a última aula',
        disponivel: (s) => !traiuOLago(s),
        exige: 'Ye-rin não quer ver você.',
        efeito(s) {
          passar(s, 2);
          atributo(s, 'mente', 1);
          afeicao(s, 'ye-rin', 2);
          const extra = tem(s, 'defendeu-o-lago')
            ? ' No fim, ela lembra da barcaça cinza: "Você ficou na frente das minhas meninas. Isso a Rainha teria pintado."'
            : tem(s, 'escoltou-chae-yeon')
              ? ' No fim, pergunta por Chae-yeon, que você levou embora. "Ela tinha a mão melhor do lago. Pena."'
              : '';
          return `Duas semanas de pontos ditos de olhos fechados, um por um, com a profundidade e o nome antigo de cada.${extra}`;
        },
      },
      {
        texto: 'Esperar no cais até ela aceitar ver você',
        disponivel: (s) => traiuOLago(s),
        exige: 'Só para quem ela recusou.',
        efeito(s) {
          passar(s, 2);
          afeicao(s, 'ye-rin', 1);
          reputacao(s, 'agulhas', 2);
          atributo(s, 'fluxo', 0.5);
          return 'Você espera duas semanas no cais. Ela não aparece. No último dia, Ok-ran traz uma agulha de prata embrulhada num pano: "Ela disse que um estojo inteiro, não. Mas uma agulha todo mundo merece, até você."';
        },
      },
    ],
  },
  {
    id: 'agulhas-a-copia',
    regiao: 'qualquer',
    soAgenda: true,
    titulo: 'O papel encerado',
    condicao: (s) => tem(s, 'copiou-as-paredes'),
    texto: () =>
      'Três anos depois do mergulho, um homem de luvas verdes senta à sua mesa sem pedir licença. Tira do bolso uma folha igual à sua, copiada de outra cópia, de traços tortos. "Esta circula em Yeonseong e já matou dois que seguiram o desenho", diz. "O Clã Mok quer o original. Sessenta de prata, e o lago nunca sabe por quem."',
    opcoes: [
      {
        texto: 'Vender o original ao Clã Mok',
        efeito(s) {
          s.prata += 60;
          reputacao(s, 'agulhas', -5);
          marcar(s, 'vendeu-a-copia');
          return 'Ele conta as moedas em pilhas de dez e guarda a sua folha num tubo de couro. Algumas semanas depois, as cópias tortas somem do mercado de Yeonseong e aparecem cópias retas, pelo triplo do preço.';
        },
      },
      {
        texto: 'Queimar a folha e mandar as cinzas ao lago',
        efeito(s) {
          afeicao(s, 'ye-rin', 3);
          reputacao(s, 'agulhas', 3);
          marcar(s, 'queimou-a-copia');
          return 'Você queima a folha na vela, na frente dele, e manda as cinzas num envelope, por um barqueiro, para Bok Ye-rin. O homem de luvas verdes sai sem pagar o chá.';
        },
      },
      {
        texto: 'Pôr o homem para fora',
        efeito(s) {
          iniciarCombate(s, 'capanga-mok', Math.max(1, s.reino), 'O homem de luvas verdes se levanta devagar e assobia. Da porta, entra outro, já com as agulhas entre os dedos.');
          return 'Você empurra a cadeira dele com o pé. Ele suspira, sem surpresa nenhuma.';
        },
      },
    ],
  },
  {
    id: 'agulhas-ha-neul',
    regiao: 'agulhas',
    soAgenda: true,
    titulo: 'O menino do barco de arroz',
    texto: (s) =>
      `Anos depois da febre, um rapaz magro de unhas limpas rema até você. É Ki Ha-neul, hoje ajudante das agulheiras: lava as agulhas, ferve as ataduras e já sabe onde fica cada ponto. ${
        tem(s, 'estojo-de-ye-rin')
          ? '"Ye-rin diz que o estojo da casa Bok ficou com você. Me mostra como se segura?"'
          : '"Nunca tratei ninguém sozinho. Me deixa treinar em você?"'
      }`,
    opcoes: [
      {
        texto: 'Deixar que ele trate você',
        efeito(s) {
          passar(s, 1);
          limpar(s, 4);
          const firme = teste(s, ['corpo'], 9);
          ferir(s, firme ? 3 : 8);
          const m = tratarCanal(s, [2, 0]);
          if (!m) atributo(s, 'fluxo', 0.5);
          return `As mãos dele tremem na primeira agulha${firme ? ' e param de tremer na segunda' : ', e na terceira ainda tremem'}. ${m ? `No fim da semana, o ${m} corre aberto e limpo.` : 'No fim da semana, o seu Qi corre mais solto.'} Ha-neul sorri o sorriso inteiro, igual ao pai.`;
        },
      },
      {
        texto: 'Ensinar o que você aprendeu do estojo',
        disponivel: (s) => tem(s, 'estojo-de-ye-rin'),
        exige: 'O estojo de Ye-rin.',
        efeito(s) {
          passar(s, 2);
          atributo(s, 'mente', 1);
          reputacao(s, 'agulhas', 4);
          return 'Duas semanas na palafita, você com uma agulha de prata e ele com uma de bambu, repetindo cada ponto em voz alta. Na terceira agulha, ele corrige a profundidade da sua, e tem razão.';
        },
      },
      {
        texto: 'Dar prata para o primeiro estojo dele',
        disponivel: (s) => s.prata >= 25,
        exige: '25 de prata.',
        efeito(s) {
          s.prata -= 25;
          reputacao(s, 'agulhas', 4);
          return 'Ha-neul amarra as moedas num pano e rema direto até o ferreiro da margem. Volta com um estojo de lata e doze agulhas de ferro, e espeta a primeira no próprio dedo só para ver se estão afiadas.';
        },
      },
    ],
  },

  // ——— Ecos de marcas antigas ———
  {
    id: 'agulhas-eco-o-fio-do-golpe',
    regiao: 'agulhas',
    titulo: 'O fio que ficou no braço',
    condicao: (s) => faz(s, 'tocou-a-silhueta', 2),
    texto: () =>
      'Pae Mun-gyu, que lava agulhas no cais, segura seu braço e corre o polegar do pulso ao ombro. Para no cotovelo. "Tem um fio aqui que não é seu. Seco, fino, frio. A Rainha pintou um Qi assim na parede leste, para as discípulas reconhecerem o golpe de Ryu Cheon-gak. Onde foi que você encostou?"',
    opcoes: [
      {
        texto: 'Pedir que ele tire o fio com agulhas',
        disponivel: (s) => s.prata >= 15,
        exige: '15 de prata.',
        efeito(s) {
          s.prata -= 15;
          passar(s, 1);
          limpar(s, 6);
          atributo(s, 'fluxo', -0.4);
          const p = tratarCanal(s, [2]);
          return `Mun-gyu espeta o cotovelo e enrola o fio na agulha, volta por volta. O braço esfria, depois esquenta, e o gosto de metal que você carregava na boca vai embora junto.${p ? ` O ${p} volta a correr limpo.` : ''} (Corrupção −6.)`;
        },
      },
      {
        texto: 'Aprender a guardar o fio em vez de tirar',
        efeito(s) {
          passar(s, 2);
          if (teste(s, ['fluxo', 'mente'], 12)) {
            atributo(s, 'corpo', 1);
            atributo(s, 'fluxo', 0.6);
            return 'Duas semanas de agulhas finas em volta do cotovelo, sem tocar no fio. No fim, ele deixa de doer e passa a puxar: quando você golpeia, o ombro cai um dedo além, como o da silhueta na pedra.';
          }
          ferir(s, 8);
          const c = corromper(s, 2);
          return `O fio não aceita cerca. Na segunda semana ele corta por dentro, e Mun-gyu precisa parar antes que o braço inteiro fique roxo. (Corrupção +${c}.)`;
        },
      },
      {
        texto: 'Dizer onde fica a pedra e seguir viagem',
        efeito(s) {
          atributo(s, 'mente', 0.6);
          reputacao(s, 'agulhas', 2);
          return 'Mun-gyu anota "Margens, pedra lisa, lado do sol" num pedaço de casca e paga com uma tigela de chá amargo. Naquela noite, as agulheiras discutem até tarde se vale a viagem para ver a pedra.';
        },
      },
    ],
  },
  {
    id: 'agulhas-eco-o-ralo-do-lago',
    regiao: 'agulhas',
    titulo: 'O mesmo cheiro de ferro',
    condicao: (s) => faz(s, 'viu-o-ralo', 2),
    texto: () =>
      'Com a água baixa, aparece no pátio afundado um ralo estreito na rocha, como o que você viu sob a base da lamparina do mosteiro. A água desce por ele num redemoinho fino, e sobe o mesmo cheiro de ferro molhado. Yoo Ok-ran dá de ombros: "Sempre desceu. Ninguém sabe para onde."',
    opcoes: [
      {
        texto: 'Contar às agulheiras do ralo do mosteiro',
        efeito(s) {
          atributo(s, 'mente', 0.5);
          reputacao(s, 'agulhas', 3);
          afeicao(s, 'ye-rin', 2);
          return 'Ok-ran chama Bok Ye-rin, que escuta sem piscar. "Quem ergueu aquele mosteiro sabia para onde a nossa água ia", diz a velha. Depois manda tapar o ralo do pátio com um pano de cânhamo, nunca com pedra.';
        },
      },
      {
        texto: 'Descer pelo ralo enquanto a água deixa',
        efeito(s) {
          passar(s, 1);
          if (teste(s, ['corpo', 'fluxo'], 12)) {
            atributo(s, 'fluxo', 1.2);
            const c = corromper(s, 3);
            return `Depois de dez braças, o ralo vira um túnel de pedra lisa inclinado para o norte. Você segue até o ar ficar morno e roxo, e volta antes de perder o caminho. Lá embaixo, o Qi corre como água num cano. (Corrupção +${c}.)`;
          }
          ferir(s, 10);
          return 'A pedra aperta os seus ombros e a água volta a subir de repente. Ok-ran puxa você pelos tornozelos, e você passa a semana com os cotovelos em carne viva.';
        },
      },
      {
        texto: 'Passar a noite de vigília sobre o ralo',
        efeito(s) {
          passar(s, 1);
          atributo(s, 'mente', 0.8);
          return 'A noite inteira a água desce em pulsos, no ritmo de uma respiração lenta. É o mesmo ritmo da chama que se inclinava para o norte na vigília do mosteiro. Você conta até o amanhecer para ter certeza, e tem.';
        },
      },
    ],
  },
  {
    id: 'agulhas-eco-a-peregrina',
    regiao: 'agulhas',
    titulo: 'A peregrina no cais',
    condicao: (s) => faz(s, 'abrigou-a-peregrina', 2),
    texto: () =>
      'No cais, uma mulher lava ataduras de joelhos. Os olhos ainda guardam um roxo apagado, mas o manto escuro sumiu: é a peregrina que dormiu na sua esteira no mosteiro. "As agulhas que deixei eram daqui", diz, sem parar de esfregar. "Fui agulheira antes do Culto. Ye-rin me aceitou de volta. Deixe que eu pague a esteira."',
    opcoes: [
      {
        texto: 'Deixar que ela trate seus meridianos',
        efeito(s) {
          passar(s, 1);
          ferir(s, 3);
          limpar(s, 6);
          const m = tratarCanal(s, [2, 0]);
          return `Ela já bebeu da tigela e sabe por onde o Qi selvagem anda num corpo, e espeta seguindo esse caminho. Dói pouco e demora muito.${m ? ` Quando ela termina, o ${m} corre limpo.` : ''} (Corrupção −6.)`;
        },
      },
      {
        texto: 'Perguntar o que o Culto quer do lago',
        efeito(s) {
          atributo(s, 'mente', 1);
          reputacao(s, 'agulhas', 1);
          return '"A ala norte. Ali a Rainha pintou por onde o Qi selvagem entra num corpo e por onde dá para tirá-lo. Dok Gu-ryong só quer a metade da entrada." Ela fala alto de propósito, para Ok-ran ouvir. "Se o Culto mandar alguém, vai mergulhar ali."';
        },
      },
      {
        texto: 'Dizer que ela não deve nada',
        efeito(s) {
          atributo(s, 'presenca', 0.8);
          afeicao(s, 'ye-rin', 2);
          return 'Ela para de esfregar e olha para você um bom tempo. Naquela noite, Bok Ye-rin aparece no seu canto com uma tigela de sopa de peixe e senta para comer junto, sem explicar por quê.';
        },
      },
    ],
  },
  {
    id: 'agulhas-eco-o-monge-do-oleo',
    regiao: 'agulhas',
    titulo: 'Irmão Seo-dam no lago',
    condicao: (s) => faz(s, 'contou-ao-abade', 2),
    texto: () =>
      'Irmão Seo-dam, o monge do óleo, está sentado no cais com um pote de barro no colo e fica vermelho ao ver você. "O Abade anda mais claro desde o inverno. Dá para ver a parede através da mão dele. Vim comprar o unguento de Ye-rin, mas ela só vende a quem diz o nome do doente, e ninguém sabe o nome dele."',
    opcoes: [
      {
        texto: 'Pagar o unguento e dizer que é para o Abade',
        disponivel: (s) => s.prata >= 20,
        exige: '20 de prata.',
        efeito(s) {
          s.prata -= 20;
          afeicao(s, 'abade', 3);
          reputacao(s, 'lamparina', 3);
          return 'Ye-rin pega a prata, ouve a palavra "Abade" e fecha os olhos por um instante. Entrega o pote embrulhado num pano com o nome Bok bordado. "Diga a ele que é da casa Bok", fala para Seo-dam, que guarda o recado sem entender.';
        },
      },
      {
        texto: 'Perguntar a Ye-rin por que o nome importa',
        efeito(s) {
          atributo(s, 'mente', 0.8);
          afeicao(s, 'ye-rin', -1);
          return '"Porque unguento sem nome é veneno com sorte", ela responde, e não olha mais para você. Seo-dam volta de mãos vazias, mas no caminho da margem repete baixinho: "Ela sabe quem ele é."';
        },
      },
      {
        texto: 'Pedir perdão a Seo-dam pelo que custou a ele',
        efeito(s) {
          atributo(s, 'presenca', 0.8);
          reputacao(s, 'lamparina', 2);
          return '"Você fez o certo, e eu odiei você por um inverno inteiro", ele diz. Vocês dividem uma tigela de arroz no cais, e ele conta que agora a gota de Fenda é medida na frente de todos os monges, não mais no porão.';
        },
      },
    ],
  },
  {
    id: 'agulhas-carta-dos-ki',
    regiao: 'qualquer',
    soAgenda: true,
    titulo: 'Uma carta da Lamparina Fria',
    texto: () =>
      'Um monge de passagem entrega um papel dobrado em quatro, com letra de quem aprendeu a escrever tarde: "Aqui é Ki Bong-su, do barco de arroz. Os monges drenaram o menino no inverno. Ha-neul ficou para ser noviço e já acende as lamparinas do pátio. Não tenho como pagar a viagem, mas a casa dos Ki, no cais das agulheiras, é sua quando quiser."',
    opcoes: [
      {
        texto: 'Guardar a carta e responder com uma linha',
        efeito(s) {
          atributo(s, 'presenca', 0.3);
          reputacao(s, 'agulhas', 2);
          reputacao(s, 'lamparina', 2);
          return 'Você escreve só: "Que ele acenda bem." O monge leva a resposta de volta ao planalto. Na próxima vez que você passa pelo cais das agulheiras, a mulher de Bong-su deixa um prato de arroz na sua frente sem dizer nada. (Presença +0,3.)';
        },
      },
      {
        texto: 'Mandar junto 10 de prata para o noviço',
        disponivel: (s) => s.prata >= 10,
        exige: '10 de prata.',
        efeito(s) {
          s.prata -= 10;
          reputacao(s, 'lamparina', 4);
          marcar(s, 'pagou-o-noviciado-de-ha-neul');
          return 'O monge conta as moedas, embrulha num pano e promete entregar ao abade, não ao noviço. Ele leva também a sua resposta, uma linha só, para Ha-neul ler quando aprender as letras.';
        },
      },
    ],
  },
];
