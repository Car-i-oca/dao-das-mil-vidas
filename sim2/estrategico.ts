/**
 * Bot estratégico: joga como uma pessoa que quer chegar longe. Escolhe seita pelos talentos,
 * cultiva com cuidado, evita as Margens cedo, purifica a corrupção, persegue os arcos da história
 * e luta com leitura do inimigo. Mede ritmo dos reinos, dificuldade das lutas e alcance dos finais.
 * Rodar: npx tsx sim2/estrategico.ts 200
 */
import { criarPersonagem, type Estado } from '../src2/core/estado';
import { sortearNascimento } from '../src2/core/sorteio';
import { eventoAberto, resolverEvento, sortearEvento } from '../src2/core/eventos';
import { concluirCombate, custoQi, fugir, turno } from '../src2/core/combate';
import { chanceRompimento, custoMeridiano, escolherTecnica, podeRomper } from '../src2/core/cultivo';
import { aleatorio, escolher, novoRng } from '../src2/core/rng';
import { comprar, doarSeita, MERCADO } from '../src2/core/tempo';
import { acaoAbrirMeridiano, acaoPurificar, acaoRomper, criarLacos, descansar, explorar, fundarSeita, idade, pedirEntrada, podeFundar, semanasViagem, trabalhar, treinar, viajar } from '../src2/core/tempo';
import { DEFEITOS, ORIGENS, TALENTOS } from '../src2/data/personagem';
import { REGIOES, type RegiaoId } from '../src2/data/regioes';
import { SEITAS } from '../src2/data/seitas';
import { tecnicaPorId } from '../src2/data/tecnicas';

const vidas = Number(process.argv[2] ?? 200);
const r = novoRng(77);
const idadeReino: number[][] = [[], [], [], [], [], []];
const lutasPorDif = new Map<number, { v: number; n: number }>();
const finais = new Map<string, number>();
const porModelo = new Map<string, { v: number; n: number }>();
const idadesMorte: number[] = [];
let saudeFimLuta = 0;
let vitoriasLuta = 0;
const causas = new Map<string, number>();
let prataFinal = 0;
/** Com TRACOS=1, mostra quanto cada talento, defeito e origem muda a vida (reino 4, reino médio, idade na morte). */
const porTraco = new Map<string, { n: number; r4: number; reino: number; morte: number }>();

/** Caminho mais curto (em semanas) até uma região. */
function proximoPasso(s: Estado, alvo: RegiaoId): RegiaoId | null {
  if (s.regiao === alvo) return null;
  const dist = new Map<RegiaoId, number>([[s.regiao, 0]]);
  const prev = new Map<RegiaoId, RegiaoId>();
  const fila: RegiaoId[] = [s.regiao];
  while (fila.length) {
    fila.sort((a, b) => dist.get(a)! - dist.get(b)!);
    const u = fila.shift()!;
    for (const [v, w] of Object.entries(REGIOES[u].rotas) as [RegiaoId, number][]) {
      const d = dist.get(u)! + w;
      if (d < (dist.get(v) ?? Infinity)) {
        dist.set(v, d);
        prev.set(v, u);
        fila.push(v);
      }
    }
  }
  let v = alvo;
  while (prev.get(v) && prev.get(v) !== s.regiao) v = prev.get(v)!;
  return prev.has(alvo) ? v : null;
}

