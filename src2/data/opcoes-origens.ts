import type { Estado } from '../core/estado';
import { afeicao, atributo, corromper, ferir, lembrar, marcar, reputacao, tem, teste } from '../core/efeitos';
import { ano, passar } from '../core/tempo';
import { iniciarCombate } from '../core/combate';
import { trilhaDe } from '../core/cultivo';
import type { TrilhaId } from './tecnicas';
import type { OpcaoExtra } from './opcoes-extras';

/** Ids de ORIGENS em personagem.ts. */
const origem = (id: 'arrozeiro' | 'canais' | 'boticario' | 'mercador' | 'estepe') => (s: Estado) => s.origem === id;
const caminho = (id: TrilhaId) => (s: Estado) => trilhaDe(s) === id;

/** Opções extras abertas por origens e caminhos (trilhas). */
export const EXTRAS_ORIGENS: OpcaoExtra[] = [
  // ——— Filho dos arrozais: trabalho e enchente ———
  {
    evento: 'cheia-do-baixio',
    selo: 'Filho dos arrozais',
    quando: origem('arrozeiro'),
    opcao: {
      texto: 'Abrir a comporta velha e mandar a cheia para os arrozais',
      efeito(s) {
        marcar(s, 'abriu-a-comporta');
        const perda = Math.min(s.prata, 5);
        s.prata -= perda;
        if (teste(s, ['corpo', 'mente'], 9)) {
          reputacao(s, 'baixio', 7);
          marcar(s, 'salvou-ok');
          s.agenda.push({ ano: ano(s) + 8, id: 'ok-agradecem' });
          return `A trava da comporta emperra como sempre, e cede com o ombro como sempre. A água roxa vira para os arrozais do leste e baixa um palmo em todas as palafitas. Você tira as duas crianças dos Ok do telhado com a água pela cintura. A colheita do leste se perde inteira${perda ? `, e você paga ${perda} de prata aos donos` : ''}.`;
        }
        ferir(s, 6);
        reputacao(s, 'baixio', 3);
        return `A trava não cede, e você só abre a comporta a pedradas, quando os vizinhos já tiraram as crianças dos Ok do telhado. Mesmo assim, a água baixa nas palafitas do fim do canal. Você volta com a mão rasgada${perda ? ` e paga ${perda} de prata pela colheita perdida` : ''}.`;
      },
    },
  },
  {
    evento: 'agulhas-a-agua-baixou',
    selo: 'Filho dos arrozais',
    quando: origem('arrozeiro'),
    opcao: {
      texto: 'Ler o limo nas estacas e esperar o dia da água mais baixa',
      efeito(s) {
        passar(s, 1);
        if (teste(s, ['mente', 'corpo'], 9)) {
          atributo(s, 'mente', 1);
          atributo(s, 'fluxo', 0.5);
          reputacao(s, 'agulhas', 3);
          return 'Nos arrozais, o limo das estacas diz até onde a água vai. Aqui, a faixa verde diz: mais três palmos, e para. Você pede a Pae Mun-gyu seis dias. No sexto, a borda da claraboia seca e vocês entram a pé, sem corda, com tempo de ler duas paredes inteiras. (Mente +1, Fluxo +0,5.)';
        }
        atributo(s, 'corpo', 0.3);
        reputacao(s, 'agulhas', 1);
        return 'O limo engana: a chuva volta no quarto dia e o telhado afunda de novo. Mun-gyu enrola a corda sem comentar. Você passa o resto da semana remendando redes com as agulheiras, porque foi você quem pediu para esperar.';
      },
    },
  },
  {
    evento: 'margens-chuva-roxa',
    selo: 'Filho dos arrozais',
    quando: origem('arrozeiro'),
    opcao: {
      texto: 'Cavar uma vala na boca da gruta antes da enxurrada',
      efeito(s) {
        const c = corromper(s, 2);
        atributo(s, 'corpo', 0.6);
        reputacao(s, 'margens', 4);
        marcar(s, 'pista-do-ninho');
        return `Você conhece o barulho de água que vai subir. Com a faca e as mãos, abre uma vala na boca da gruta e joga a enxurrada roxa para a ribanceira. Quando a gruta vizinha enche até o teto, a família entende. O avô risca na terra três pedras e uma coluna caída: "Atrás da coluna tem ninho de besta. Paga a vala." (Corrupção +${c}.)`;
      },
    },
  },

  // ——— Órfão dos canais: Cha Eun-ho e os becos ———
  {
    evento: 'corrida-no-dique',
    selo: 'Órfão dos canais',
    quando: origem('canais'),
    opcao: {
      texto: 'Propor a corrida por baixo das palafitas, como antes',
      efeito(s) {
        atributo(s, 'corpo', 0.5);
        afeicao(s, 'eun-ho', tem(s, 'eun-ho-perguntou-no-cais') ? 5 : 4);
        lembrar(s, 'eun-ho', 'correu com ele por baixo das palafitas, como na infância');
        const antes = tem(s, 'eun-ho-perguntou-no-cais') ? 'Ele já sabia, pelo menino do cais, que você andava por perto. ' : '';
        return `${antes}Eun-ho hesita e depois ri. Vocês correm curvados entre as estacas, pulando as mesmas tábuas soltas de dez anos atrás, e chegam ao moinho no mesmo passo, com água até o peito. Ninguém ganha. Ele divide com você o inhame assado que trazia e não fala mais em provar nada.`;
      },
    },
  },
  {
    evento: 'cais-menino-informante',
    selo: 'Órfão dos canais',
    quando: origem('canais'),
    opcao: {
      texto: 'Mostrar ao menino onde se esconde moeda nas estacas',
      efeito(s) {
        atributo(s, 'mente', 0.4);
        reputacao(s, 'cais', 2);
        s.prata += 1;
        marcar(s, 'eun-ho-perguntou-no-cais');
        return 'Um corte na madeira, abaixo da linha da água, onde ninguém enfia a mão. O menino arregala os olhos: só quem dormiu debaixo das palafitas conhece esse corte. De graça, conta que um rapaz do Baixio, Cha Eun-ho, pagou três moedas no mês passado para saber se você andava pelo cais. Ele põe uma das três na sua mão: "Essa é sua."';
      },
    },
  },
  {
    evento: 'harin-no-mercado',
    selo: 'Órfão dos canais',
    quando: origem('canais'),
    opcao: {
      texto: 'Puxar Ha-rin pelo beco dos curtumes, até o canal',
      efeito(s) {
        marcar(s, 'ajudou-harin');
        if (teste(s, ['mente', 'presenca'], 9)) {
          afeicao(s, 'harin', 5);
          marcar(s, 'segredo-mok');
          return 'Varal de couro, poça funda, um degrau que some no escuro: todo beco de curtume é igual. Os dois homens de preto escorregam na poça e perdem vocês na curva do canal. Sentada num barril, sem fôlego, Ha-rin conta que eles são do tio dela, o que anda comprando frascos de Qi selvagem demais. Depois pede que você esqueça.';
        }
        ferir(s, 6);
        afeicao(s, 'harin', 2);
        return 'O beco termina num muro de tijolo novo. Você segura os dois homens o tempo de Ha-rin pular para o outro lado e leva um soco que fecha o seu olho. No dia seguinte, um menino deixa na sua porta um pote de unguento com o selo dos Mok.';
      },
    },
  },

  // ——— Aprendiz da boticária: ervas e o segredo de Gong ———
  {
    evento: 'escadaria-de-ohak',
    selo: 'Aprendiz da boticária',
    quando: (s) => s.origem === 'boticario' && !tem(s, 'denunciou-gong'),
    opcao: {
      texto: 'Subir no fôlego que a velha Gong ensinou',
      efeito(s) {
        reputacao(s, 'ohak', 4);
        atributo(s, 'fluxo', 0.6);
        afeicao(s, 'gong', 3);
        lembrar(s, 'gong', 'trouxe um recado do porteiro de Ohak');
        return 'Quatro passos puxando o ar, quatro soltando, o ritmo de moer raiz. Você chega ao portão sem suar. O porteiro de barba rala ouve o seu fôlego e fica sério: "Esse ritmo eu só ouvi numa pessoa." Não pergunta quem ensinou; manda dizer a Bi-ryeo que a pergunta dela segue sem resposta. Semanas depois, quando você conta, Gong vira o rosto para a parede.';
      },
    },
  },
  {
    evento: 'bambuzal-neblina-que-fala',
    selo: 'Aprendiz da boticária',
    quando: origem('boticario'),
    opcao: {
      texto: 'Mascar folha de losna e seguir as vozes de cabeça fria',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'fluxo', 0.5);
        atributo(s, 'mente', 0.4);
        s.prata += 18;
        return 'Gong dizia que losna amarga fecha a cabeça para o que vem no ar. Com a folha debaixo da língua, as vozes viram só vozes. Você chega à clareira sem tontura e acha, no pé de um bambu morto, cogumelos roxos que só nascem onde a névoa dorme. Colhe com um pano no rosto. Um boticário de Yeonseong paga dezoito de prata pelo punhado.';
      },
    },
  },
  {
    evento: 'lamparina-caldo-dos-febris',
    selo: 'Aprendiz da boticária',
    quando: origem('boticario'),
    opcao: {
      texto: 'Avisar Moon-ja que a casca de bambu está velha demais',
      efeito(s) {
        if (teste(s, ['mente', 'fluxo'], 10)) {
          passar(s, 1);
          reputacao(s, 'lamparina', 4);
          afeicao(s, 'abade', 2);
          marcar(s, 'receita-do-caldo');
          s.agenda.push({ ano: ano(s) + 3, id: 'eco-o-caldo-no-baixio' });
          return 'Gong secava a casca de bambu dez dias, nunca mais: passado disso, ela só amarga. Moon-ja cheira o saco duas vezes e acha a mistura: o noviço juntou casca do ano passado. Ela manda secar uma fornada nova. O caldo da tarde sai mais claro, e dois febris dormem a noite inteira. Ela passa a deixar você mexer a panela, e você aprende o ponto de cor.';
        }
        atributo(s, 'mente', 0.3);
        passar(s, 1);
        return 'Moon-ja mastiga uma lasca da casca e cospe na sua mão. "Nove dias de sol, nem um a mais. Sua mestra não conhecia o bambu do planalto." Você passa a semana descascando raiz amarga, de castigo, e aprende pelo menos a diferença.';
      },
    },
  },

  // ——— Caçula de mercador: contas e a dívida com os Mok ———
  {
    evento: 'cheolsan-o-bau-dos-contratos',
    selo: 'Caçula de mercador',
    quando: origem('mercador'),
    opcao: {
      texto: 'Somar os juros de uma folha antes que o escrivão volte',
      efeito(s) {
        atributo(s, 'mente', 0.8);
        reputacao(s, 'cheolsan', 3);
        marcar(s, 'somou-os-juros');
        return 'Folha de cima: Oh Pil-du, carroceiro, doze de prata emprestados há seis anos, cento e quarenta devidos hoje. Seu pai cobrava juros, mas nunca juros sobre juros, que o magistrado de Yeonseong proíbe. Você copia a conta num papel, dobra em quatro e devolve a folha ao baú. Na saída, conta a Pil-du quanto ele deve de verdade.';
      },
    },
  },
  {
    evento: 'yeonseong-casa-de-cha-dos-mok',
    selo: 'Caçula de mercador',
    quando: (s) => s.origem === 'mercador' && !tem(s, 'divida-perdoada'),
    opcao: {
      texto: 'Pôr na mesa a dívida da sua família com os Mok',
      efeito(s) {
        marcar(s, 'divida-perdoada');
        if (tem(s, 'somou-os-juros')) {
          afeicao(s, 'harin', 4);
          reputacao(s, 'yeonseong', 2);
          return 'Antes de ouvir o encargo, você desdobra o papel de Cheolsan: juros sobre juros, contra a lei do magistrado. Ha-rin lê e a xícara para no ar. "O escrivão de lá responde ao meu tio." Ela abre o livro que traz na manga, risca a linha da sua família, escreve "esquecida" e um M, e guarda o papel de Cheolsan entre as páginas.';
        }
        afeicao(s, 'harin', 1);
        marcar(s, 'trabalha-para-harin');
        return 'Ha-rin abre o livro da manga: sessenta e dois de prata, assinados pelo seu pai. "Confira os livros do meu tio e eu esqueço essa linha." Escreve "esquecida" e um M antes de você responder, e sopra a tinta. "Confio em quem sabe quanto deve." O tio compra mais Qi selvagem do que o clã vende, e é isso que você vai conferir.';
      },
    },
  },
  {
    evento: 'margens-feira-de-ossos',
    selo: 'Caçula de mercador',
    quando: origem('mercador'),
    opcao: {
      texto: 'Conferir as datas nas tiras de papel antes de pagar',
      exige: '10 de prata.',
      disponivel: (s) => s.prata >= 10,
      efeito(s) {
        s.prata -= 10;
        atributo(s, 'corpo', 0.8);
        atributo(s, 'mente', 0.3);
        marcar(s, 'presa-de-lobo');
        s.agenda.push({ ano: ano(s) + 3, id: 'eco-a-nevoa-dos-lobos' });
        return 'Duas presas de lobo da névoa têm a mesma data na tira, a mesma noite de lua nova, e uma delas é do tamanho de um dente de cachorro. Você diz isso baixo, só para o mercador. Ele sorri com o ouro da boca e vende a verdadeira pela metade do preço, dez de prata, para a falsa continuar na bancada.';
      },
    },
  },

  // ——— Cria da Estepe: cavalos e os Sete Ventos ———
  {
    evento: 'potro-da-estepe',
    selo: 'Cria da Estepe',
    quando: origem('estepe'),
    opcao: {
      texto: 'Andar ao lado do potro três dias, sem nunca montar',
      efeito(s) {
        passar(s, 1);
        marcar(s, 'cavalo');
        reputacao(s, 'estepe', 5);
        afeicao(s, 'khan', 2);
        return 'O jeito do clã do seu pai: sem queda e sem corda. Você anda à distância de uma lança, depois de um braço, e dorme onde ele dorme. No terceiro dia o potro encosta o focinho no seu ombro e aceita a manta. Um batedor leva a notícia ao acampamento do khan. (Cavalo: viagens levam um quarto a menos de tempo.)';
      },
    },
  },
  {
    evento: 'lamparina-viajantes-na-neve',
    selo: 'Cria da Estepe',
    quando: origem('estepe'),
    opcao: {
      texto: 'Vendar a mula da frente e guiar as três pelo cabresto',
      efeito(s) {
        s.agenda.push({ ano: ano(s) + 2, id: 'lamparina-o-tropeiro-volta' });
        if (teste(s, ['corpo', 'presenca'], 9)) {
          reputacao(s, 'lamparina', 4);
          s.prata += 10;
          atributo(s, 'presenca', 0.4);
          return 'Bicho de carga na tempestade não segue gente, segue o bicho da frente. Você cobre os olhos da primeira mula com a túnica e as outras duas vêm atrás pelo som do sino. As três chegam inteiras, com o menino montado na do meio. O tropeiro conta dez de prata na sua mão gelada e pergunta de que clã da estepe você é.';
        }
        ferir(s, 6);
        reputacao(s, 'lamparina', 2);
        return 'A mula da frente aceita a venda; a de trás, não. Ela escoiceia o seu joelho e some no granizo. Você traz o menino, o tropeiro e duas mulas, mancando. O tropeiro agradece pelas duas e não fala da terceira.';
      },
    },
  },
  {
    evento: 'cheolsan-um-lote-dois-senhores',
    selo: 'Cria da Estepe',
    quando: origem('estepe'),
    opcao: {
      texto: 'Perguntar ao cavaleiro, na língua da estepe, de que clã ele é',
      efeito(s) {
        s.prata += 5;
        reputacao(s, 'estepe', 3);
        reputacao(s, 'ohak', 2);
        afeicao(s, 'khan', 2);
        return 'O cavaleiro para de amarrar a carga. É do clã do seu pai e lembra dele: "Morreu segurando a lança dos outros." Você pede o que ele daria a um parente: esperar a fornada da próxima lua. Ele aceita. Seon-hwa leva os quarenta lingotes de hoje, ninguém cospe na balança, e Yang Bok-dong manda cinco de prata.';
      },
    },
  },

  // ——— Caminho da Lâmina Serena: disciplina e duelo limpo ———
  {
    evento: 'agulhas-as-bombas-da-lamina',
    selo: 'Caminho da Lâmina Serena',
    quando: caminho('lamina'),
    opcao: {
      texto: 'Chamar Jeon Sang-uk à margem e pedir a ordem selada',
      efeito(s) {
        if (teste(s, ['presenca', 'mente'], 11)) {
          reputacao(s, 'agulhas', 5);
          afeicao(s, 'ye-rin', 3);
          reputacao(s, 'ohak', -1);
          marcar(s, 'defendeu-o-lago');
          return 'Regra da escadaria: discípulo fora de Ohak só mexe em terra alheia com ordem selada do Mestre-Chefe. Sang-uk procura na manga e acha uma carta de ancião, sem o selo de Yeom Sa-hyeon. Diante dos outros cinco, não tem como fingir. A barcaça recolhe as bombas antes do anoitecer, e Bok Ye-rin assiste a tudo do alto da agulha.';
        }
        reputacao(s, 'agulhas', 2);
        iniciarCombate(s, 'discipulo-arrogante', Math.max(1, s.reino), 'Jeon Sang-uk desce da barcaça para o raso e desembainha devagar. "Duelo entre irmãos de escadaria. Sem plateia de agulheira."');
        return 'Sang-uk mostra a carta de longe, sem soltar, e você não consegue ver de quem é o selo. Resta a outra regra: entre discípulos, a disputa se resolve num duelo limpo, sem ajuda. Sang-uk aceita.';
      },
    },
  },
  {
    evento: 'seoha-a-rua-que-tem-dono',
    selo: 'Caminho da Lâmina Serena',
    quando: caminho('lamina'),
    opcao: {
      texto: 'Propor a Yang um duelo de regra: três toques, sem pé de cabra',
      efeito(s) {
        if (teste(s, ['corpo', 'fluxo'], 11)) {
          passar(s, 1);
          reputacao(s, 'seoha', 4);
          s.prata += 12;
          return 'Os outros três querem ver, e Yang não pode recusar na frente deles. Bastão de bambu, círculo de giz, quem pisar fora perde. Você toca o ombro, o pulso e a testa dele sem sair do lugar. Yang cumpre o trato diante do bando: a Rua do Sal fica aberta para você. No porão de um tintureiro, uma lata com doze de prata.';
        }
        const paga = Math.min(s.prata, 10);
        s.prata -= paga;
        ferir(s, 5);
        reputacao(s, 'seoha', 1);
        return `Yang é mais rápido do que parece e conhece cada pedra solta do chão. No terceiro toque, você pisa fora do giz. ${paga === 10 ? 'Paga os dez de prata do trato, porque a regra foi sua' : 'Não tem os dez de prata do trato, entrega o que tem e carrega um baú para ele pelo resto'}. O bando passa a cumprimentar você pelo nome.`;
      },
    },
  },
  {
    evento: 'margens-veio-de-cristal',
    selo: 'Caminho da Lâmina Serena',
    quando: caminho('lamina'),
    opcao: {
      texto: 'Devolver ao veio, respiração por respiração, o que ele empurra',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'fluxo', 0.8);
        reputacao(s, 'ohak', 2);
        marcar(s, 'sabe-do-veio');
        return 'Cem respirações contadas, depois mais cem, e a cada uma você devolve ao cristal o que ele tenta empurrar para dentro. O zumbido não entra. De manhã, o Qi corre limpo e um pouco mais largo. Antes de sair, você desenha a posição do veio para Ohak: a Muralha precisa saber onde a Fenda aflora. (Fluxo +0,8, sem corrupção.)';
      },
    },
  },
  {
    evento: 'caixa-do-pyo',
    selo: 'Caminho da Lâmina Serena',
    quando: caminho('lamina'),
    opcao: {
      texto: 'Abrir a caixa diante de Pyo, como manda a regra de Ohak',
      efeito(s) {
        afeicao(s, 'pyo', -4);
        reputacao(s, 'ohak', 3);
        reputacao(s, 'cais', -2);
        marcar(s, 'derramou-os-frascos');
        return 'Lacre partido, palha, seis frascos de Qi selvagem com o selo verde dos Mok. A regra de Ohak não deixa discípulo carregar isso. Você derrama os seis nas tábuas, um por um, olhando para Pyo. Ele não levanta a voz: manda um menino buscar areia. Dali em diante, ninguém no Cais oferece serviço a você sem perguntar a ele antes.';
      },
    },
  },

  // ——— Caminho da Lamparina Fria: respiração, cura e paciência ———
  {
    evento: 'cheolsan-a-galeria-desceu',
    selo: 'Caminho da Lamparina Fria',
    quando: caminho('punho'),
    opcao: {
      texto: 'Ensinar pela fresta a respiração lenta e cavar sem pressa',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'fluxo', 0.5);
        reputacao(s, 'cheolsan', 5);
        marcar(s, 'tirou-os-soterrados');
        return 'Pela fresta do entulho, você manda os três deitarem e respirarem como no mosteiro: quatro tempos para dentro, oito para fora. O ar que ia durar um dia dura três. Você cava sem correr, escorando cada palmo antes do próximo. No terceiro dia, Gil Chang-ho sai primeiro, ainda contando o fôlego, e os outros dois atrás, sem um arranhão.';
      },
    },
  },
  {
    evento: 'yeonseong-incendio-no-armazem',
    selo: 'Caminho da Lamparina Fria',
    quando: caminho('punho'),
    opcao: {
      texto: 'Prender o fôlego como no planalto e entrar pela fumaça',
      efeito(s) {
        marcar(s, 'salvou-do-incendio');
        s.agenda.push({ ano: ano(s) + 3, id: 'yeonseong-a-divida-do-armazem' });
        if (teste(s, ['fluxo', 'corpo'], 10)) {
          reputacao(s, 'yeonseong', 6);
          return 'Três respirações longas no pátio, a última até o fundo da barriga, e você entra pela porta de baixo enquanto todos olham a escada. Lá dentro, não respira nenhuma vez. Acha no segundo andar uma menina de cinco anos agarrada a um gato, cobre o rosto dela com a manga molhada e desce pelo mesmo caminho, sem uma queimadura.';
        }
        ferir(s, 6);
        reputacao(s, 'yeonseong', 3);
        return 'No meio da escada, a fumaça vence o seu fôlego e você tosse até ver pontos. Mesmo assim chega à janela e passa a menina, com gato e tudo, a um carregador lá fora. Você sai engatinhando e passa três dias cuspindo cinza.';
      },
    },
  },
  {
    evento: 'agulhas-o-barco-dos-ki',
    selo: 'Caminho da Lamparina Fria',
    quando: caminho('punho'),
    opcao: {
      texto: 'Contar a expiração do menino e marcar a hora de cada agulha',
      efeito(s) {
        passar(s, 1);
        const c = corromper(s, 2);
        atributo(s, 'fluxo', 0.4);
        reputacao(s, 'agulhas', 5);
        s.agenda.push({ ano: ano(s) + 5, id: 'agulhas-ha-neul' });
        return `Você ensina Ha-neul a soltar o ar em oito tempos, como os monges diante do braseiro, e avisa Ok-ran no fim de cada sopro: é ali que a agulha entra sem ele travar. O Qi selvagem sai uma gota por expiração. Ao amanhecer o menino dorme sem febre, e quase nada sobrou para os seus dedos. Ok-ran pede que você ensine a contagem às meninas dela. (Corrupção +${c}.)`;
      },
    },
  },
  {
    evento: 'cais-barcaca-de-peixe-roxo',
    selo: 'Caminho da Lamparina Fria',
    quando: caminho('punho'),
    opcao: {
      texto: 'Ficar com quem já comeu o peixe e fazer a febre sair no suor',
      efeito(s) {
        passar(s, 1);
        reputacao(s, 'cais', 5);
        afeicao(s, 'pyo', 2);
        atributo(s, 'fluxo', 0.4);
        return 'Quatro carregadores já mastigaram peixe cru quando você chega. Você os leva ao armazém, acende um braseiro, cobre cada um com sacos de juta e conta a respiração deles em voz alta até a pele soltar a febre num suor roxo. Leva a noite toda. De manhã os quatro estão de pé na descarga, e o barqueiro do peixe roxo não acha mais comprador no cais.';
      },
    },
  },

  // ——— Caminho da Lua Afogada: veneno, Qi selvagem e medo ———
  {
    evento: 'cheolsan-o-poco-tres-parado',
    selo: 'Caminho da Lua Afogada',
    quando: caminho('lua'),
    opcao: {
      texto: 'Pingar três gotas do Bambuzal no chá de Mun Dae-sik',
      efeito(s) {
        marcar(s, 'envenenou-o-capataz');
        if (teste(s, ['mente', 'fluxo'], 10)) {
          reputacao(s, 'cheolsan', 4);
          return 'No meio da manhã, Mun Dae-sik começa a suar frio e a ver a galeria três fechando sobre ele. Os porretes o carregam para casa. À noite você entra no barraco dele e diz, baixo, que a febre volta toda vez que a cota subir. No dia seguinte a cota cai para oito, e os mineiros não sabem a quem agradecer.';
        }
        reputacao(s, 'cheolsan', 2);
        iniciarCombate(s, 'capataz-mina', Math.max(1, s.reino), 'Mun Dae-sik cospe o chá na terra e olha direto para você. "Amargo assim, só coisa do Bambuzal."');
        return 'O capataz sente o amargo no primeiro gole. Os porretes fecham a roda, e os sessenta mineiros, de picareta no colo, ficam olhando.';
      },
    },
  },
  {
    evento: 'febril-no-portao',
    selo: 'Caminho da Lua Afogada',
    quando: caminho('lua'),
    opcao: {
      texto: 'Beber a febre do caçador pelas palmas, como da tigela',
      efeito(s) {
        const c = corromper(s, 6);
        atributo(s, 'fluxo', 1.2);
        reputacao(s, 'lamparina', -2);
        afeicao(s, 'abade', -2);
        marcar(s, 'bebeu-a-febre-do-cacador');
        return `No Bambuzal se aprende a beber o rio de qualquer tigela, e um febril é uma tigela cheia. Você segura os pulsos do caçador e puxa. O roxo sai das veias dele e sobe pelas suas, quente como aguardente. Ao amanhecer ele abre os olhos, curado. Os monges que abrem o portão olham para as suas mãos e não agradecem. (Fluxo +1,2, corrupção +${c}.)`;
      },
    },
  },
  {
    evento: 'ohak-guarda-do-portao',
    selo: 'Caminho da Lua Afogada',
    quando: caminho('lua'),
    opcao: {
      texto: 'Soprar pó de névoa no rosto do guarda e subir',
      efeito(s) {
        marcar(s, 'espiou-ohak-na-nevoa');
        if (teste(s, ['fluxo', 'mente'], 10)) {
          atributo(s, 'mente', 0.8);
          atributo(s, 'corpo', 0.3);
          return 'O guarda espirra uma vez e senta no degrau, sorrindo para nada. Você passa pelo portão lateral, deita no telhado do pátio e assiste a duzentos discípulos repetirem o Corte da Escadaria até o sol baixar. Desce antes de ele acordar. Em Ohak, ninguém sabe que a Lua esteve lá. (Mente +0,8, corpo +0,3.)';
        }
        ferir(s, 4);
        reputacao(s, 'ohak', -4);
        return 'O vento da montanha vira na hora errada e o pó volta para o seu rosto. Você acorda ao pé da escadaria, sem a bolsinha de pó, com o guarda descrevendo a sua cara para os outros três. Ohak agora sabe quem procurar.';
      },
    },
  },
  {
    evento: 'yeonseong-balanca-viciada',
    selo: 'Caminho da Lua Afogada',
    quando: caminho('lua'),
    opcao: {
      texto: 'Pousar a mão de veias roxas no prato da balança',
      efeito(s) {
        marcar(s, 'assustou-a-velha-da-balanca');
        s.corrupcao = Math.max(0, s.corrupcao - 3);
        reputacao(s, 'yeonseong', -1);
        return 'Você não diz nada: só deixa a manga subir até o pulso. A velha vê o roxo nas veias e prende a respiração. Com a mão tremendo, troca o peso do prato, devolve ao comprador o que cobrou a mais e embrulha para você um maço de raiz-fria, "pela casa". O chá dela tira um pouco do ardor dos seus meridianos. (Corrupção −3.)';
      },
    },
  },

  // ——— Caminho do Sétimo Vento: montaria, lança e a palavra do khan ———
  {
    evento: 'torneio-cem-laminas',
    selo: 'Caminho do Sétimo Vento',
    quando: caminho('vento'),
    opcao: {
      texto: 'Correr as arquibancadas atrás de lanceiros para o khan',
      efeito(s) {
        passar(s, 1);
        afeicao(s, 'khan', 3);
        reputacao(s, 'estepe', 3);
        reputacao(s, 'yeonseong', -2);
        atributo(s, 'presenca', 0.5);
        return 'Na lista dos que caíram cedo, dois lutaram melhor do que o sorteio deixou: Ra Dong-gun, filho de ferreiro, e Hong Mi-sun, que derrubou um discípulo de Ohak com o cabo da lança. Você oferece a palavra do khan: cavalo, sela e terra ao sul. Os dois aceitam. Na saída, um guarda da muralha anota o seu rosto.';
      },
    },
  },
  {
    evento: 'ponte-de-corda',
    selo: 'Caminho do Sétimo Vento',
    quando: caminho('vento'),
    opcao: {
      texto: 'Deitar na tábua e estender o cabo da lança ao caçador',
      efeito(s) {
        marcar(s, 'salvou-cacador');
        if (teste(s, ['corpo', 'fluxo'], 9)) {
          reputacao(s, 'margens', 6);
          atributo(s, 'corpo', 0.4);
          return 'Na estepe, cavaleiro caído no barranco se tira assim: barriga no chão, lança deitada, o cabo para a mão dele. Você não corre, e a corda quase não sente o seu peso. O caçador agarra o cabo, depois o seu pulso, e vocês voltam rastejando. Ele se chama Do Seok e quer saber em que canto da estepe se aprende a deitar numa ponte assim.';
        }
        ferir(s, 6);
        reputacao(s, 'margens', 3);
        return 'O cabo escorrega da mão dele no último palmo. Você larga a lança no abismo, segura o caçador pela gola e puxa com o ombro estalando. Do Seok chega vivo à pedra firme; sua lança, não.';
      },
    },
  },
  {
    evento: 'seoha-o-monge-da-mula',
    selo: 'Caminho do Sétimo Vento',
    quando: caminho('vento'),
    opcao: {
      texto: 'Montar e arrancar a galope os seis potes roubados na ponte',
      efeito(s) {
        if (teste(s, ['corpo', 'fluxo'], 10)) {
          reputacao(s, 'lamparina', 4);
          reputacao(s, 'seoha', 2);
          afeicao(s, 'jin-sol', 2);
          return 'Você deixa Gyeong-ho com a mula na praça e sai a galope pela rua do mercado. Os dois saqueadores ouvem os cascos tarde demais: você passa entre eles com a lança baixa, engancha o saco pela alça e só para do outro lado da ponte. Os seis potes chegam ao templo antes de escurecer, junto com os oito de Gyeong-ho.';
        }
        reputacao(s, 'lamparina', 2);
        reputacao(s, 'seoha', 1);
        iniciarCombate(s, 'saqueador-ruinas', Math.max(1, s.reino), 'O maior dos saqueadores pisa no saco e ergue o pé de cabra para as patas do seu cavalo.');
        return 'A lança engancha o saco, mas a alça arrebenta e os potes rolam pela ponte. Antes que você dê a volta, os dois saqueadores já estão no meio do caminho.';
      },
    },
  },
  {
    evento: 'agulhas-a-expulsa',
    selo: 'Caminho do Sétimo Vento',
    quando: caminho('vento'),
    opcao: {
      texto: 'Levar Chae-yeon na garupa, rápido demais para seguirem',
      efeito(s) {
        passar(s, 1);
        reputacao(s, 'agulhas', -3);
        atributo(s, 'mente', 0.6);
        marcar(s, 'escoltou-chae-yeon');
        return 'Ela nunca montou e segura na sua cintura como quem segura uma rede cheia. Pela estrada do dique, os barcos das agulheiras ficam para trás no primeiro trecho seco. Em cinco dias vocês chegam ao Baixio. Na despedida, ela arranca uma página do caderno e põe na sua mão: os pontos que acalmam um cavalo ferido.';
      },
    },
  },

  // ——— Caminho do Andarilho: sem mestre, leitura e improviso ———
  {
    evento: 'cais-corda-das-barcacas',
    selo: 'Caminho do Andarilho',
    quando: caminho('andarilho'),
    opcao: {
      texto: 'Chutar um fardo de juta entre o casco e as estacas',
      efeito(s) {
        if (teste(s, ['mente', 'corpo'], 9)) {
          reputacao(s, 'cais', 6);
          s.prata += 12;
          atributo(s, 'mente', 0.5);
          return 'Ninguém ensina isso: você vê o vão entre a barcaça e as estacas encolhendo e chuta para dentro um fardo de juta da pilha. O fardo amassa, o casco range e para, preso como uma rolha. Os carregadores alcançam a corda sem pressa. A Irmandade paga doze de prata, e o dono da juta reclama do fardo até o fim do dia.';
        }
        ferir(s, 3);
        reputacao(s, 'cais', 2);
        return 'O fardo bate no casco e afunda. Você tenta um segundo e escorrega nas tábuas molhadas. Os carregadores laçam a popa sozinhos, e um deles ajuda você a levantar, rindo de uma ideia que quase deu certo.';
      },
    },
  },
  {
    evento: 'tigela-da-lua',
    selo: 'Caminho do Andarilho',
    quando: caminho('andarilho'),
    opcao: {
      texto: 'Molhar só os lábios e despejar o resto quando virarem',
      efeito(s) {
        if (teste(s, ['mente', 'presenca'], 9)) {
          const c = corromper(s, 2);
          reputacao(s, 'bambuzal', 3);
          atributo(s, 'fluxo', 0.4);
          return `Você deixa a água encostar nos lábios e devolve a tigela com uma reverência funda. Quando o rezador mais velho se vira para encher a próxima, o resto escorre pela sua manga até a raiz de um bambu. Os rezadores tocam a sua testa como tocam a de alguém da irmandade. Na boca fica só um formigamento. (Corrupção +${c}.)`;
        }
        const c = corromper(s, 6);
        reputacao(s, 'bambuzal', -3);
        return `O rezador mais novo vê a manga molhada e não diz nada: enche a tigela de novo e espera. Você engole metade antes de conseguir sair da clareira. Atrás de você, ninguém volta a rezar. (Corrupção +${c}.)`;
      },
    },
  },
  {
    evento: 'cheolsan-a-forja-que-nao-esfria',
    selo: 'Caminho do Andarilho',
    quando: caminho('andarilho'),
    opcao: {
      texto: 'Pegar o martelo pequeno e bater no contratempo do dele',
      efeito(s) {
        marcar(s, 'conheceu-gi-tae');
        if (teste(s, ['corpo', 'mente'], 10)) {
          afeicao(s, 'gi-tae', 5);
          atributo(s, 'corpo', 0.4);
          atributo(s, 'mente', 0.4);
          return 'Você escuta três batidas do martelo grande e entra na quarta: sem mestre, se aprende copiando o ritmo de quem sabe. Gi-tae ergue a sobrancelha chamuscada e acelera; você acompanha. No fim do turno ele diz que o rapaz que fugiu levou dois anos para bater no contratempo.';
        }
        ferir(s, 3);
        afeicao(s, 'gi-tae', 1);
        return 'Na quinta batida você erra o tempo e o martelo pequeno pula da bigorna. Gi-tae segura o seu pulso antes que a brasa alcance os seus dedos. "Primeiro escuta", resmunga, e põe a tenaz de volta na sua mão.';
      },
    },
  },
  {
    evento: 'margens-cartografo-de-mok',
    selo: 'Caminho do Andarilho',
    quando: caminho('andarilho'),
    opcao: {
      texto: 'Carregar a corda dele por uma semana em troca de uma cópia',
      efeito(s) {
        passar(s, 1);
        atributo(s, 'mente', 0.8);
        atributo(s, 'corpo', 0.3);
        marcar(s, 'sabe-do-veio');
        return 'Uma semana segurando a ponta da corda de nós, e você aprende a medir um penhasco em braças sem descer por ele. Na última noite, ele deixa você copiar a tábua: as trilhas a carvão e, em tinta verde, os veios de cristal, numerados até dezenove. Você copia só os três mais perto da ponte, porque ele não tira os olhos do seu pincel.';
      },
    },
  },
];
