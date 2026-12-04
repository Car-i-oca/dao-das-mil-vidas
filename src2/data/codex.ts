import type { Estado } from '../core/estado';

export interface EntradaCodex {
  id: string;
  categoria: 'Regiões' | 'Seitas' | 'Pessoas' | 'Bestas' | 'Mistérios';
  titulo: string;
  texto: string;
  /** Como se desbloqueia (mostrado enquanto está trancada). */
  pista: string;
  desbloqueia: (s: Estado) => boolean;
}

const visitou = (s: Estado, r: string) => s.mundo.visitas[r as keyof Estado['mundo']['visitas']] !== undefined;
const tem = (s: Estado, m: string) => s.marcas.includes(m);
const conhece = (s: Estado, n: string) => s.npcs[n] !== undefined;

export const CODEX: EntradaCodex[] = [
  { id: 'r-baixio', categoria: 'Regiões', titulo: 'Baixio das Garças', pista: 'Visite o Baixio.', desbloqueia: (s) => visitou(s, 'baixio'), texto: 'Antes da Fenda, o Baixio era o fundo do Rio Gyeol. Quando o rio caiu na rachadura, sobrou o lodo, e no lodo nasceu arroz. Os moradores dizem que a água ainda se lembra de ser rio e sobe toda vez que a Fenda respira.' },
  { id: 'r-yeonseong', categoria: 'Regiões', titulo: 'Yeonseong, a Cidade Murada', pista: 'Visite Yeonseong.', desbloqueia: (s) => visitou(s, 'yeonseong'), texto: 'A muralha foi erguida no Século da Febre para manter os febris do lado de fora. Hoje mantém os pobres. O Clã Mok cobra pedágio em três dos quatro portões.' },
  { id: 'r-ohak', categoria: 'Regiões', titulo: 'Montes de Ohak', pista: 'Visite Ohak.', desbloqueia: (s) => visitou(s, 'ohak'), texto: 'Mil degraus, cada um com uma frase gravada por um discípulo morto da Lâmina Serena. O último degrau está em branco, esperando alguém que mereça.' },
  { id: 'r-lamparina', categoria: 'Regiões', titulo: 'Mosteiro da Lamparina Fria', pista: 'Visite o mosteiro.', desbloqueia: (s) => visitou(s, 'lamparina'), texto: 'As lamparinas do mosteiro queimam óleo de pinho e não aquecem nada. O frio é de propósito: dizem os monges que o Qi selvagem é preguiçoso no gelo.' },
  { id: 'r-bambuzal', categoria: 'Regiões', titulo: 'Bambuzal Negro', pista: 'Visite o Bambuzal.', desbloqueia: (s) => visitou(s, 'bambuzal'), texto: 'Os bambus ficaram pretos no ano em que o Culto da Lua Afogada derramou a primeira tigela de Qi selvagem nas raízes. A névoa roxa nunca mais saiu.' },
  { id: 'r-estepe', categoria: 'Regiões', titulo: 'Estepe de Ferro', pista: 'Visite a Estepe.', desbloqueia: (s) => visitou(s, 'estepe'), texto: 'As pedras de ímã da estepe puxam as espadas para baixo. Por isso os cavaleiros lutam de lança, e por isso estrangeiros perdem as primeiras lutas sem entender por quê.' },
  { id: 'r-margens', categoria: 'Regiões', titulo: 'Margens da Fenda', pista: 'Visite as Margens.', desbloqueia: (s) => visitou(s, 'margens'), texto: 'Ninguém mora nas Margens; só se fica. Caçadores, desertores e loucos dividem fogueiras sem perguntar nomes, porque amanhã metade não volta.' },
  { id: 'r-cais', categoria: 'Regiões', titulo: 'Cais dos Remadores', pista: 'Visite o Cais.', desbloqueia: (s) => visitou(s, 'cais'), texto: 'O rio que restou foi desviado por mãos humanas, pá por pá, ao longo de dois séculos. Os remadores ainda cantam os nomes de quem morreu cavando.' },
  { id: 's-lamina', categoria: 'Seitas', titulo: 'Seita da Lâmina Serena', pista: 'Entre na seita ou vença um discípulo dela.', desbloqueia: (s) => tem(s, 'membro-lamina-serena') || tem(s, 'venceu:discipulo-arrogante'), texto: 'Fundada por sobreviventes do Século da Febre que juraram nunca beber da Fenda. A Muralha de Espadas, sua técnica final, nunca foi completada: falta sempre um discípulo forte o bastante.' },
  { id: 's-lamparina', categoria: 'Seitas', titulo: 'Mosteiro da Lamparina Fria', pista: 'Entre no mosteiro ou ajude um febril.', desbloqueia: (s) => tem(s, 'membro-lamparina-fria') || tem(s, 'salvou-febril'), texto: 'O mosteiro aceita qualquer um, até inimigos, contanto que deixem as armas no portão. É a única regra que nunca foi quebrada, dizem. Dizem.' },
  { id: 's-lua', categoria: 'Seitas', titulo: 'Culto da Lua Afogada', pista: 'Beba da tigela ou entre no Culto.', desbloqueia: (s) => tem(s, 'bebeu-lua') || tem(s, 'membro-lua-afogada'), texto: 'O Culto acredita que o rio que caiu quer voltar ao céu, e que quem o bebe vira o caminho. Metade dos fiéis enlouquece. A outra metade jura que vale a pena.' },
  { id: 's-vento', categoria: 'Seitas', titulo: 'Cavaleiros do Sétimo Vento', pista: 'Dome um cavalo ou entre na seita.', desbloqueia: (s) => tem(s, 'cavalo') || tem(s, 'membro-setimo-vento'), texto: 'Os seis primeiros ventos são os das estações e dos dois equinócios. O sétimo é o que sopra quando a estepe decide que precisa de terra nova.' },
  { id: 's-mok', categoria: 'Seitas', titulo: 'Clã Mok', pista: 'Ajude ou enfrente Mok Ha-rin.', desbloqueia: (s) => tem(s, 'ajudou-harin') || tem(s, 'segredo-mok') || tem(s, 'inimigo-mok'), texto: 'Os Mok não têm técnica própria: compram as dos outros. A fortuna da família começou com um único frasco de Qi selvagem, vendido a um príncipe moribundo.' },
  { id: 'p-gong', categoria: 'Pessoas', titulo: 'Gong Bi-ryeo', pista: 'Conheça a velha boticária.', desbloqueia: (s) => conhece(s, 'gong'), texto: 'Foi a anciã mais jovem da história da Lâmina Serena, e a primeira expulsa por fazer uma pergunta. A pergunta era: "E se a Fenda não for uma ferida?"' },
  { id: 'p-eun-ho', categoria: 'Pessoas', titulo: 'Cha Eun-ho', pista: 'Cruze o caminho de Eun-ho.', desbloqueia: (s) => conhece(s, 'eun-ho'), texto: 'Ninguém sabe quem eram os pais dele. Ele diz que não importa. Treina com a mão esquerda quando cansa a direita, e com os dentes quando cansa as duas.' },
  { id: 'p-harin', categoria: 'Pessoas', titulo: 'Mok Ha-rin', pista: 'Encontre a herdeira dos Mok.', desbloqueia: (s) => conhece(s, 'harin'), texto: 'Sabe de cor o preço de tudo em Yeonseong, inclusive das pessoas. Ainda não decidiu se isso é uma maldição.' },
  { id: 'p-abade', categoria: 'Pessoas', titulo: 'O Abade Sem Sombra', pista: 'Ganhe a confiança do Abade.', desbloqueia: (s) => conhece(s, 'abade'), texto: 'Ninguém lembra o nome dele. Ele também finge que não lembra.' },
  { id: 'b-fenda', categoria: 'Bestas', titulo: 'Bestas da Fenda', pista: 'Vença uma besta nas Margens.', desbloqueia: (s) => tem(s, 'venceu:besta-fenda'), texto: 'Não nascem: sobem. Os caçadores acham que eram animais comuns que caíram na rachadura e voltaram cheios de Qi selvagem, sem lembrar de que bicho eram.' },
  { id: 'b-guardiao', categoria: 'Bestas', titulo: 'Guardião do Abismo', pista: 'Vença o guardião.', desbloqueia: (s) => tem(s, 'venceu:guardiao-abismo'), texto: 'Há quem diga que os guardiões protegem o Leito Sem Céu. Há quem diga que estão só tentando sair.' },
  { id: 'm-corpos', categoria: 'Mistérios', titulo: 'Onde estão os dois mestres?', pista: 'Reúna as duas metades do Tratado ou desça ao Leito.', desbloqueia: (s) => tem(s, 'tratado-completo') || s.eventosVistos.includes('chamado-do-leito'), texto: 'Ryu Cheon-gak e Bok Hyang-mi nunca morreram. Estão no fundo da Fenda, parados no meio do último golpe, segurando a rachadura do céu.' },
  { id: 'm-abade', categoria: 'Mistérios', titulo: 'Quem é o Abade?', pista: 'Pergunte ao Abade o que ninguém pergunta.', desbloqueia: (s) => tem(s, 'segredo-abade'), texto: 'O último discípulo vivo da Rainha das Sete Agulhas. Bebeu da Fenda há trezentos anos e desde então a luz passa por ele.' },
  { id: 'm-mok', categoria: 'Mistérios', titulo: 'A metade da Rainha', pista: 'Descubra o que o cofre dos Mok guarda.', desbloqueia: (s) => tem(s, 'metade-bok') || tem(s, 'entregou-cofre'), texto: 'A metade do Tratado escrita por Bok Hyang-mi ficou com os mercadores. O fundador do Clã Mok era o carregador que a levou para fora da Fenda.' },
  { id: 'm-fenda', categoria: 'Mistérios', titulo: 'Por que a Fenda cresce?', pista: 'Viva até a Fenda passar de 60%.', desbloqueia: (s) => s.mundo.fenda >= 60, texto: 'A Fenda cresce mais rápido quando o Culto da Lua Afogada está forte. Cada gole de Qi selvagem alarga a porta um fio de cabelo.' },
];
