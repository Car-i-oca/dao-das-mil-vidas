import type { Estado } from '../core/estado';
import { RIVAIS } from './rivais';
import { nomeDaAlcunha } from '../core/conduta';

const NOMES_REINO = ['Corpo Mortal', 'Meridianos Despertos', 'Fluxo Contínuo', 'Núcleo Formado', 'Grande Circulação', 'Retorno ao Vazio'];
const alcancou = (n: number) => (n === 0 ? 'nunca rompeu reino nenhum' : `chegou ao reino ${n}, ${NOMES_REINO[n]},`);

export interface Final {
  id: string;
  titulo: string;
  texto: (s: Estado) => string;
}

const tem = (s: Estado, m: string) => s.marcas.includes(m);

/** O que aconteceu com quem cruzou a vida do jogador. */
export function epilogo(s: Estado): string[] {
  const linhas: string[] = [];
  const eunHo = s.mundo.rivais.find((r) => r.id === 'eun-ho');
  if (eunHo) {
    const a = s.npcs['eun-ho'] ?? 0;
    linhas.push(
      !eunHo.vivo
        ? `Cha Eun-ho morreu ${eunHo.causa ?? ''} antes de você. ${a >= 4 ? 'Você carregou o caixão.' : 'Ninguém contou a você onde foi enterrado.'}`
        : a >= 4
          ? `Cha Eun-ho ${alcancou(eunHo.reino)} e falava de você como a pessoa que chegou mais perto dele.`
          : a <= -4
            ? `Cha Eun-ho ${alcancou(eunHo.reino)} e nunca perdoou você.`
            : `Cha Eun-ho ${alcancou(eunHo.reino).replace(/,$/, '')}. Nunca soube dizer se vocês eram amigos.`,
    );
  }
  if (tem(s, 'denunciou-gong')) linhas.push((s.npcs['gong'] ?? 0) > 0 ? 'A velha Gong morreu no Baixio, vendendo remédios. Deixou para você uma espada embrulhada em seda cinza.' : 'A velha Gong nunca mais foi vista no Baixio.');
  else if (tem(s, 'aluno-gong') || tem(s, 'salvou-gong')) linhas.push('A velha Gong viveu o bastante para ouvir seu nome em histórias de taverna, e sorria quando ouvia.');
  const caidas = Object.entries(s.mundo.seitas).filter(([, e]) => e.destruida).map(([id]) => id);
  if (caidas.length) linhas.push(`Durante a sua vida ${caidas.length === 1 ? 'caiu uma seita' : `caíram ${caidas.length} seitas`}: ${caidas.map((c) => ({ 'lamina-serena': 'a Lâmina Serena', 'lamparina-fria': 'a Lamparina Fria', 'lua-afogada': 'a Lua Afogada', 'setimo-vento': 'o Sétimo Vento', 'cla-mok': 'o Clã Mok' })[c]).join(', ')}.`);
  if (tem(s, 'pacificador')) linhas.push('Por duas gerações, a estepe e Yeonseong não guerrearam. Chamavam isso de "a paz de quem negociou na tenda".');
  if (tem(s, 'saqueou-yeonseong')) linhas.push('Na rua da seda de Yeonseong, ainda dizem seu nome para assustar crianças.');
  if (tem(s, 'familia-ok')) linhas.push('A família Ok batizou três netos com o seu nome.');
  const amigos = RIVAIS.filter((r) => r.id !== 'eun-ho' && (s.npcs[r.id] ?? 0) >= 8).map((r) => r.nome);
  if (amigos.length) linhas.push(`${amigos.join(' e ')} ${amigos.length > 1 ? 'guardaram' : 'guardou'} sua memória como se guarda uma técnica rara.`);
  const alc = nomeDaAlcunha(s);
  if (alc) linhas.push(`Nas tavernas de Daeryun, o nome que ficou foi ${alc}.`);
  linhas.push(`A Fenda tinha ${Math.floor(s.mundo.fenda)}% da largura máxima no fim da sua vida.`);
  return linhas;
}

