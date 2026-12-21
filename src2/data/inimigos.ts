import type { RegiaoId } from './regioes';

export interface ModeloInimigo {
  id: string;
  nome: string;
  regioes: RegiaoId[];
  reino: number;
  /** Multiplicador de vida e ataque (bestas grandes > 1). */
  forca: number;
  tecnicas: string[];
  besta: boolean;
  /** Nome feminino ("a cobra", "a besta"), para concordar nas frases do combate. */
  feminino?: boolean;
  /** Derrota contra ele mata (bestas da Fenda), ou só fere e rouba. */
  letal: boolean;
  prata: [number, number];
  cor: number;
  abertura: string;
  vitoria: string;
}

/**
 * Jeito de lutar de cada tipo de inimigo.
 * - carrega: chance de, quando não está exposto, gastar um turno juntando força para um golpe pesado (visível, e uma quebra o desfaz).
 * - reage: chance de decidir o movimento olhando o que você fez no turno anterior (guarda, esquiva e foco repetidos).
 * - le: chance, a cada turno, de perceber a técnica que você escolheu e trocar o próprio movimento (o registro avisa).
 * - ruptura: tem um golpe feito para arrancar a guarda e a esquiva.
 * - furia: abaixo de metade da vida, bate 20% mais forte.
 */
export interface Perfil { carrega: number; reage: number; le: number; ruptura: boolean; furia: boolean }

export const PERFIS: Record<string, Perfil> = {
  fera: { carrega: 0.45, reage: 0.3, le: 0, ruptura: false, furia: false },
  colosso: { carrega: 0.5, reage: 0.5, le: 0, ruptura: false, furia: true },
  lutador: { carrega: 0, reage: 0.5, le: 0.22, ruptura: true, furia: false },
  cavaleiro: { carrega: 0.3, reage: 0.4, le: 0.2, ruptura: true, furia: false },
  mestre: { carrega: 0.25, reage: 0.65, le: 0.35, ruptura: true, furia: true },
};

const PERFIL_DO_MODELO: Record<string, string> = {
  'cobra-canal': 'fera', 'lobo-nevoa': 'fera', 'besta-fenda': 'fera',
  'guardiao-abismo': 'colosso', 'serpente-leito': 'colosso', 'cao-de-cinzas': 'fera', 'verme-galeria': 'colosso',
  'velado-febril': 'mestre', 'agulheira-renegada': 'lutador', 'enguia-lodo': 'fera',
  'batedor-vento': 'cavaleiro', 'cavaleiro-ferro': 'cavaleiro',
  'anciao-renegado': 'mestre', 'sacerdotisa-lua': 'mestre', 'general-vento': 'mestre', 'mestre-agulhas': 'mestre',
  'gong-bi-ryeo': 'mestre', 'filha-da-seda': 'mestre', 'eun-ho': 'mestre',
};

export function perfilDoModelo(m: ModeloInimigo): string {
  if (m.id.startsWith('rival:')) return 'mestre';
  return PERFIL_DO_MODELO[m.id] ?? (m.besta ? 'fera' : 'lutador');
}

