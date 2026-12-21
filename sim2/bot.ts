/**
 * Bot que joga vidas inteiras do Murim Quest 2.0: treina, cultiva, abre meridianos,
 * rompe reinos, luta, resolve eventos e entra em seitas. Mede o efeito de cada escolha.
 * Rodar: npm run bot2 -- 300
 */
import { criarPersonagem, type Estado } from '../src2/core/estado';
import { eventoAberto, resolverEvento, sortearEvento } from '../src2/core/eventos';
import { concluirCombate, custoQi, fugir, turno } from '../src2/core/combate';
import { custoMeridiano, escolherTecnica, podeRomper, trilhaDe } from '../src2/core/cultivo';
import { aleatorio, escolher, novoRng } from '../src2/core/rng';
import { acaoAbrirMeridiano, acaoPurificar, acaoRomper, criarLacos, descansar, explorar, idade, pedirEntrada, trabalhar, treinar, viajar } from '../src2/core/tempo';
import { DEFEITOS, ORIGENS, TALENTOS } from '../src2/data/personagem';
import { REGIOES, type RegiaoId } from '../src2/data/regioes';
import { tecnicaPorId } from '../src2/data/tecnicas';
import { fundarSeita, podeFundar } from '../src2/core/tempo';
import { legadoVazio, opcoesHeranca, registrarVida } from '../src2/core/legado';

const vidas = Number(process.argv[2] ?? 300);
const r = novoRng(2026);
type Linha = { idade: number; reino: number; vitorias: number; corr: number };
const grupos = new Map<string, Linha[]>();
const causas = new Map<string, number>();
let eventos = 0, lutas = 0, rompimentos = 0, falhas = 0;
const finais = new Map<string, number>();
let caidas = 0, rivaisReino = 0, codex = 0;
const legado = legadoVazio();
const add = (k: string, l: Linha) => grupos.set(k, [...(grupos.get(k) ?? []), l]);

function lutar(s: Estado): void {
  lutas++;
  for (let i = 0; i < 80 && s.combate && !s.combate.fim; i++) {
    const c = s.combate;
    const j = c.jogador;
    const intencao = tecnicaPorId(c.intencao)!;
    const minhas = j.tecnicas.map((id) => tecnicaPorId(id)!).filter((t) => custoQi(j, t) <= j.qi);
    const exposto = c.inimigo.aberto > 0 || c.inimigo.atordoado;
    const pick = (tipo: string) => minhas.filter((t) => t.tipo === tipo).sort((a, b) => b.dano - a.dano)[0];
    if ((c.letal || c.inimigo.reino > j.reino) && j.vida < j.vidaMax * 0.25) { fugir(s); continue; }
    let t = exposto ? pick('finalizador') ?? pick('golpe') : undefined;
    if (!t && c.intencaoVista && ['golpe', 'finalizador'].includes(intencao.tipo)) t = pick('esquiva') ?? pick('guarda');
    if (!t && c.intencaoVista && intencao.tipo === 'guarda') t = pick('quebra') ?? pick('foco');
    if (!t && j.qi < 6) t = pick('foco');
    if (!t) t = pick('abertura') && aleatorio(r) < 0.5 ? pick('abertura') : pick('golpe');
    turno(s, (t ?? minhas[0]).id);
  }
  concluirCombate(s);
}