export const FINAIS: Final[] = [
  {
    id: 'muralha',
    titulo: 'A Muralha',
    texto: () =>
      'Seu Qi sobe como uma parede de luz entre a espada de Ryu e as palmas de Bok, e a rachadura no céu começa a fechar. Os dois mestres, livres depois de trezentos anos, olham para você ao mesmo tempo, e pela primeira vez descansam. A Fenda se fecha sobre o Leito, e você fica dentro dela, como o terceiro pilar da muralha. O Qi selvagem some do reino em um ano; as seitas perdem metade da força, as bestas param de subir, e os cultivadores das gerações seguintes treinam mais devagar e vivem mais. Ninguém sabe exatamente o que aconteceu. Nos Montes de Ohak, gravam seu nome no milésimo degrau.',
  },
  {
    id: 'rio-devolvido',
    titulo: 'O Rio Devolvido',
    texto: (s) =>
      `A água do Leito desce por você como fogo e gelo ao mesmo tempo. Você bebe o rio que caiu, e o Qi selvagem de trezentos anos encontra, enfim, um corpo que o aguenta. Quando você sobe, a Fenda está seca e o céu continua rachado. ${s.corrupcao >= 50 ? 'Seus olhos ficaram roxos. As seitas chamam você de calamidade e se unem pela primeira vez na história, só para ter medo juntas.' : 'O poder é tanto que você mal consegue andar sem rachar o chão.'} Durante mil anos, Daeryun conta a história de quem bebeu o rio. Depende de quem conta se é uma história de terror ou de esperança.`,
  },
  {
    id: 'terceiro-golpe',
    titulo: 'O Terceiro Golpe',
    texto: () =>
      'Os dois mestres piscam ao mesmo tempo. Ryu baixa a espada, Bok fecha as mãos, e a rachadura no céu fica sem ninguém segurando. "Alguém precisa terminar o golpe", diz Ryu. "Para cima, como da primeira vez", completa Bok. Você entende o que eles querem: não matar, mas fechar. Você dá o golpe que não volta, para o céu, e o céu se costura com o seu Qi. Os dois mestres viram poeira sorrindo. Você sobe sem companhia e sem metade da força, e vive o resto da vida sendo a única pessoa que viu o fim do Duelo do Rio.',
  },
  {
    id: 'fundador',
    titulo: 'O Fundador',
    texto: (s) =>
      `Você deixa a Fenda para quem quiser se ocupar dela e compra um vale ${s.regiao === 'estepe' ? 'na beira da estepe' : 'longe das estradas'}. Em dez anos, chegam cem discípulos; em vinte, mil. Sua seita não sela nem abre nada: ensina gente comum a viver mais um pouco. ${s.vitorias >= 20 ? 'Nos primeiros anos, você ainda precisou expulsar à espada dezenas de bandidos e seitas invejosas.' : 'Quase ninguém tentou atacar; o seu nome bastava.'} Quando você morre, deixam a porta do salão principal aberta por um ano inteiro, porque você odiava portas fechadas.`,
  },
];

/** Epitáfio de quem morreu sem chegar longe: só quem lembra é o rival. */
export function epitafioAnonimo(s: Estado): string | null {
  if (s.final || s.reino >= 2) return null;
  const eunHo = s.mundo.rivais.find((r) => r.id === 'eun-ho');
  if (eunHo?.vivo && (s.npcs['eun-ho'] ?? 0) !== 0) return 'O Anônimo. Ninguém escreveu seu nome em lugar nenhum. Anos depois, Cha Eun-ho, já mestre, ainda conta aos discípulos sobre um adversário dos tempos do Baixio que poderia ter sido grande.';
  return 'O Anônimo. A chuva do Baixio apagou seu nome da tábua de madeira em dois verões.';
}

export const finalPorId = (id: string) => FINAIS.find((f) => f.id === id);