function lutar(s: Estado): void {
  const c0 = s.combate!;
  const dif = c0.inimigo.reino - c0.jogador.reino;
  for (let i = 0; i < 80 && s.combate && !s.combate.fim; i++) {
    const c = s.combate;
    const j = c.jogador;
    const it = tecnicaPorId(c.intencao)!;
    const minhas = j.tecnicas.map((id) => tecnicaPorId(id)!).filter((t) => custoQi(j, t) <= j.qi);
    const pick = (...tipos: string[]) => minhas.filter((t) => tipos.includes(t.tipo)).sort((a, b) => b.dano - a.dano)[0];
    if ((c.letal || dif > 0) && j.vida < j.vidaMax * 0.25) {
      fugir(s);
      continue;
    }
    const exposto = c.inimigo.aberto > 0 || c.inimigo.atordoado;
    // Inimigo juntando força: uma quebra desfaz o preparo; sem ela, guarda ou esquiva.
    let t = c.inimigo.carga ? pick('quebra') ?? pick('esquiva', 'guarda') : undefined;
    if (!t && exposto) t = pick('finalizador', 'golpe');
    if (!t && c.intencaoVista && ['golpe', 'finalizador'].includes(it.tipo)) t = pick('esquiva', 'guarda');
    if (!t && c.intencaoVista && it.tipo === 'guarda') t = pick('quebra', 'foco');
    if (!t && j.qi < 8) t = pick('foco');
    if (!t) t = pick('abertura') ?? pick('golpe');
    turno(s, (t ?? minhas[0]).id);
  }
  const fim = s.combate?.fim;
  const e = lutasPorDif.get(dif) ?? { v: 0, n: 0 };
  if (fim && fim !== 'fuga') {
    e.n++;
    if (fim === 'vitoria') e.v++;
    const chave = c0.modelo.startsWith('rival:') ? 'rival' : c0.modelo;
    const m = porModelo.get(chave) ?? { v: 0, n: 0 };
    m.n++;
    if (fim === 'vitoria') { m.v++; vitoriasLuta++; saudeFimLuta += c0.jogador.vida / c0.jogador.vidaMax; }
    porModelo.set(chave, m);
  }
  lutasPorDif.set(dif, e);
  concluirCombate(s);
}

/** Opção de evento: prefere o que avança arcos e não se arrisca à toa. */
function escolherOpcao(s: Estado): number {
  const ev = eventoAberto(s)!;
  const livres = ev.opcoes.map((o, i) => ((o.disponivel?.(s) ?? true) ? i : -1)).filter((i) => i >= 0);
  if (ev.id === 'chamado-do-leito') return livres.includes(2) ? 2 : livres.includes(0) ? 0 : 1;
  if (ev.id === 'inverno-do-vento') return livres.includes(2) ? 2 : 0;
  if (ev.id === 'assoalho-da-gong') return 0;
  if (ev.id === 'caixa-do-pyo') return 0;
  if (ev.id === 'pedra-escrita') return 0;
  if (ev.id === 'pista-do-tratado') return 0;
  if (ev.id === 'tratado-reunido') return 0;
  if (ev.id === 'segredo-do-abade') return livres.includes(1) ? 1 : 0;
  if (ev.id === 'mergulho-do-tratado') return livres[0];
  if (ev.id === 'cofre-dos-mok') return livres.includes(0) ? 0 : 1;
  if (ev.id === 'harin-no-mercado') return 0;
  if (ev.id.startsWith('rival:')) return (s.npcs[ev.id.slice(6)] ?? 0) < 6 ? 1 : 2;
  return escolher(r, livres);
}