function viver(s: Estado): void {
  let passos = 0;
  while (s.vivo && passos++ < 6000) {
    if (s.combate) { lutar(s); continue; }
    if (s.escolhaTecnica) { escolherTecnica(s, escolher(r, s.escolhaTecnica)); continue; }
    const ev = eventoAberto(s);
    if (ev) {
      const livres = ev.opcoes.map((o, i) => ((o.disponivel?.(s) ?? true) ? i : -1)).filter((i) => i >= 0);
      resolverEvento(s, escolher(r, livres));
      eventos++;
      continue;
    }
    if (!podeRomper(s)) {
      const antes = s.reino;
      acaoRomper(s);
      if (s.reino > antes) rompimentos++; else falhas++;
      s.cena = null;
      continue;
    }
    const fechado = s.meridianos.indexOf(0);
    if (fechado >= 0 && s.qi >= custoMeridiano(s) && aleatorio(r) < 0.7) { acaoAbrirMeridiano(s, fechado); continue; }
    if (s.regiao === 'lamparina' && s.corrupcao > 30 && acaoPurificar(s).ok) continue;
    if (!podeFundar(s) && aleatorio(r) < 0.02) { fundarSeita(s); continue; }
    if (!s.seita && aleatorio(r) < 0.05) pedirEntrada(s);
    const x = aleatorio(r);
    if (s.saude < s.saudeMax * 0.4) descansar(s);
    else if (x < 0.2) treinar(s, 'corpo');
    else if (x < 0.45) treinar(s, 'fluxo');
    else if (x < 0.52) treinar(s, 'mente');
    else if (x < 0.62) trabalhar(s);
    else if (x < 0.67) criarLacos(s);
    else if (x < 0.88) explorar(s);
    else {
      const rotas = (Object.keys(REGIOES[s.regiao].rotas) as RegiaoId[]).filter((d) => d !== 'margens' || s.reino >= 2);
      viajar(s, escolher(r, rotas.length ? rotas : (Object.keys(REGIOES[s.regiao].rotas) as RegiaoId[])));
    }
    sortearEvento(s);
  }
}

for (let i = 0; i < vidas; i++) {
  const talentos = [...TALENTOS].sort(() => aleatorio(r) - 0.5).slice(0, 2).map((t) => t.id);
  const ops = opcoesHeranca(legado);
  const s = criarPersonagem({ nome: `Bot${i}`, origem: escolher(r, ORIGENS).id, talentos, defeito: escolher(r, DEFEITOS).id, semente: i + 1, heranca: ops.length ? escolher(r, ops) : undefined });
  viver(s);
  registrarVida(legado, s);
  finais.set(s.final ?? (s.reino < 2 ? 'anônimo' : 'morte comum'), (finais.get(s.final ?? (s.reino < 2 ? 'anônimo' : 'morte comum')) ?? 0) + 1);
  caidas += Object.values(s.mundo.seitas).filter((e) => e.destruida).length;
  rivaisReino += s.mundo.rivais.reduce((a, b) => a + b.reino, 0) / s.mundo.rivais.length;
  const l = { idade: idade(s), reino: s.reino, vitorias: s.vitorias, corr: s.corrupcao };
  add('todas', l);
  add(`origem:${s.origem}`, l);
  for (const t of s.talentos) add(`talento:${t}`, l);
  add(`defeito:${s.defeito}`, l);
  add(`trilha:${trilhaDe(s)}`, l);
  causas.set(s.causa ?? '?', (causas.get(s.causa ?? '?') ?? 0) + 1);
}

const media = (ls: Linha[], k: keyof Linha) => (ls.reduce((a, b) => a + b[k], 0) / ls.length).toFixed(1);
console.log('| grupo | vidas | idade final | reino | vitórias | corrupção |\n|---|---|---|---|---|---|');
for (const [k, ls] of [...grupos].sort()) console.log(`| ${k} | ${ls.length} | ${media(ls, 'idade')} | ${media(ls, 'reino')} | ${media(ls, 'vitorias')} | ${media(ls, 'corr')} |`);
const reinos = [0, 1, 2, 3, 4, 5].map((n) => grupos.get('todas')!.filter((l) => l.reino === n).length);
console.log(`\nReino final: ${reinos.map((v, n) => `${n}: ${v}`).join(' · ')}`);
console.log(`Por vida: ${(eventos / vidas).toFixed(1)} eventos, ${(lutas / vidas).toFixed(1)} lutas, ${(rompimentos / vidas).toFixed(2)} rompimentos (${falhas} falhas no total).`);
console.log(`Causas de morte: ${[...causas].map(([k, v]) => `${k} ${v}`).join(', ')}`);
console.log(`Finais: ${[...finais].map(([k, v]) => `${k} ${v}`).join(', ')}`);
console.log(`Mundo por vida: ${(caidas / vidas).toFixed(2)} seitas caídas, reino médio dos rivais ${(rivaisReino / vidas).toFixed(1)}. Legado após ${vidas} vidas: ${legado.codex.length} páginas do codex, ${legado.conquistas.length} conquistas.`);
