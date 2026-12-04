import { FILHA_DA_SEDA, GONG, INIMIGOS, PERFIS, perfilDoModelo, RIVAL, type ModeloInimigo } from '../data/inimigos';
import { RIVAIS } from '../data/rivais';
import { TECNICAS } from '../data/tecnicas';
import { afeicao, lembrar } from './efeitos';
import { oa, ele } from '../data/npcs';
import { tecnicaPorId, type Tecnica, type TrilhaId } from '../data/tecnicas';
import { calcularSaudeMax, type Estado } from './estado';
import { qiMax, trilhaDe } from './cultivo';
import { aleatorio, chance, escolher, inteiro } from './rng';
import { corromper } from './efeitos';

export interface Lutador {
  nome: string;
  reino: number;
  vida: number;
  vidaMax: number;
  qi: number;
  qiMax: number;
  postura: number;
  posturaMax: number;
  ataque: number;
  defesa: number;
  tecnicas: string[];
  trilha: TrilhaId | 'besta';
  veneno: number;
  atordoado: boolean;
  /** Turnos que ainda fica aberto (golpes e finalizadores causam o dobro). */
  aberto: number;
  foco: boolean;
  /** Está juntando força: no próximo turno sai um golpe pesado, a menos que uma quebra o interrompa. */
  carga: boolean;
  cor: number;
  feminino: boolean;
}

export type Lado = 'jogador' | 'inimigo';

export interface Golpe {
  lado: Lado;
  tecnica: string;
  tipo: Tecnica['tipo'];
  dano: number;
  acerto: boolean;
}

export interface Combate {
  modelo: string;
  jogador: Lutador;
  inimigo: Lutador;
  turno: number;
  intencao: string;
  intencaoVista: boolean;
  /** Turnos em que a intenção do inimigo fica sempre visível (Olho da Rua). */
  revela: number;
  log: string[];
  golpes: Golpe[];
  fim: null | 'vitoria' | 'derrota' | 'fuga';
  letal: boolean;
  besta: boolean;
  /** Jeito de lutar do inimigo (chave de PERFIS). */
  perfil: string;
  /** Tipo da última técnica do jogador e quantos turnos seguidos ele repetiu esse tipo. */
  ultimaTipo: string | null;
  repete: number;
  /** Decisões do inimigo desde o último golpe pesado. */
  semPesado: number;
  /** A fúria do inimigo já foi avisada no registro. */
  furia: boolean;
}

/** Completa os campos de um combate salvo por uma versão anterior. */
export function normalizarCombate(c: Combate): Combate {
  const m = modeloPorId(c.modelo);
  c.perfil ??= m ? perfilDoModelo(m) : c.besta ? 'fera' : 'lutador';
  c.ultimaTipo ??= null;
  c.repete ??= 0;
  c.semPesado ??= 0;
  c.furia ??= false;
  c.jogador.carga ??= false;
  c.inimigo.carga ??= false;
  return c;
}

export function modeloPorId(id: string, s?: Estado): ModeloInimigo | undefined {
  if (id.startsWith('rival:')) return modeloDoRival(id.slice(6), s);
  if (id === GONG.id) return GONG;
  if (id === FILHA_DA_SEDA.id) return FILHA_DA_SEDA;
  return id === RIVAL.id ? RIVAL : INIMIGOS.find((m) => m.id === id);
}