function viver(s: Estado): void {
  const seitaAlvo = s.talentos.includes('meridianos-largos') || s.talentos.includes('sangue-frio') ? 'lamparina-fria' : s.talentos.includes('ossos-ferro') ? 'lamina-serena' : s.origem === 'estepe' ? 'setimo-vento' : escolher(r, ['lamina-serena', 'lamparina-fria', 'lua-afogada']);
  let passos = 0;
  let ultimoReino = 0;
  // De vez em quando o bot sai a passeio por uma região qualquer (sem isso, ele nunca pisava em Seoha nem em Cheolsan).
  let passeio: RegiaoId | null = null;
  while (s.vivo && passos++ < 8000) {
    if (s.reino > ultimoReino) {
      for (let k = ultimoReino + 1; k <= s.reino; k++) idadeReino[k].push(idade(s));
      ultimoReino = s.reino;
    }
    if (s.combate) { lutar(s); continue; }
    if (s.escolhaTecnica) { escolherTecnica(s, s.escolhaTecnica[0]); continue; }
    if (eventoAberto(s)) { resolverEvento(s, escolherOpcao(s)); continue; }
    s.cena = null;
    const ir = (alvo: RegiaoId) => {
      const p = proximoPasso(s, alvo);
      if (p) { viajar(s, p); sortearEvento(s); return true; }
      return false;
    };
    const loja = MERCADO[s.regiao] ?? [];
    if (s.saude < s.saudeMax * 0.5 && loja.includes('remedio') && s.prata >= 15) { comprar(s, 'remedio'); continue; }
    if (s.saude < s.saudeMax * 0.5) { descansar(s); continue; }
    if (loja.includes('manual') && s.prata >= 120 && comprar(s, 'manual').ok) continue;
    if (loja.includes('pilula') && s.prata >= 150 && s.corrupcao < 30 && aleatorio(r) < 0.3) { comprar(s, 'pilula'); continue; }
    if (s.prata >= 300 && doarSeita(s).ok) continue;
    // Sem os 15 de prata do óleo, trabalha para juntar (antes o bot ficava parado na porta do mosteiro).
    if (s.corrupcao > 45) { if (!ir('lamparina') && !acaoPurificar(s).ok) trabalhar(s); continue; }
    if (!podeRomper(s) && chanceRompimento(s) >= (s.reino >= 3 ? 0.4 : 0.3)) { acaoRomper(s); continue; }
    if (!podeFundar(s) && s.reino >= 4 && idade(s) > 70) { fundarSeita(s); continue; }
    const fechado = s.meridianos.indexOf(0);
    if (fechado >= 0 && s.qi >= custoMeridiano(s)) { acaoAbrirMeridiano(s, fechado); continue; }
    if (!s.seita && idade(s) >= 16) {
      const preferida = SEITAS.find((x) => x.id === seitaAlvo)!;
      // Recusado de um jeito que treinar o corpo não resolve: tenta outra seita que aceite agora.
      const outra = SEITAS.find((x) => x.id !== 'setimo-vento' && !x.recusa(s) && !s.mundo.seitas[x.id]?.destruida);
      const alvo = preferida.recusa(s) && Math.floor(s.atributos.corpo) >= 9 && outra ? outra : preferida;
      // A seita pode ter sido destruída pelo mundo: aí a entrada falha e o bot segue a rotina.
      if (s.regiao === alvo.regiao && !alvo.recusa(s) && pedirEntrada(s).ok) continue;
      if (alvo.recusa(s) && Math.floor(s.atributos.corpo) < 9) { treinar(s, 'corpo'); sortearEvento(s); continue; }
      if (ir(alvo.regiao)) continue;
    }
    // Rotina: cultivar na sede, às vezes explorar, viajar atrás da história.
    const sede = SEITAS.find((x) => x.id === s.seita)?.regiao;
    const x = aleatorio(r);
    if (s.reino >= 3 && !s.marcas.includes('fragmento-tratado') && x < 0.1 && ir('margens')) continue;
    if (s.marcas.includes('fragmento-tratado') && !s.marcas.includes('pista-tratado') && x < 0.15 && ir('cais')) continue;
    if (s.marcas.includes('metade-ryu') && !s.marcas.includes('metade-bok') && x < 0.15 && ir('yeonseong')) continue;
    if (s.reino >= 4 && s.marcas.includes('tratado-completo') && x < 0.2 && ir('margens')) continue;
    if (!passeio && (s.seita || idade(s) >= 25) && aleatorio(r) < 0.03) passeio = escolher(r, ['baixio', 'yeonseong', 'ohak', 'lamparina', 'bambuzal', 'estepe', 'cais', 'seoha', 'cheolsan', 'agulhas'] as RegiaoId[]);
    if (passeio) {
      if (s.regiao === passeio) passeio = null;
      else if (ir(passeio)) continue;
      else passeio = null;
    }
    if (sede && s.regiao !== sede && x < 0.3 && ir(sede)) continue;
    if (x < 0.45) treinar(s, 'fluxo');
    else if (x < 0.62) treinar(s, 'corpo');
    else if (x < 0.68) treinar(s, 'mente');
    else if (x < 0.76) trabalhar(s);
    else if (x < 0.82) criarLacos(s);
    else if (s.regiao !== 'margens' || s.reino >= 2) explorar(s);
    else descansar(s);
    sortearEvento(s);
  }
}