export const INIMIGOS: ModeloInimigo[] = [
  { id: 'cobra-canal', nome: 'Cobra dos canais', regioes: ['baixio'], reino: 0, forca: 0.7, tecnicas: ['golpe-direto', 'mordida-lua'], besta: true, feminino: true, letal: false, prata: [0, 2], cor: 0x4f7a3a, abertura: 'Uma cobra grossa como um braço sobe do arrozal, com olhos roxos de Qi selvagem.', vitoria: 'A cobra afunda na lama e não volta.' },
  { id: 'ladrao-dique', nome: 'Ladrão do dique', regioes: ['baixio', 'cais'], reino: 0, forca: 0.9, tecnicas: ['golpe-direto', 'guarda', 'pedrada-suja'], besta: false, letal: false, prata: [3, 8], cor: 0x6b4b3a, abertura: 'Um homem de faca enferrujada pede sua prata "por favor", do jeito que ninguém pede por favor.', vitoria: 'O ladrão foge mancando e deixa cair a bolsa.' },
  { id: 'capanga-mok', nome: 'Capanga do Clã Mok', regioes: ['yeonseong', 'cais'], reino: 1, forca: 1, tecnicas: ['golpe-direto', 'guarda', 'agulha-afogada', 'respirar'], besta: false, letal: false, prata: [8, 16], cor: 0x2f5a46, abertura: 'Um homem de verde-escuro com agulhas entre os dedos acha que você viu demais.', vitoria: 'O capanga cai sobre um monte de cestos. Na manga dele, um frasco vazio com o selo dos Mok.' },
  { id: 'discipulo-arrogante', nome: 'Discípulo arrogante da Lâmina Serena', regioes: ['ohak', 'yeonseong'], reino: 1, forca: 1, tecnicas: ['corte-reto', 'guarda', 'lamina-abre', 'respirar'], besta: false, letal: false, prata: [4, 10], cor: 0x8a8f9c, abertura: 'Um discípulo de túnica cinza diz que gente como você suja a escadaria.', vitoria: 'O discípulo guarda a espada de madeira, vermelho de vergonha.' },
  { id: 'lobo-nevoa', nome: 'Lobo da névoa roxa', regioes: ['bambuzal'], reino: 1, forca: 1.1, tecnicas: ['golpe-direto', 'mordida-lua', 'nevoa-roxa'], besta: true, letal: false, prata: [0, 3], cor: 0x5b4a6e, abertura: 'Um lobo sem pelo, a pele brilhando roxa, sai de entre os bambus.', vitoria: 'O lobo se desfaz em névoa. No chão, só os dentes.' },
  { id: 'rezador-lua', nome: 'Rezador da Lua Afogada', regioes: ['bambuzal'], reino: 2, forca: 1, tecnicas: ['mordida-lua', 'nevoa-roxa', 'agulha-afogada', 'beber-o-rio'], besta: false, letal: false, prata: [10, 20], cor: 0x7b3fa0, abertura: 'Um rezador para de cantar e olha para você como quem olha uma tigela vazia.', vitoria: 'O rezador ri, sangrando: "O rio vai se lembrar de você."' },
  { id: 'batedor-vento', nome: 'Batedor do Sétimo Vento', regioes: ['estepe'], reino: 1, forca: 1, tecnicas: ['estocada-vento', 'galope', 'guarda'], besta: false, letal: false, prata: [6, 14], cor: 0xa0603a, abertura: 'Um batedor desce do cavalo, gira a lança e pergunta de que lado da muralha você nasceu.', vitoria: 'O batedor monta de novo e some no capim alto.' },
  { id: 'cavaleiro-ferro', nome: 'Cavaleiro de ferro', regioes: ['estepe'], reino: 2, forca: 1.2, tecnicas: ['estocada-vento', 'lanca-redemoinho', 'guarda', 'respirar'], besta: false, letal: false, prata: [14, 26], cor: 0x5a4a3a, abertura: 'Um cavaleiro de armadura de escamas bloqueia a trilha. O cavalo dele bufa fumaça.', vitoria: 'O cavaleiro cai do cavalo e, por honra, não levanta mais a lança.' },
  { id: 'besta-fenda', nome: 'Besta da Fenda', regioes: ['margens'], reino: 2, forca: 1.6, tecnicas: ['golpe-direto', 'mordida-lua', 'guarda'], besta: true, feminino: true, letal: true, prata: [10, 30], cor: 0x3d2a40, abertura: 'Garras na borda do abismo. A coisa que sobe tem olhos de brasa e Qi selvagem escorrendo pela boca.', vitoria: 'A besta despenca de volta na Fenda. Entre as escamas que ficaram, há cristais de Qi.' },
  { id: 'guardiao-abismo', nome: 'Guardião do abismo', regioes: ['margens'], reino: 3, forca: 2.3, tecnicas: ['golpe-direto', 'mordida-lua', 'guarda', 'rio-ao-ceu'], besta: true, letal: true, prata: [30, 60], cor: 0x1f1530, abertura: 'A ponte de corda treme. Uma silhueta do tamanho de uma casa sobe pelas raízes, devagar, como quem tem certeza.', vitoria: 'O guardião cai sem um som. Por um instante, o brilho da Fenda diminui.' },
  { id: 'monge-errante', nome: 'Monge errante', regioes: ['lamparina', 'ohak'], reino: 2, forca: 1, tecnicas: ['palma-fria', 'monge-imovel', 'sopro-lamparina'], besta: false, letal: false, prata: [2, 6], cor: 0xc9a227, abertura: 'Um monge de olhos fechados pede uma luta "só para aquecer as mãos".', vitoria: 'O monge abre os olhos, sorri e agradece a lição.' },
  { id: 'anciao-renegado', nome: 'Ancião renegado da Lâmina', regioes: ['ohak', 'yeonseong'], reino: 3, forca: 1.3, tecnicas: ['corte-reto', 'lamina-abre', 'mil-degraus', 'serenidade', 'guarda'], besta: false, letal: false, prata: [30, 60], cor: 0x50545e, abertura: 'Um velho de túnica cinza rasgada, expulso da Lâmina Serena por vender técnicas, quer saber quanto vale a sua.', vitoria: 'O ancião embainha a espada e deixa um manual rasgado no chão, como quem paga uma dívida.' },
  { id: 'sacerdotisa-lua', nome: 'Sacerdotisa da Lua Afogada', regioes: ['bambuzal'], reino: 3, forca: 1.1, tecnicas: ['mordida-lua', 'nevoa-roxa', 'agulha-afogada', 'mare-alta', 'beber-o-rio'], besta: false, feminino: true, letal: false, prata: [25, 50], cor: 0x5a2a7a, abertura: 'Uma sacerdotisa de olhos roxos para de cantar. "O rio pediu você", ela diz, e a névoa fecha o caminho.', vitoria: 'A sacerdotisa some na névoa, rindo baixo. A tigela de prata dela fica para trás, vazia.' },
  { id: 'general-vento', nome: 'General do Sétimo Vento', regioes: ['estepe'], reino: 4, forca: 1.2, tecnicas: ['estocada-vento', 'lanca-redemoinho', 'vento-norte', 'galope', 'guarda'], besta: false, letal: false, prata: [50, 90], cor: 0x6a3a22, abertura: 'Um general de barba trançada desmonta devagar. "O khan diz que você anda forte demais para ninguém pôr você à prova."', vitoria: 'O general crava a lança no chão e faz uma reverência de cavaleiro: o maior elogio da estepe.' },
  { id: 'mestre-agulhas', nome: 'Mestre das Agulhas dos Mok', regioes: ['yeonseong', 'cais'], reino: 4, forca: 1.1, tecnicas: ['agulha-afogada', 'golpe-roubado', 'rasteira', 'nevoa-roxa', 'guarda'], besta: false, letal: false, prata: [60, 110], cor: 0x1f4a3a, abertura: 'Um homem de luvas verdes sai das sombras do armazém. O Clã Mok paga bem para saber do que você é capaz.', vitoria: 'As agulhas caem no chão como chuva. O homem some antes de você ver o rosto dele.' },
  { id: 'saqueador-ruinas', nome: 'Saqueador das ruínas', regioes: ['seoha'], reino: 1, forca: 1, tecnicas: ['golpe-direto', 'rasteira', 'pedrada-suja', 'guarda'], besta: false, letal: false, prata: [6, 14], cor: 0x6a5a48, abertura: 'Um homem com um pano no nariz e um pé de cabra na mão diz que esta rua já tem dono.', vitoria: 'O saqueador larga o pé de cabra e some por uma janela sem caixilho.' },
  { id: 'cao-de-cinzas', nome: 'Cão de cinzas', regioes: ['seoha'], reino: 1, forca: 1.05, tecnicas: ['golpe-direto', 'mordida-lua'], besta: true, letal: false, prata: [0, 2], cor: 0x7a7468, abertura: 'Um cão magro, cinza da cabeça ao rabo, sai de uma casa sem porta. Ele não late; só mostra os dentes.', vitoria: 'O cão recua para dentro da casa vazia e não sai mais.' },
  { id: 'velado-febril', nome: 'Velado febril', regioes: ['seoha'], reino: 2, forca: 1.1, tecnicas: ['palma-fria', 'nevoa-roxa', 'reunir-furia', 'guarda'], besta: false, letal: false, prata: [8, 18], cor: 0x4a4a3e, abertura: 'Uma figura de rosto enrolado em panos treme dos pés à cabeça. A febre de Qi tomou conta dela, e ela não vê mais quem você é.', vitoria: 'O Velado cai de joelhos e, por um instante, a febre larga. "Desculpe", diz uma voz por trás dos panos.' },
  { id: 'capataz-mina', nome: 'Capataz das minas', regioes: ['cheolsan'], reino: 1, forca: 1.05, tecnicas: ['golpe-direto', 'investida-brutal', 'guarda'], besta: false, letal: false, prata: [8, 16], cor: 0x4a3a30, abertura: 'Um capataz de braços pretos de fuligem quer saber a quem você deve e por que não está lá embaixo.', vitoria: 'O capataz senta numa pilha de minério e esfrega o queixo. "Ninguém precisa saber disso."' },
  { id: 'verme-galeria', nome: 'Verme da galeria', regioes: ['cheolsan'], reino: 2, forca: 1.4, tecnicas: ['golpe-direto', 'mordida-lua', 'guarda'], besta: true, letal: true, prata: [6, 20], cor: 0x3a2a28, abertura: 'A parede da galeria se mexe. Um verme da grossura de um barril, com a pele cheia de limalha de ferro, desce do teto.', vitoria: 'O verme se enrola e para de mexer. Da barriga dele escorre limalha e prata de algum mineiro que não teve a mesma sorte.' },
  { id: 'ladra-de-oferendas', nome: 'Ladra de oferendas', regioes: ['agulhas'], reino: 0, forca: 1, tecnicas: ['golpe-direto', 'rasteira', 'pedrada-suja', 'guarda'], besta: false, feminino: true, letal: false, prata: [3, 9], cor: 0x5a6a62, abertura: 'Uma moça de pés descalços enche a saia com as moedas deixadas ao pé das agulhas de pedra. Quando vê você olhando, amarra a saia na cintura e fecha os punhos.', vitoria: 'A ladra devolve as moedas ao pé da agulha, uma por uma, olhando para você a cada moeda.' },
  { id: 'enguia-lodo', nome: 'Enguia de lodo', regioes: ['agulhas'], reino: 1, forca: 1.05, tecnicas: ['golpe-direto', 'mordida-lua', 'guarda'], besta: true, feminino: true, letal: false, prata: [0, 3], cor: 0x3a4a3a, abertura: 'A água parada da margem se abre e uma enguia da grossura de um braço sobe pelo lodo, com a boca cheia de dentes finos como agulha.', vitoria: 'A enguia afunda de volta no lodo e deixa um rastro de bolhas até o meio do lago.' },
  { id: 'agulheira-renegada', nome: 'Agulheira renegada', regioes: ['agulhas'], reino: 2, forca: 1.5, tecnicas: ['agulha-afogada', 'palma-que-detem', 'golpe-direto', 'rasteira', 'guarda'], besta: false, feminino: true, letal: false, prata: [10, 20], cor: 0x3a5a6a, abertura: 'Uma mulher de mangas amarradas segura três agulhas entre os dedos. Foi expulsa do lago por vender os pontos que fecham meridianos, e quer ver os seus.', vitoria: 'A agulheira recolhe as agulhas do chão uma por uma, sem pressa, e vai embora pela margem.' },
  { id: 'carregador-do-cobrador', nome: 'Carregador do cobrador', regioes: [], reino: 0, forca: 1, tecnicas: ['golpe-direto', 'investida-brutal', 'guarda'], besta: false, letal: false, prata: [2, 5], cor: 0x6a5238, abertura: 'O carregador do cobrador larga o cesto e estala os dedos.', vitoria: 'O carregador senta na lama. O cobrador enrola a corda e vai embora sem a leitoa.' },
  { id: 'brigao-do-cais', nome: 'Brigão do Cais', regioes: [], reino: 0, forca: 1, tecnicas: ['golpe-direto', 'rasteira', 'guarda'], besta: false, letal: false, prata: [2, 6], cor: 0x4a5a6a, abertura: 'Um homem do Cais enrola as mangas até o cotovelo.', vitoria: 'O homem senta numa pilha de cordas, cospe sangue e acena que chega.' },
  { id: 'serpente-leito', nome: 'Serpente do Leito', regioes: ['margens'], reino: 5, forca: 1.8, tecnicas: ['golpe-direto', 'mordida-lua', 'guarda', 'rio-ao-ceu'], besta: true, feminino: true, letal: true, prata: [80, 150], cor: 0x101a2a, abertura: 'A ponte some. No lugar dela, uma serpente da largura de um rio sobe da Fenda, com escamas que brilham como o Leito.', vitoria: 'A serpente afunda devagar no abismo. Por uma noite inteira, a Fenda fica escura.' },
];