/** Um rival luta com as técnicas da trilha dele até o reino que alcançou. */
function modeloDoRival(id: string, s?: Estado): ModeloInimigo | undefined {
  const r = RIVAIS.find((x) => x.id === id);
  if (!r) return undefined;
  const estado = s?.mundo.rivais.find((x) => x.id === id);
  const reino = estado?.reino ?? 0;
  const grupos = new Set<string>();
  const tecnicas = ['golpe-direto', 'guarda', 'respirar'];
  for (const t of TECNICAS) {
    if (t.trilha !== r.trilha || t.reino > reino || t.revela) continue;
    if (t.grupo) {
      if (grupos.has(t.grupo)) continue;
      grupos.add(t.grupo);
    }
    tecnicas.push(t.id);
  }
  const placar = estado ? estado.vitorias - estado.derrotas : 0;
  return {
    id: `rival:${id}`,
    nome: r.nome,
    regioes: [],
    reino,
    forca: 1.4 * r.talento,
    tecnicas,
    besta: false,
    feminino: Boolean(r.feminino),
    letal: false,
    prata: [0, 0],
    cor: r.cor,
    abertura: placar > 0 ? `${r.nome} sorri de canto: "Você me deve uma revanche, lembra?"` : placar < 0 ? `${r.nome} não diz nada. Só ergue a guarda, do jeito que você ensinou da última vez.` : `${r.nome} afasta os pés na largura dos ombros. "Vamos ver."`,
    vitoria: `${r.nome} cai de joelhos, sem ar. Vai se lembrar disso por muito tempo.`,
  };
}

export function lutadorDoJogador(s: Estado): Lutador {
  const a = s.atributos;
  return {
    nome: s.nome,
    reino: s.reino,
    vida: s.saude,
    vidaMax: s.saudeMax,
    qi: s.qi,
    qiMax: qiMax(s),
    postura: 0,
    posturaMax: Math.round(18 + a.corpo * 1.5 + s.reino * 10),
    ataque: 4 + a.corpo + a.fluxo * 0.4 + s.reino * 8,
    defesa: a.corpo * 0.4 + a.fluxo * 0.4 + s.reino * 4,
    tecnicas: [...s.tecnicas],
    trilha: trilhaDe(s),
    veneno: 0,
    atordoado: false,
    aberto: 0,
    foco: false,
    carga: false,
    cor:0x1f2a44,
    feminino: false,
  };
}

/** Quanto os inimigos de cada reino ganham em vida e ataque. As primeiras lutas ficam brandas; do reino 2 em diante a luta pede estratégia. */
const DIFICULDADE_VIDA = [1.15, 1.3, 1.75, 1.75, 1.75, 1.75];
const DIFICULDADE_ATAQUE = [1.15, 1.4, 1.9, 1.9, 1.9, 1.9];

function lutadorDoModelo(m: ModeloInimigo, reino: number): Lutador {
  const vidaMax = Math.round((34 + reino * 50) * m.forca * DIFICULDADE_VIDA[Math.min(reino, 5)]);
  return {
    nome: m.nome,
    reino,
    vida: vidaMax,
    vidaMax,
    qi: 10 + reino * 10,
    qiMax: 20 + reino * 25,
    postura: 0,
    posturaMax: 22 + reino * 12,
    ataque: (8 + reino * 15) * m.forca * DIFICULDADE_ATAQUE[Math.min(reino, 5)],
    defesa: 3 + reino * 6,
    tecnicas: m.tecnicas,
    trilha: m.besta ? 'besta' : 'andarilho',
    veneno: 0,
    atordoado: false,
    aberto: 0,
    foco: false,
    carga: false,
    cor:m.cor,
    feminino: Boolean(m.feminino),
  };
}

export function leitura(s: Estado): number {
  return Math.min(0.95, 0.25 + s.atributos.mente * 0.035 + (trilhaDe(s) === 'andarilho' ? 0.25 : 0));
}

export function custoQi(l: Lutador, t: Tecnica): number {
  return Math.max(0, t.qi - (l.trilha === 'andarilho' && t.qi > 0 ? 1 : 0));
}