for (let i = 0; i < vidas; i++) {
  // Com SORTEIO=1, nasce como na tela de criação "pela sorte" e fica com os dois primeiros dos três talentos.
  const sorte = process.env.SORTEIO ? sortearNascimento(1000 + i, ORIGENS[i % ORIGENS.length].id) : null;
  const talentos = sorte ? sorte.talentos.slice(0, 2) : [...TALENTOS].sort(() => aleatorio(r) - 0.5).slice(0, 2).map((t) => t.id);
  const origem = sorte ? sorte.origem : escolher(r, ORIGENS).id;
  const defeito = sorte ? sorte.defeito : escolher(r, DEFEITOS).id;
  const s = criarPersonagem({ nome: `E${i}`, origem, talentos, defeito, semente: 1000 + i });
  viver(s);
  const f = s.final ?? (s.reino < 2 ? 'anônimo' : 'morte comum');
  finais.set(f, (finais.get(f) ?? 0) + 1);
  idadesMorte.push(idade(s));
  for (const t of [...s.talentos, s.defeito, 'origem:' + s.origem, 'seita:' + (s.seita ?? 'nenhuma')]) {
    const e = porTraco.get(t) ?? { n: 0, r4: 0, reino: 0, morte: 0 };
    e.n++; e.reino += s.reino; e.morte += idade(s); if (s.reino >= 4) e.r4++;
    porTraco.set(t, e);
  }
  causas.set(s.causa ?? 'viva', (causas.get(s.causa ?? 'viva') ?? 0) + 1);
  prataFinal += s.prata;
}
const med = (a: number[]) => (a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '-');
console.log('Idade média ao chegar em cada reino (e % das vidas que chegam):');
for (let k = 1; k <= 5; k++) console.log(`  reino ${k}: ${med(idadeReino[k])} anos (${((idadeReino[k].length / vidas) * 100).toFixed(0)}%)`);
console.log('Vitórias por diferença de reino (inimigo − jogador):');
for (const [d, e] of [...lutasPorDif].sort((a, b) => a[0] - b[0])) if (e.n) console.log(`  ${d >= 0 ? '+' : ''}${d}: ${((e.v / e.n) * 100).toFixed(0)}% de ${e.n} lutas`);
console.log(`Finais: ${[...finais].map(([k, v]) => `${k} ${v}`).join(', ')}`);
console.log(`Causas: ${[...causas].map(([k, v]) => `${k} ${v}`).join(', ')}`);
console.log('Vitórias por inimigo (todas as lutas, por modelo):');
for (const [k, e] of [...porModelo].sort((a, b) => b[1].n - a[1].n)) console.log(`  ${k}: ${((e.v / e.n) * 100).toFixed(0)}% de ${e.n}`);
console.log(`Idade média na morte: ${med(idadesMorte)} anos · saúde média ao vencer uma luta: ${vitoriasLuta ? ((saudeFimLuta / vitoriasLuta) * 100).toFixed(0) : '-'}%`);
console.log(`Prata média no fim: ${(prataFinal / vidas).toFixed(0)}`);
if (process.env.TRACOS) {
  console.log('Por traço (vidas · reino 4 · reino médio no fim · idade na morte):');
  for (const [k, e] of [...porTraco].sort((a, b) => b[1].r4 / b[1].n - a[1].r4 / a[1].n)) console.log(`  ${k}: ${e.n} · ${((e.r4 / e.n) * 100).toFixed(0)}% · ${(e.reino / e.n).toFixed(2)} · ${(e.morte / e.n).toFixed(1)}`);
}
