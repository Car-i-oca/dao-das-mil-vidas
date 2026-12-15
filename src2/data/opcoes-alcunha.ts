import type { OpcaoExtra } from './opcoes-extras';
import { afeicao, atributo, corromper, ferir, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import { nomeDaAlcunha, temAlcunha } from '../core/conduta';

/**
 * Opções extras abertas por alcunhas: o mundo reage ao nome que corre sobre você.
 * Gente que ouviu falar confia, teme, pede, cobra ou desafia. O nível 1 aparece também
 * para quem já tem o nome maior do mesmo sentido; o nível 2 só para o nome maior.
 * Marcas novas deste arquivo pesam na conduta (ver conduta-marcas.ts) ou são de controle.
 */
export const EXTRAS_ALCUNHA: OpcaoExtra[] = [
  // ── Palavra Firme / Palavra de Ferro (palavra +) ──────────────────────────
  {
    evento: 'caixa-do-pyo',
    selo: 'Palavra Firme',
    quando: (s) => temAlcunha(s, 'palavra', 1),
    opcao: {
      texto: 'Pedir a caixa que Pyo não confia a mais ninguém',
      efeito(s) {
        passar(s, 2);
        marcar(s, 'levou-a-caixa-sem-lacre');
        if (teste(s, ['corpo', 'mente'], 11)) {
          s.prata += 35;
          afeicao(s, 'pyo', 4);
          return 'Pyo ri pelo nariz. "Dizem que você paga o que deve. Vamos ver se entrega o que leva." Esta caixa não tem lacre e vai até o Bambuzal. Na trilha, um rezador pergunta o que vai dentro, e você diz que não sabe, o que é verdade. Pyo paga trinta e cinco de prata e não conta as moedas na sua frente.';
        }
        const pago = Math.min(20, s.prata);
        s.prata -= pago;
        afeicao(s, 'pyo', 2);
        if (pago === 20) {
          return 'A caixa não tem lacre e vai até o Bambuzal. Na segunda noite, dois homens de verde levam a carga enquanto você dorme. De volta ao Cais, você põe vinte de prata do seu bolso na mão de Pyo, o valor que ele tinha dado à carga. Ele guarda as moedas devagar. "Agora eu sei que o nome é verdade."';
        }
        passar(s, 2);
        return `A caixa não tem lacre e vai até o Bambuzal. Na segunda noite, dois homens de verde levam a carga enquanto você dorme. De volta ao Cais, você entrega a Pyo ${pago > 1 ? `as ${pago} moedas que tem` : pago === 1 ? 'a única moeda que tem' : 'os bolsos vazios'} e carrega fardos por mais duas semanas para cobrir o resto. "Quem volta para contar já pagou metade", ele diz.`;
      },
    },
  },
  {
    evento: 'cheolsan-o-bau-dos-contratos',
    selo: 'Palavra Firme',
    quando: (s) => temAlcunha(s, 'palavra', 1),
    opcao: {
      texto: 'Assinar como fiador de uma família, só com o seu nome',
      efeito(s) {
        passar(s, 1);
        reputacao(s, 'cheolsan', 3);
        afeicao(s, 'harin', -2);
        marcar(s, 'fiador-dos-tak');
        return 'O escrivão volta do jantar e reconhece o seu nome das casas de chá de Yeonseong. "Juros são o preço do risco. Com você embaixo, não tem risco." Ele risca a coluna dos juros da folha dos Tak e não pede penhor nenhum. Tak Gap-dong, o filho, assina ao lado da sua linha com o polegar preto e não solta a sua mão.';
      },
    },
  },
  {
    evento: 'agulhas-as-bombas-da-lamina',
    selo: 'Palavra Firme',
    quando: (s) => temAlcunha(s, 'palavra', 1),
    opcao: {
      texto: 'Copiar os canais, sob palavra aos dois lados',
      efeito(s) {
        passar(s, 3);
        marcar(s, 'copiou-os-canais-sob-palavra');
        if (teste(s, ['mente', 'fluxo'], 11)) {
          s.prata += 15;
          reputacao(s, 'agulhas', 3);
          reputacao(s, 'ohak', 3);
          afeicao(s, 'ye-rin', 2);
          return 'As agulheiras deixam você descer com carvão, coisa que não permitem a ninguém, contanto que jure copiar só os cruzamentos; Jeon Sang-uk aceita o mesmo juramento e desliga as bombas. Três semanas de mergulho, e você não copia um ponto além do prometido. Sang-uk paga quinze de prata e o lago fica cheio.';
        }
        ferir(s, 4);
        reputacao(s, 'agulhas', 2);
        reputacao(s, 'ohak', -2);
        return 'As duas margens aceitam o seu juramento e as bombas param. Mas no terceiro mergulho a água fica turva, você erra o cruzamento de dois canais e bate a testa na claraboia. Em Ohak, descobrem o erro e devolvem a cópia com o canal errado riscado em vermelho. O lago, ao menos, ficou cheio.';
      },
    },
  },
  {
    evento: 'yeonseong-casa-de-cha-dos-mok',
    selo: 'Palavra de Ferro',
    quando: (s) => temAlcunha(s, 'palavra', 1, 2),
    opcao: {
      texto: 'Fechar no aperto de mão, sem papel nem testemunha',
      efeito(s) {
        afeicao(s, 'harin', 3);
        afeicao(s, 'pyo', 3);
        reputacao(s, 'yeonseong', 2);
        passar(s, 1);
        marcar(s, 'selou-harin-e-pyo');
        const caixa = tem(s, 'levou-a-caixa-sem-lacre') ? ' Pyo lembra da caixa sem lacre e estende a mão antes dela.' : '';
        return `Ha-rin muda de assunto: o clã quer um acordo com a Irmandade dos Remadores, e nenhum dos lados aceita o papel do outro. Aceitam o seu aperto de mão. No Cais, você aperta a mão dela e depois a de Pyo, e o frete dos Mok passa a descer o rio sem uma linha escrita.${caixa} Ela não oferece prata: "Palavra que se paga vira contrato."`;
      },
    },
  },

  // ── Língua Dupla / Raposa de Mil Rostos (palavra −) ───────────────────────
  {
    evento: 'seoha-a-rua-que-tem-dono',
    selo: 'Língua Dupla',
    quando: (s) => temAlcunha(s, 'palavra', -1),
    opcao: {
      texto: 'Vender a Yang um mapa das casas ricas que você não tem',
      efeito(s) {
        if (teste(s, ['mente', 'presenca'], 11)) {
          s.prata += 25;
          reputacao(s, 'seoha', -1);
          marcar(s, 'vendeu-mapa-falso-a-yang');
          return 'Yang conhece o seu nome e paga por ele: "Se você sorri, é porque sabe onde está o ouro." Você risca a carvão doze cruzes em porões que nunca viu e leva vinte e cinco de prata. O bando passa um mês cavando entre jarros de molho, e ninguém em Seoha ousa dizer a Yang que ele comprou vento.';
        }
        iniciarCombate(s, 'saqueador-ruinas', Math.max(1, s.reino), 'Yang rasga o mapa ao meio e vem com o pé de cabra erguido. "Doze cruzes, e uma é a casa que eu mesmo limpei."');
        return 'Yang corre o dedo pelo mapa e para numa das cruzes: a casa do sapateiro, que o bando esvaziou na semana passada. Ele dobra o papel devagar e passa o pé de cabra para a mão boa.';
      },
    },
  },
  {
    evento: 'margens-feira-de-ossos',
    selo: 'Língua Dupla',
    quando: (s) => temAlcunha(s, 'palavra', -1),
    opcao: {
      texto: 'Sussurrar ao mercador quais tiras de papel mentem',
      efeito(s) {
        s.prata += 20;
        atributo(s, 'mente', 0.4);
        marcar(s, 'cobrou-silencio-na-feira');
        return 'Você aponta três garras de bezerro pintadas de piche e um fêmur de mula com a tira de "besta da Fenda". O mercador não discute: ninguém acha mentira tão depressa sem ter contado muitas. Paga vinte de prata para você esquecer o que viu e serve um gole de aguardente para selar o esquecimento.';
      },
    },
  },
  {
    evento: 'lamparina-viajantes-na-neve',
    selo: 'Língua Dupla',
    quando: (s) => temAlcunha(s, 'palavra', -1),
    opcao: {
      texto: 'Dizer aos monges que o Abade já mandou abrir',
      efeito(s) {
        s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-o-tropeiro-volta' });
        reputacao(s, 'lamparina', 3);
        afeicao(s, 'abade', -3);
        marcar(s, 'mentiu-pelo-abade');
        return 'Você imita até a pausa que o Abade faz no meio das frases. O monge mais novo tira a tranca antes que o mais velho pense em conferir. O portão abre antes do canto e as três mulas entram vivas, com o menino montado na última. De manhã, o Abade Sem Sombra pergunta, sem levantar a voz, quando foi que ele mandou abrir.';
      },
    },
  },
  {
    evento: 'tigela-da-lua',
    selo: 'Raposa de Mil Rostos',
    quando: (s) => temAlcunha(s, 'palavra', -1, 2),
    opcao: {
      texto: 'Vestir um manto roxo e levar a tigela em nome de Dok',
      efeito(s) {
        passar(s, 1);
        if (teste(s, ['presenca', 'mente'], 12)) {
          s.prata += 45;
          reputacao(s, 'bambuzal', -3);
          marcar(s, 'levou-a-tigela-de-prata');
          return 'Você sai da clareira e volta à noite, de manto roxo e com a voz rouca de quem reza há anos. Diz que o patriarca mandou buscar a tigela, e três rezadores se curvam ao entregá-la. Um ourives de Yeonseong derrete a prata e paga quarenta e cinco. O Culto descobre na lua seguinte e não sabe que rosto procurar.';
        }
        iniciarCombate(s, 'rezador-lua', Math.max(2, s.reino), 'O rezador mais velho segura a tigela contra o peito. "Dok nunca manda buscar. Ele vem."');
        return 'Os rezadores quase se curvam. Então o mais velho repara que o seu manto tem a barra limpa, coisa que ninguém do Bambuzal consegue manter, e entende quem está ali.';
      },
    },
  },

  // ── Mão Aberta / Lanterna dos Pobres (piedade +) ──────────────────────────
  {
    evento: 'eco-o-caldo-no-baixio',
    selo: 'Mão Aberta',
    quando: (s) => temAlcunha(s, 'piedade', 1),
    opcao: {
      texto: 'Pedir a cada palafita uma raiz e uma braça de lenha',
      efeito(s) {
        passar(s, 1);
        reputacao(s, 'baixio', 5);
        atributo(s, 'presenca', 0.6);
        marcar(s, 'o-baixio-cozinhou-junto');
        const ok = tem(s, 'salvou-ok') ? 'os Ok, trazendo as duas crianças que você tirou do telhado e um cesto de raiz' : 'os Ok, com um cesto de raiz';
        return `Você não precisa pedir duas vezes: metade das palafitas já comeu do seu arroz em algum inverno. Chegam primeiro ${ok}. Em uma semana o caldo ferve em seis panelas, uma por família, e os olhos roxos clareiam na metade do tempo. Ninguém cobra nada de ninguém.`;
      },
    },
  },
  {
    evento: 'cais-corda-das-barcacas',
    selo: 'Mão Aberta',
    quando: (s) => temAlcunha(s, 'piedade', 1),
    opcao: {
      texto: 'Chamar pelo nome os carregadores que você já ajudou',
      efeito(s) {
        ferir(s, 3);
        s.prata += 10;
        reputacao(s, 'cais', 6);
        afeicao(s, 'pyo', 2);
        marcar(s, 'a-irmandade-puxou-junto');
        return 'Você grita três nomes, depois mais seis: carregadores que já dormiram na sua esteira num inverno ruim. Vêm correndo sem perguntar. Doze mãos na ponta partida da corda, a sua no meio, e a fibra abre a sua palma em fogo, mas a barcaça encosta. Pyo manda dez de prata e um recado: "Quem tem gente não precisa de leme."';
      },
    },
  },
  {
    evento: 'seoha-a-guardia-do-templo',
    selo: 'Mão Aberta',
    quando: (s) => temAlcunha(s, 'piedade', 1),
    opcao: {
      texto: 'Deixar que os Velados digam a ela quem você é',
      efeito(s) {
        marcar(s, 'conheceu-jin-sol');
        afeicao(s, 'jin-sol', 5);
        reputacao(s, 'seoha', 2);
        passar(s, 1);
        return `Um Velado magro levanta da esteira e fala por trás do pano: "Essa pessoa é a ${nomeDaAlcunha(s) ?? 'Mão Aberta'}. Dividiu a tigela com o meu primo." Jin-sol baixa o bastão devagar. "Então entra. Mas aqui quem dá também dorme no chão." Você passa a semana entre as esteiras.`;
      },
    },
  },
  {
    evento: 'cheolsan-a-galeria-desceu',
    selo: 'Lanterna dos Pobres',
    quando: (s) => temAlcunha(s, 'piedade', 1, 2),
    opcao: {
      texto: 'Pedir aos mineiros que larguem a cota e cavem com você',
      disponivel: (s) => s.prata >= 15,
      exige: '15 de prata.',
      efeito(s) {
        s.prata -= 15;
        reputacao(s, 'cheolsan', 7);
        marcar(s, 'tirou-os-soterrados');
        return 'Na fila da sopa, alguém acende um toco de vela quando você passa, e quarenta mineiros largam os vagonetes ao primeiro pedido. Em meio dia o entulho vira uma fila de mãos, e os três soterrados saem andando. Mun Dae-sik não consegue parar ninguém, então cobra de quem pediu: quinze de prata pela cota parada. Você paga ali, na frente de todos.';
      },
    },
  },

  // ── Mão Pesada / Sombra sem Perdão (piedade −) ────────────────────────────
  {
    evento: 'cheolsan-o-poco-tres-parado',
    selo: 'Mão Pesada',
    quando: (s) => temAlcunha(s, 'piedade', -1),
    opcao: {
      texto: 'Sentar na boca do poço, entre os grevistas, e esperar',
      efeito(s) {
        if (teste(s, ['presenca', 'corpo'], 11)) {
          reputacao(s, 'cheolsan', 4);
          marcar(s, 'os-porretes-baixaram');
          return 'Mun Dae-sik para a dez passos. Um dos homens de porrete cochicha o seu nome e os outros três olham para o chão. "A cota volta para seis", diz o capataz, já de costas. Os mineiros comemoram a greve ganha e passam o odre de mão em mão, mas nenhum deles passa para você.';
        }
        iniciarCombate(s, 'capataz-mina', Math.max(1, s.reino), 'Mun Dae-sik afasta os homens de porrete com o braço e tira o casaco. "Se é verdade o que contam, eu mesmo quero ver."');
        return 'Três dos homens de porrete recuam ao ouvir o seu nome. Mun Dae-sik cospe na terra: se o capataz recuar na frente de sessenta mineiros, ninguém mais desce no poço por ordem dele.';
      },
    },
  },
  {
    evento: 'cais-menino-informante',
    selo: 'Mão Pesada',
    quando: (s) => temAlcunha(s, 'piedade', -1),
    opcao: {
      texto: 'Olhar para o menino até ele falar de graça',
      efeito(s) {
        atributo(s, 'mente', 0.8);
        reputacao(s, 'cais', -2);
        marcar(s, 'assustou-o-menino');
        return 'O menino abre a boca para cobrar, olha os nós dos seus dedos e fecha de novo. Em voz baixa, sem pedir moeda, conta quem desceu da barcaça dos Mok, onde dorme o barqueiro que deve ao clã e por qual armazém sai a carga da noite. Depois some entre os fardos e não volta a sentar perto de você.';
      },
    },
  },
  {
    evento: 'harin-no-mercado',
    selo: 'Mão Pesada',
    quando: (s) => temAlcunha(s, 'piedade', -1),
    opcao: {
      texto: 'Parar na frente dos homens de preto, sem dizer nada',
      efeito(s) {
        afeicao(s, 'harin', 2);
        marcar(s, 'ajudou-harin');
        if (s.origem === 'mercador') marcar(s, 'divida-perdoada');
        return `Os dois homens de preto param tão de repente que um pisa no pé do outro. O mais alto vê quem está no caminho e puxa o outro pela manga para trás das barracas de peixe. Ha-rin agradece de três barracas de distância, com uma inclinação curta, e não chega mais perto. "Ajuda que assusta também é ajuda", diz, alto o bastante. "Mas eu conto os dedos depois."${s.origem === 'mercador' ? ' Uma semana depois, chega um bilhete assinado só com um M: a dívida da sua família foi "esquecida".' : ''}`;
      },
    },
  },
  {
    evento: 'saque-da-fronteira',
    selo: 'Sombra sem Perdão',
    quando: (s) => temAlcunha(s, 'piedade', -1, 2),
    opcao: {
      texto: 'Cavalgar na primeira fila, com o rosto descoberto',
      efeito(s) {
        s.prata += 30;
        reputacao(s, 'estepe', 6);
        reputacao(s, 'yeonseong', -6);
        marcar(s, 'saqueou-fronteira');
        marcar(s, 'a-vila-abriu-o-portao');
        s.agenda.push({ ano: ano(s) + 1, id: 'eco-o-cartaz' });
        return 'A vila reconhece o seu rosto na primeira fila e abre o portão antes da primeira flecha. Os velhos trazem o arroz até a estrada; as mães escondem as crianças dentro das jarras vazias, por causa das histórias. Ninguém morre. O khan divide trinta de prata com você e diz que nunca viu um saque tão limpo.';
      },
    },
  },

  // ── Raiz Limpa / Meridiano de Jade (caminho +) ────────────────────────────
  {
    evento: 'febril-no-portao',
    selo: 'Raiz Limpa',
    quando: (s) => temAlcunha(s, 'caminho', 1),
    opcao: {
      texto: 'Puxar a febre dele para os seus canais limpos',
      efeito(s) {
        const c = corromper(s, 5);
        atributo(s, 'fluxo', 1.2);
        afeicao(s, 'abade', 3);
        marcar(s, 'salvou-febril');
        return `Você encosta as palmas nas dele e puxa. A febre sobe pelos seus braços como água fria por um bambu oco e não acha onde parar. De manhã o caçador está acordado, e o porteiro, ao ver as suas veias sem um fio roxo, chama o Abade antes do canto. O seu umbigo arde por três dias. (Fluxo +1,2, corrupção +${c}.)`;
      },
    },
  },
  {
    evento: 'agulhas-a-esteira-de-tratamento',
    selo: 'Raiz Limpa',
    quando: (s) => temAlcunha(s, 'caminho', 1),
    opcao: {
      texto: 'Servir de modelo às aprendizes, em troca das agulhas',
      efeito(s) {
        passar(s, 2);
        marcar(s, 'modelo-das-agulheiras');
        reputacao(s, 'agulhas', 2);
        if (teste(s, ['corpo', 'fluxo'], 10)) {
          atributo(s, 'fluxo', 0.8);
          s.corrupcao = Math.max(0, s.corrupcao - 4);
          return 'Ok-ran mostra você às quatro aprendizes como quem mostra um mapa bem desenhado: "Raiz limpa. Vejam: a agulha entra e sai sem sujar." Duas semanas de agulhas sem cobrança. No último dia, ela mesma puxa o pouco que a Fenda deixou. (Fluxo +0,8, corrupção −4.)';
        }
        ferir(s, 5);
        atributo(s, 'fluxo', 0.4);
        return 'Ok-ran ensina com o seu braço estendido sobre o pano branco. Na segunda semana, a aprendiz mais nova, Na Ha-eun, erra o ponto e a agulha acha um nervo atrás do joelho. Ok-ran tira na hora e pede desculpa pela aluna, mas você sai mancando até o cais. (Fluxo +0,4.)';
      },
    },
  },
  {
    evento: 'ohak-guarda-do-portao',
    selo: 'Raiz Limpa',
    quando: (s) => temAlcunha(s, 'caminho', 1),
    opcao: {
      texto: 'Estender o pulso para o guarda ler o seu Qi',
      efeito(s) {
        s.agenda.push({ ano: ano(s) + 3, id: 'ohak-o-guarda-agora-capitao' });
        reputacao(s, 'ohak', 5);
        atributo(s, 'mente', 0.4);
        marcar(s, 'o-pulso-abriu-ohak');
        return 'O guarda segura o seu pulso com dois dedos, de olhos fechados, e solta sem pressa. "Corre limpo mesmo." Chama um ancião, e você assiste ao treino de dentro do pátio, não da grade. Na saída, o ancião pergunta em que mosteiro você aprendeu a respirar e não acredita na resposta.';
      },
    },
  },
  {
    evento: 'margens-chuva-roxa',
    selo: 'Meridiano de Jade',
    quando: (s) => temAlcunha(s, 'caminho', 1, 2),
    opcao: {
      texto: 'Abrir os canais à chuva e não guardar nada dela',
      efeito(s) {
        const c = corromper(s, 3);
        atributo(s, 'fluxo', 1.2);
        ferir(s, 3);
        reputacao(s, 'margens', 3);
        marcar(s, 'a-chuva-nao-entrou');
        return `A família da gruta assiste: a chuva roxa entra pelos seus poros e sai pelas palmas, quase limpa, pingando na pedra sem assobiar. Só a pele arde, como depois de um dia de sol. Pela manhã, o avô da gruta lava as suas mãos com água do cantil e não acha roxo nem debaixo das unhas. (Fluxo +1,2, corrupção +${c}.)`;
      },
    },
  },

  // ── Sede da Fenda / Boca da Fenda (caminho −) ─────────────────────────────
  {
    evento: 'bambuzal-neblina-que-fala',
    selo: 'Sede da Fenda',
    quando: (s) => temAlcunha(s, 'caminho', -1),
    opcao: {
      texto: 'Seguir a voz que chama você para provar o seu Qi',
      efeito(s) {
        marcar(s, 'provou-o-qi-ao-culto');
        passar(s, 1);
        if (teste(s, ['fluxo'], 8)) {
          const c = corromper(s, 6);
          atributo(s, 'fluxo', 1.2);
          reputacao(s, 'bambuzal', 4);
          return `A voz leva a três rezadores sentados em volta de uma tigela pequena. "O rio fala de você na reza. Mostre por quê." Você esvazia a tigela sem tossir e devolve o Qi pelas palmas até a névoa em volta clarear. O mais velho enche a tigela de novo, desta vez para ele, e bebe olhando para você. (Fluxo +1,2, corrupção +${c}.)`;
        }
        const c = corromper(s, 9);
        ferir(s, 4);
        atributo(s, 'fluxo', 0.6);
        return `Você esvazia a tigela dos três rezadores, mas o Qi não volta pelas palmas: fica no peito e queima. Você vomita roxo na frente deles, que anotam alguma coisa num pano. "Sede tem", diz o mais velho. "Controle, não." (Fluxo +0,6, corrupção +${c}.)`;
      },
    },
  },
  {
    evento: 'margens-fogueira-dos-cacadores',
    selo: 'Sede da Fenda',
    quando: (s) => temAlcunha(s, 'caminho', -1),
    opcao: {
      texto: 'Servir de isca: as bestas sobem atrás de quem bebe',
      efeito(s) {
        passar(s, 1);
        const c = corromper(s, 3);
        marcar(s, 'isca-da-fenda');
        if (teste(s, ['corpo', 'fluxo'], 12)) {
          s.prata += 30;
          reputacao(s, 'margens', 4);
          return `O caçador mais velho ri sem graça: "Então é verdade que elas sobem atrás de você." Ao raiar do dia, você senta na borda e puxa o vento roxo para dentro. Uma besta sobe em menos de uma hora, direto na sua direção, e cai nas lanças dos cinco. A sua parte é trinta de prata. (Corrupção +${c}.)`;
        }
        ferir(s, 10);
        s.prata += 10;
        return `Você senta na borda e puxa o vento roxo para dentro. Sobem duas bestas. Uma cai nas lanças; a outra chega antes e abre a sua coxa com uma garra. Os caçadores pagam dez de prata e uma atadura, e o mais velho avisa que não chama você outra vez. (Corrupção +${c}.)`;
      },
    },
  },
  {
    evento: 'cais-barcaca-de-peixe-roxo',
    selo: 'Sede da Fenda',
    quando: (s) => temAlcunha(s, 'caminho', -1),
    opcao: {
      texto: 'Aceitar a aposta: três peixes crus e ficar de pé até o sino',
      efeito(s) {
        const c = corromper(s, 9);
        marcar(s, 'comeu-tres-peixes-roxos');
        if (teste(s, ['corpo', 'fluxo'], 11)) {
          s.prata += 25;
          atributo(s, 'fluxo', 1);
          return `O barqueiro reconhece você e grita para o cais inteiro: "Três peixes de graça se ficar de pé até o sino!" Os carregadores apostam contra. Você come os três, a pele acende roxa até o pescoço, e quando o sino toca ainda está de pé, agarrando o poste. Leva vinte e cinco de prata das apostas. (Fluxo +1, corrupção +${c}.)`;
        }
        ferir(s, 6);
        return `O barqueiro grita a aposta para o cais inteiro e os carregadores apostam contra. No segundo peixe, as pernas somem debaixo de você e o rosto bate nas tábuas. Quem apostou contra ganha, e você passa a noite tremendo dentro de um barril vazio. (Corrupção +${c}.)`;
      },
    },
  },
  {
    evento: 'lamparina-peregrina-da-lua',
    selo: 'Boca da Fenda',
    quando: (s) => temAlcunha(s, 'caminho', -1, 2),
    opcao: {
      texto: 'Esperar os perseguidores no portão e mandar que voltem',
      efeito(s) {
        reputacao(s, 'lamparina', -3);
        reputacao(s, 'bambuzal', 2);
        afeicao(s, 'abade', -2);
        marcar(s, 'abrigou-a-peregrina');
        marcar(s, 'mandou-no-culto');
        s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-a-peregrina-escreve' });
        return 'Dois rezadores sobem o planalto ao entardecer e param na última curva da subida ao ver você. Curvam-se até a testa tocar a neve e descem sem ela. A peregrina dorme três noites na sua esteira e parte deixando um frasco de vidro roxo e três agulhas finas. Os monges viram a reverência, e no refeitório ninguém mais divide a mesa com você.';
      },
    },
  },

  // ── Cem Combates (luta) ───────────────────────────────────────────────────
  {
    evento: 'escadaria-de-ohak',
    selo: 'Cem Combates',
    quando: (s) => temAlcunha(s, 'luta', 1),
    opcao: {
      texto: 'Subir até o degrau 500, onde um discípulo quer lutar com você',
      efeito(s) {
        reputacao(s, 'ohak', 2);
        marcar(s, 'desafiado-na-escadaria');
        iniciarCombate(s, 'discipulo-arrogante', Math.max(1, s.reino), 'No degrau quinhentos, um discípulo de túnica cinza barra a passagem com a espada de madeira. "Contam as suas lutas nos dedos. Quero ser o próximo dedo."');
        return 'Ele ouviu contarem as suas lutas na fogueira da guarda e desceu metade da escadaria só para esperar você. Os discípulos que varriam os degraus encostam as vassouras e sentam para assistir.';
      },
    },
  },
  {
    evento: 'potro-da-estepe',
    selo: 'Cem Combates',
    quando: (s) => temAlcunha(s, 'luta', 1),
    opcao: {
      texto: 'Deixar os cavaleiros segurarem o potro, em troca de uma luta',
      efeito(s) {
        marcar(s, 'cavalo');
        reputacao(s, 'estepe', 3);
        iniciarCombate(s, 'batedor-vento', Math.max(1, s.reino), 'Geum Mu-cheol monta de novo e gira a lança uma vez sobre a cabeça, o sinal de luta entre cavaleiros.');
        return 'Três cavaleiros que bebiam perto das pedras de ímã conhecem o seu nome e oferecem as cordas. Você cai só quatro vezes antes de o potro parar de lutar. Agora você tem um cavalo, e as viagens daqui encurtam um quarto. Então o mais novo dos três, Geum Mu-cheol, crava a lança no chão: "O potro foi o preço. Agora a luta."';
      },
    },
  },
  {
    evento: 'seoha-o-monge-da-mula',
    selo: 'Cem Combates',
    quando: (s) => temAlcunha(s, 'luta', 1),
    opcao: {
      texto: 'Ir à ponte buscar os seis potes que os saqueadores levaram',
      efeito(s) {
        reputacao(s, 'seoha', 3);
        reputacao(s, 'lamparina', 2);
        iniciarCombate(s, 'saqueador-ruinas', Math.max(1, s.reino), 'O rapaz de nariz quebrado gira o pé de cabra. "Esse aqui é meu. Vem buscar."');
        return 'Na ponte, quatro saqueadores dividem os potes. Três deles olham os nós rachados das suas mãos e empurram cinco potes com o pé na sua direção, sem uma palavra. O quarto, um rapaz de nariz quebrado, segura o último debaixo do braço e ergue o pé de cabra.';
      },
    },
  },
];