/** Escolhe a técnica do inimigo para o turno (a "intenção"). */
function decidirInimigo(c: Combate, s: Estado): void {
  const e = c.inimigo;
  const p = PERFIS[c.perfil] ?? PERFIS.lutador;
  const usaveis = e.tecnicas.map((id) => tecnicaPorId(id)!).filter((t) => custoQi(e, t) <= Math.max(0, e.qi));
  const opcoes = usaveis.length ? usaveis : [tecnicaPorId('golpe-direto')!];
  const pesadoId = c.besta ? 'investida-brutal' : 'golpe-devastador';
  // Juntou força no turno anterior: o golpe pesado vem agora, e dá para ver de longe.
  if (e.carga) {
    c.intencao = pesadoId;
    c.intencaoVista = true;
    c.semPesado = 0;
    return;
  }
  c.semPesado += 1;
  let t = escolher(s.rng, opcoes);
  const exposto = c.jogador.aberto > 0 || c.jogador.atordoado;
  const ruptura = p.ruptura && e.qi >= tecnicaPorId('ruptura')!.qi ? tecnicaPorId('ruptura')! : null;
  const defesas = opcoes.filter((x) => x.tipo === 'guarda' || x.tipo === 'esquiva');
  const forte = opcoes.find((x) => x.tipo === 'finalizador' || x.tipo === 'golpe');
  let decidido = false;
  if (exposto) {
    if (forte) t = forte;
    decidido = true;
  } else if (e.vida < e.vidaMax * 0.3 && defesas.length && chance(s.rng, 0.35)) {
    t = escolher(s.rng, defesas);
    decidido = true;
  }
  // Reage ao que você acabou de fazer: foco pede guarda, defesa pede quebra, repetição pede contra-ataque.
  if (!decidido && c.ultimaTipo && chance(s.rng, p.reage)) {
    const u = c.ultimaTipo;
    const antes = t;
    if ((u === 'guarda' || u === 'esquiva') && ruptura) t = ruptura;
    else if (u === 'guarda' || u === 'esquiva') t = opcoes.find((x) => x.tipo === 'abertura') ?? t;
    else if (u === 'foco' && defesas.length && !c.besta) t = escolher(s.rng, defesas);
    else if (u === 'foco' && forte) t = forte;
    else if (c.repete >= 2 && defesas.length) t = escolher(s.rng, defesas);
    else if (c.repete >= 2 && ruptura) t = ruptura;
    decidido = t !== antes;
  }
  if (!decidido && p.carrega > 0 && c.semPesado >= 2 && chance(s.rng, p.carrega)) {
    t = tecnicaPorId(c.besta ? 'reunir-furia' : 'concentrar-golpe')!;
  }
  c.intencao = t.id;
  c.intencaoVista = c.revela > 0 || chance(s.rng, leitura(s));
}

export function iniciarCombate(s: Estado, modeloId: string, reinoInimigo?: number, abertura?: string): Combate {
  const m = modeloPorId(modeloId, s)!;
  const reino = reinoInimigo ?? m.reino;
  const c: Combate = {
    modelo: m.id,
    jogador: lutadorDoJogador(s),
    inimigo: lutadorDoModelo(m, reino),
    turno: 1,
    intencao: '',
    intencaoVista: false,
    revela: 0,
    log: [abertura ?? m.abertura],
    golpes: [],
    fim: null,
    letal: m.letal,
    besta: m.besta,
    perfil: perfilDoModelo(m),
    ultimaTipo: null,
    repete: 0,
    semPesado: 0,
    furia: false,
  };
  c.jogador.postura = c.jogador.posturaMax;
  c.inimigo.postura = c.inimigo.posturaMax;
  decidirInimigo(c, s);
  s.combate = c;
  return c;
}

