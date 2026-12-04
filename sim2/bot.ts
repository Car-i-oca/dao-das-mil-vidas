/**
 * Bot que joga vidas inteiras do Murim Quest 2.0 e mede o efeito de cada origem, talento e defeito.
 * Rodar: npm run bot2 -- 300
 */
import { criarPersonagem, type Estado } from '../src2/core/estado';
import { eventoAberto, resolverEvento, sortearEvento } from '../src2/core/eventos';
import { aleatorio, escolher, novoRng } from '../src2/core/rng';
import { criarLacos, pedirEntrada, descansar, explorar, idade, trabalhar, treinar, viajar } from '../src2/core/tempo';
import { DEFEITOS, ORIGENS, TALENTOS } from '../src2/data/personagem';
import { REGIOES, type RegiaoId } from '../src2/data/regioes';

const vidas = Number(process.argv[2] ?? 300);
const r = novoRng(2026);
let eventos = 0;
const seitas = new Map<string, number>();
type Linha = { idade: number; poder: number; prata: number; corr: number };
const porChave = new Map<string, Linha[]>();
const add = (k: string, l: Linha) => porChave.set(k, [...(porChave.get(k) ?? []), l]);

function jogar(s: Estado): void {
  let passos = 0;
  while (s.vivo && passos++ < 5000) {
    const ev = eventoAberto(s);
    if (ev) {
      const livres = ev.opcoes.map((o, i) => ((o.disponivel?.(s) ?? true) ? i : -1)).filter((i) => i >= 0);
      resolverEvento(s, escolher(r, livres));
      eventos++;
      continue;
    }
    if (!s.seita && aleatorio(r) < 0.05) pedirEntrada(s);
    const x = aleatorio(r);
    if (s.saude < s.saudeMax * 0.4) descansar(s);
    else if (x < 0.3) treinar(s, 'corpo');
    else if (x < 0.5) treinar(s, 'fluxo');
    else if (x < 0.6) treinar(s, 'mente');
    else if (x < 0.68) trabalhar(s);
    else if (x < 0.75) criarLacos(s);
    else if (x < 0.9) explorar(s);
    else viajar(s, escolher(r, Object.keys(REGIOES[s.regiao].rotas) as RegiaoId[]));
    sortearEvento(s);
  }
}

for (let i = 0; i < vidas; i++) {
  const talentos = [...TALENTOS].sort(() => aleatorio(r) - 0.5).slice(0, 2).map((t) => t.id);
  const s = criarPersonagem({ nome: `Bot${i}`, origem: escolher(r, ORIGENS).id, talentos, defeito: escolher(r, DEFEITOS).id, semente: i + 1 });
  jogar(s);
  const l = { idade: idade(s), poder: s.atributos.corpo + s.atributos.fluxo + s.atributos.mente, prata: s.prata, corr: s.corrupcao };
  add('todas', l);
  seitas.set(s.seita ?? 'nenhuma', (seitas.get(s.seita ?? 'nenhuma') ?? 0) + 1);
  add(`origem:${s.origem}`, l);
  for (const t of s.talentos) add(`talento:${t}`, l);
  add(`defeito:${s.defeito}`, l);
}

const media = (ls: Linha[], k: keyof Linha) => (ls.reduce((a, b) => a + b[k], 0) / ls.length).toFixed(1);
console.log(`| grupo | vidas | idade final | poder | prata | corrupção |\n|---|---|---|---|---|---|`);
for (const [k, ls] of [...porChave].sort()) console.log(`| ${k} | ${ls.length} | ${media(ls, 'idade')} | ${media(ls, 'poder')} | ${media(ls, 'prata')} | ${media(ls, 'corr')} |`);
console.log(`\nEventos resolvidos: ${(eventos / vidas).toFixed(1)} por vida. Seitas: ${[...seitas].map(([k, v]) => `${k} ${v}`).join(', ')}`);