/** Gong Bi-ryeo, se voltar para cobrar a denúncia (arco 1). */
export const GONG: ModeloInimigo = {
  id: 'gong-bi-ryeo', nome: 'Gong Bi-ryeo', regioes: [], reino: 3, forca: 1.2,
  tecnicas: ['corte-reto', 'lamina-abre', 'mil-degraus', 'serenidade', 'guarda'], besta: false, feminino: true, letal: false, prata: [0, 0], cor: 0x6b6f78,
  abertura: 'A velha Gong tira a seda cinza da espada. "Seis anos numa cela da Lâmina Serena. Agora quero ver o que você virou."',
  vitoria: 'Gong apoia a espada no chão e ri, cansada. "Pelo menos aprendeu alguma coisa." Ela vai embora mancando.',
};

/** A jovem de Yeonseong que volta para cobrar o saque (arco 4). */
export const FILHA_DA_SEDA: ModeloInimigo = {
  id: 'filha-da-seda', nome: 'A filha da rua da seda', regioes: [], reino: 2, forca: 1.1,
  tecnicas: ['golpe-direto', 'agulha-afogada', 'nevoa-roxa', 'guarda'], besta: false, feminino: true, letal: false, prata: [0, 0], cor: 0x7a2e3a,
  abertura: 'A jovem saca duas agulhas compradas dos Mok. Ela treinou cinco anos para este dia.',
  vitoria: 'A jovem cai de joelhos e chora de raiva, não de dor. Você vai embora sem saber o nome dela.',
};

/** Encontro especial: o rival. */
export const RIVAL: ModeloInimigo = {
  id: 'eun-ho',
  nome: 'Cha Eun-ho',
  regioes: [],
  reino: 0,
  forca: 1.15,
  tecnicas: ['golpe-direto', 'guarda', 'corte-reto', 'lamina-abre', 'respirar'],
  besta: false,
  letal: false,
  prata: [0, 0],
  cor: 0x1c2a4a,
  abertura: 'Cha Eun-ho atravessa a rua devagar. "Chega de corrida no dique. Agora é de verdade."',
  vitoria: 'Eun-ho fica de joelhos, sem ar. Ele não diz nada, mas você sabe que ele vai voltar mais forte.',
};