/** Sorteia um inimigo da região perto do reino do jogador. */
export function sortearInimigo(s: Estado): { modelo: ModeloInimigo; reino: number } | null {
  const todos = INIMIGOS.filter((m) => m.regioes.includes(s.regiao));
  if (!todos.length) return null;
  // Aparece quem está perto do seu nível: os mais fortes da região só surgem quando você já pode encará-los.
  const perto = todos.filter((m) => m.reino <= s.reino + 1);
  const daqui = perto.length ? perto : [todos.reduce((a, b) => (a.reino <= b.reino ? a : b))];
  const m = escolher(s.rng, daqui);
  // Bestas da Fenda ficam mais fortes conforme o reino do jogador sobe, mas nunca abaixo do próprio nível.
  const reino = m.regioes.includes('margens') && m.id !== 'serpente-leito' ? Math.max(m.reino, s.reino + inteiro(s.rng, -1, 0)) : m.reino;
  return { modelo: m, reino };
}

const FRASES_ACERTO = ['acerta em cheio', 'entra pela guarda', 'encontra a carne', 'estala nas costelas'];
const FRASES_PESADO = ['desaba com todo o peso', 'arrasta tudo à frente', 'cai como uma pedra de moinho'];
const FRASES_PERCEBE = ['percebe o que você vai fazer e muda de movimento', 'lê o seu ombro e troca o golpe', 'desconfia do seu passo e muda de plano'];

function aplicarAtaque(c: Combate, s: Estado, lado: Lado, t: Tecnica, defesaAtiva: Tecnica | null): void {
  const a = lado === 'jogador' ? c.jogador : c.inimigo;
  const d = lado === 'jogador' ? c.inimigo : c.jogador;
  const quem = lado === 'jogador' ? 'Você' : a.nome;
  // Esquiva vence tudo menos quebra.
  if (defesaAtiva?.tipo === 'esquiva' && t.tipo !== 'quebra') {
    a.aberto = 2;
    a.carga = false;
    a.foco = false;
    c.log.push(`${quem} usa ${t.nome}, mas só acerta o ar. ${lado === 'jogador' ? 'Você fica exposto' : `${a.nome} fica ${a.feminino ? 'exposta' : 'exposto'}`}.`);
    c.golpes.push({ lado, tecnica: t.id, tipo: t.tipo, dano: 0, acerto: false });
    return;
  }
  let dano = a.ataque * t.dano * (0.85 + aleatorio(s.rng) * 0.3);
  dano *= Math.max(0.25, Math.min(4, 1.25 ** (a.reino - d.reino)));
  if (a.foco) dano *= 1.5;
  if (lado === 'inimigo' && c.furia) dano *= 1.2;
  if (a.trilha === 'lamina' && t.tipo === 'golpe') dano *= 1.15;
  if (a.trilha === 'vento' && c.turno === 1 && lado === 'jogador') dano *= 1.5;
  const exposto = d.aberto > 0 || d.atordoado;
  if ((t.tipo === 'golpe' || t.tipo === 'finalizador') && exposto) dano *= a.trilha === 'lamina' && t.tipo === 'finalizador' ? 2.5 : 2;
  if (t.tipo === 'finalizador' && !exposto) dano *= 0.5;
  if (t.id === 'lua-que-afoga' && d.veneno > 0) dano *= 2;
  if (d.atordoado) dano *= 1.25;
  let posturaDano = (3 + dano * 0.4) * t.postura;
  if (a.trilha === 'punho') posturaDano *= 1.3;
  if (a.trilha === 'vento' && t.tipo === 'quebra') posturaDano *= 1.3;
  let texto = '';
  if (defesaAtiva?.tipo === 'guarda') {
    if (t.tipo === 'quebra') {
      dano *= 1.2;
      posturaDano *= 1.5;
      texto = ' A guarda quebra!';
    } else {
      dano *= 0.35;
      const contra = 6 * Math.max(1, defesaAtiva.postura);
      a.postura -= contra;
      if (defesaAtiva.dano > 0) a.vida -= Math.round(d.ataque * defesaAtiva.dano * 0.5);
      texto = ' A guarda segura e devolve o impacto.';
    }
  }
  dano = Math.max(1, Math.round(dano - d.defesa * 0.5));
  d.vida -= dano;
  d.postura -= posturaDano;
  if (t.tipo === 'golpe' || t.tipo === 'finalizador') d.aberto = 0;
  if (t.tipo === 'abertura') d.aberto = 2;
  if (t.veneno) d.veneno += t.veneno * (a.trilha === 'lua' ? 2 : 1);
  if (t.atordoa) d.atordoado = true;
  if (t.custoVida) a.vida -= t.custoVida;
  if (t.id === 'apagar-chama') d.qi = 0;
  a.foco = false;
  a.carga = false;
  if (d.carga && (t.tipo === 'quebra' || d.postura <= 0)) {
    d.carga = false;
    d.foco = false;
    d.aberto = Math.max(d.aberto, 2);
    texto += lado === 'jogador' ? ` ${d.nome} perde o preparo do golpe pesado.` : ' Você perde o preparo do golpe.';
  }
  if (d.postura <= 0) {
    d.atordoado = true;
    d.postura = d.posturaMax;
    texto += lado === 'jogador' ? ` ${d.nome} perde a postura e fica ${d.feminino ? 'atordoada' : 'atordoado'}.` : ' Você perde a postura e fica atordoado.';
  }
  c.log.push(`${quem} usa ${t.nome} e ${escolher(s.rng, t.pesado ? FRASES_PESADO : FRASES_ACERTO)}: ${dano} de dano.${texto}`);
  c.golpes.push({ lado, tecnica: t.id, tipo: t.tipo, dano, acerto: true });
}

function aplicarApoio(c: Combate, s: Estado, lado: Lado, t: Tecnica): void {
  const a = lado === 'jogador' ? c.jogador : c.inimigo;
  const quem = lado === 'jogador' ? 'Você' : a.nome;
  if (t.qiGanho) a.qi = Math.min(a.qiMax, a.qi + t.qiGanho);
  if (t.cura) a.vida = Math.min(a.vidaMax, a.vida + Math.round(a.vidaMax * t.cura));
  if (t.tipo === 'foco') a.foco = true;
  if (t.tipo === 'guarda' && a.trilha === 'punho') a.qi = Math.min(a.qiMax, a.qi + 6);
  if (t.corrupcao && lado === 'jogador') corromper(s, t.corrupcao);
  if (t.id === 'lamparina-eterna' && lado === 'jogador') s.corrupcao = Math.max(0, s.corrupcao - 5);
  if (t.id === 'olho-da-rua' && lado === 'jogador') c.revela = 3;
  if (t.revela && lado === 'jogador') c.revela = Math.max(c.revela, t.revela);
  if ((t.id === 'reunir-furia' || t.id === 'concentrar-golpe') && lado === 'inimigo') a.carga = true;
  const verbo = t.verbo ?? (t.tipo === 'guarda' ? 'fecha a guarda' : t.tipo === 'esquiva' ? 'fica leve e escorregadio' : 'respira fundo');
  c.log.push(`${quem} usa ${t.nome} e ${verbo}.`);
  c.golpes.push({ lado, tecnica: t.id, tipo: t.tipo, dano: 0, acerto: true });
}

function agir(c: Combate, s: Estado, lado: Lado, t0: Tecnica, defesaOutro: Tecnica | null): void {
  const a = lado === 'jogador' ? c.jogador : c.inimigo;
  let t = t0;
  if (a.vida <= 0) return;
  if (a.atordoado) {
    a.atordoado = false;
    a.carga = false;
    a.foco = false;
    c.log.push(lado === 'jogador' ? 'Você está atordoado e perde o turno.' : `${a.nome} está ${a.feminino ? 'atordoada' : 'atordoado'} e não reage.`);
    return;
  }
  // Se o Qi acabou entre a escolha e a ação (Apagar a Chama), ou o preparo foi desfeito, sai um golpe simples.
  if (custoQi(a, t) > a.qi || (t.pesado && !a.carga)) t = tecnicaPorId('golpe-direto')!;
  a.qi = Math.max(0, a.qi - custoQi(a, t));
  if (t.tipo === 'guarda' || t.tipo === 'esquiva' || (t.tipo === 'foco' && t.dano === 0)) aplicarApoio(c, s, lado, t);
  else aplicarAtaque(c, s, lado, t, defesaOutro);
}

/** Um turno: o jogador escolhe a técnica; o inimigo faz o que tinha decidido. */
export function turno(s: Estado, tecnicaId: string): string | null {
  const c = s.combate;
  if (!c || c.fim) return null;
  const t = tecnicaPorId(tecnicaId);
  if (!t || !c.jogador.tecnicas.includes(t.id)) return 'Técnica desconhecida.';
  if (custoQi(c.jogador, t) > c.jogador.qi) return 'Qi insuficiente.';
  let ti = tecnicaPorId(c.intencao)!;
  c.golpes = [];
  // Inimigos hábeis às vezes percebem o que você vai fazer e trocam o movimento (nunca no meio de um golpe pesado).
  const p = PERFIS[c.perfil] ?? PERFIS.lutador;
  if (p.le > 0 && !ti.pesado && !c.inimigo.carga && !c.inimigo.atordoado && c.revela <= 0 && !c.intencaoVista && chance(s.rng, p.le)) {
    const ruptura = tecnicaPorId('ruptura')!;
    const guardas = c.inimigo.tecnicas.map((id) => tecnicaPorId(id)!).filter((x) => x.tipo === 'guarda' || x.tipo === 'esquiva');
    let novo: Tecnica | null = null;
    if ((t.tipo === 'guarda' || t.tipo === 'esquiva') && p.ruptura && c.inimigo.qi >= ruptura.qi) novo = ruptura;
    else if (t.tipo === 'foco') novo = tecnicaPorId('golpe-direto')!;
    else if (t.tipo !== 'guarda' && t.tipo !== 'esquiva' && guardas.length) novo = escolher(s.rng, guardas);
    if (novo && novo.id !== ti.id) {
      ti = novo;
      c.intencao = novo.id;
      c.log.push(`${c.inimigo.nome} ${escolher(s.rng, FRASES_PERCEBE)}.`);
    }
  }
  c.repete = c.ultimaTipo === t.tipo ? c.repete + 1 : 1;
  c.ultimaTipo = t.tipo;
  const defJ = c.jogador.atordoado ? null : t.tipo === 'guarda' || t.tipo === 'esquiva' ? t : null;
  const defI = c.inimigo.atordoado ? null : ti.tipo === 'guarda' || ti.tipo === 'esquiva' ? ti : null;
  // Posturas defensivas valem para o turno inteiro; quem defende "age" primeiro.
  const ordem: Lado[] = defI && !defJ ? ['inimigo', 'jogador'] : ['jogador', 'inimigo'];
  for (const lado of ordem) {
    if (lado === 'jogador') agir(c, s, 'jogador', t, defI);
    else agir(c, s, 'inimigo', ti, defJ);
  }
  fimDeTurno(c, s);
  return null;
}

function fimDeTurno(c: Combate, s: Estado): void {
  for (const l of [c.jogador, c.inimigo]) {
    if (l.veneno > 0 && l.vida > 0) {
      l.vida -= l.veneno;
      c.log.push(`O veneno arde em ${l === c.jogador ? 'você' : l.nome}: ${l.veneno} de dano.`);
      l.veneno = Math.floor(l.veneno * 0.7);
    }
    l.qi = Math.min(l.qiMax, l.qi + 3 + (l.trilha === 'lua' ? 2 : 0));
    if (l.aberto > 0) l.aberto -= 1;
  }
  if (c.revela > 0) c.revela -= 1;
  if (!c.furia && (PERFIS[c.perfil]?.furia ?? false) && c.inimigo.vida > 0 && c.inimigo.vida < c.inimigo.vidaMax * 0.5) {
    c.furia = true;
    c.log.push(`${c.inimigo.nome} se enfurece: daqui em diante bate mais forte.`);
  }
  if (c.log.length > 30) c.log.splice(0, c.log.length - 30);
  if (c.inimigo.vida <= 0) return encerrar(c, s, 'vitoria');
  if (c.jogador.vida <= 0) return encerrar(c, s, 'derrota');
  c.turno += 1;
  decidirInimigo(c, s);
}

export function fugir(s: Estado): string | null {
  const c = s.combate;
  if (!c || c.fim) return null;
  const p = 0.4 + (c.jogador.reino - c.inimigo.reino) * 0.15 + (s.talentos.includes('passo-leve') ? 0.2 : 0);
  if (chance(s.rng, Math.max(0.1, Math.min(0.9, p)))) {
    c.log.push('Você recua, finge um golpe e corre. Não olha para trás.');
    encerrar(c, s, 'fuga');
    return null;
  }
  c.golpes = [];
  c.log.push('Você tenta fugir, mas o inimigo corta o caminho.');
  agir(c, s, 'inimigo', tecnicaPorId(c.intencao)!, null);
  fimDeTurno(c, s);
  return null;
}

function encerrar(c: Combate, s: Estado, fim: NonNullable<Combate['fim']>): void {
  c.fim = fim;
  const m = modeloPorId(c.modelo, s)!;
  if (c.modelo.startsWith('rival:') && fim !== 'fuga') {
    const id = c.modelo.slice(6);
    const r = s.mundo.rivais.find((x) => x.id === id);
    if (r) {
      if (fim === 'vitoria') r.derrotas += 1;
      else r.vitorias += 1;
    }
    afeicao(s, id, fim === 'vitoria' ? 1 : -1);
    lembrar(s, id, fim === 'vitoria' ? `${oa(id)} venceu num duelo` : `perdeu para ${ele(id)} num duelo`);
  }
  s.qi = Math.max(0, Math.min(c.jogador.qiMax, c.jogador.qi));
  s.saude = Math.max(0, Math.min(s.saudeMax, c.jogador.vida));
  if (fim === 'vitoria') {
    const prata = inteiro(s.rng, m.prata[0], m.prata[1]);
    s.prata += prata;
    s.vitorias += 1;
    if (!s.marcas.includes(`venceu:${c.modelo}`)) s.marcas.push(`venceu:${c.modelo}`);
    s.atributos.corpo = Math.round((s.atributos.corpo + 0.25) * 100) / 100;
    s.saudeMax = calcularSaudeMax(s);
    if (c.besta) s.qi = Math.min(c.jogador.qiMax, s.qi + 6 + c.inimigo.reino * 6);
    if (s.saude <= 0) s.saude = 1;
    c.log.push(`${m.vitoria}${prata ? ` (+${prata} de prata)` : ''}`);
  } else if (fim === 'derrota') {
    if (c.letal && !chance(s.rng, 0.25)) {
      s.saude = 0;
      s.vivo = false;
      s.causa = 'combate';
      c.log.push(`${m.nome} não deixa ninguém para contar a história.`);
    } else if (c.letal) {
      s.saude = 1;
      corromper(s, 10);
      s.prata = 0;
      c.log.push('Caçadores das Margens arrastam você da borda, mais morto do que vivo. Levam sua prata como pagamento, e o Qi selvagem entrou fundo nas feridas.');
    } else {
      s.saude = 1;
      const perdida = Math.floor(s.prata / 2);
      s.prata -= perdida;
      c.log.push(`Você acorda horas depois, dolorido${perdida ? `, com ${perdida} de prata a menos` : ''}.`);
    }
  }
}

/** Fecha a tela de combate e devolve o resumo. */
export function concluirCombate(s: Estado): string | null {
  const c = s.combate;
  if (!c || !c.fim) return null;
  s.combate = null;
  return c.log[c.log.length - 1];
}
