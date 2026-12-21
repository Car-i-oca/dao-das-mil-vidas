/** Gera saves prontos para os prints de interface (Playwright): luta, rompimento, árvore, cultivo. */
import { writeFileSync } from 'node:fs';
import { criarPersonagem } from '../src2/core/estado';
import { atualizarTecnicas, qiMax } from '../src2/core/cultivo';
import { calcularSaudeMax } from '../src2/core/estado';
import { iniciarCombate } from '../src2/core/combate';
import { serializar } from '../src2/core/save';
import { simularAno } from '../src2/core/mundo';
import { EVENTOS } from '../src2/data/eventos';
import { legadoVazio, registrarVida } from '../src2/core/legado';
import { OPCOES_EXTRAS } from '../src2/data/opcoes-extras';
import { eventoPorId } from '../src2/core/eventos';
import { ALCUNHAS } from '../src2/data/conduta';

const base = { nome: 'Wol-ha Bae-seong', origem: 'canais', talentos: ['meridianos-largos', 'lingua-seda'], defeito: 'febre-herdada', semente: 9 };
const avancado = () => {
  const s = criarPersonagem(base);
  s.seita = 'lamina-serena';
  s.reino = 3;
  s.atributos = { corpo: 14, fluxo: 16, mente: 9, presenca: 6 };
  s.meridianos = [1, 1, 1, 1, 1, 1, 1, 1, 2, 0, 0, 0];
  s.npcs = { 'eun-ho': 7, gong: 14, harin: -6, pyo: 2 };
  s.reputacao = { baixio: 12, ohak: 20, yeonseong: 5 };
  s.semana = 48 * 9;
  s.regiao = 'ohak';
  s.diario = ['Primavera do Ano 320 — Rompimento! Núcleo Formado.', 'Inverno do Ano 319 — Entrada na Seita da Lâmina Serena.'];
  atualizarTecnicas(s);
  s.escolhaTecnica = null;
  s.tecnicas.push('mil-degraus');
  s.qi = qiMax(s) - 5;
  s.saudeMax = calcularSaudeMax(s);
  s.saude = s.saudeMax;
  return s;
};
const saves: Record<string, string> = {};
const cult = avancado();
cult.reino = 2;
cult.qi = qiMax(cult);
saves.cultivo = serializar(cult);
const luta = avancado();
luta.regiao = 'margens';
const cLuta = iniciarCombate(luta, 'guardiao-abismo', 3);
cLuta.inimigo.carga = true;
cLuta.inimigo.foco = true;
cLuta.intencao = 'investida-brutal';
cLuta.intencaoVista = true;
cLuta.jogador.vida = cLuta.jogador.vidaMax = 900; // a luta do print não pode matar o personagem
saves.luta = serializar(luta);
const besta = criarPersonagem(base);
iniciarCombate(besta, 'ladrao-dique');
saves.lutaInicio = serializar(besta);
for (const [chave, id] of [['lutaLobo', 'lobo-nevoa'], ['lutaCobra', 'cobra-canal']] as const) {
  const sb = avancado();
  sb.reino = 1;
  iniciarCombate(sb, id);
  saves[chave] = serializar(sb);
}
for (const [chave, seita] of [['trilhaLamina', 'lamina-serena'], ['trilhaPunho', 'lamparina-fria'], ['trilhaLua', 'lua-afogada'], ['trilhaVento', 'setimo-vento'], ['trilhaAndarilho', null]] as const) {
  const st = avancado();
  st.seita = seita;
  iniciarCombate(st, 'cavaleiro-ferro');
  saves[chave] = serializar(st);
}
const arvore = avancado();
arvore.reino = 4;
arvore.escolhaTecnica = ['golpe-sem-retorno', 'selo-da-muralha'];
saves.arvore = serializar(arvore);
const leito = avancado();
leito.reino = 4;
leito.tecnicas.push('golpe-sem-retorno');
leito.marcas.push('tratado-completo');
leito.regiao = 'margens';
leito.eventoPendente = 'chamado-do-leito';
saves.leito = serializar(leito);
// os 8 eventos de texto mais longo (enunciado + opções): conferem se nada vaza da tela
const longos = [...EVENTOS].map((e) => {
  const s0 = avancado();
  if (e.regiao !== 'qualquer') s0.regiao = e.regiao;
  s0.marcas.push('salvou-yoo-seul', 'soltou-o-cativo', 'trabalha-para-harin');
  return { e, tam: e.texto(s0).length + Math.max(...e.opcoes.map((o) => o.texto.length)) * 3 };
}).sort((a, b) => b.tam - a.tam).slice(0, 8);
longos.forEach(({ e }, i) => {
  const s1 = avancado();
  if (e.regiao !== 'qualquer') s1.regiao = e.regiao;
  s1.marcas.push('salvou-yoo-seul', 'soltou-o-cativo', 'trabalha-para-harin');
  s1.eventoPendente = e.id;
  saves['evento' + i] = serializar(s1);
});
// ecos (lote 6): os 3 de texto mais longo; com E2E_ECOS=todos, todos eles
const ecos = EVENTOS.filter((e) => e.id.startsWith('eco-'))
  .map((e) => ({ e, tam: e.texto(avancado()).length + Math.max(...e.opcoes.map((o) => o.texto.length)) * 3 }))
  .sort((a, b) => b.tam - a.tam);
(process.env.E2E_ECOS === 'todos' ? ecos : ecos.slice(0, 3)).forEach(({ e }, i) => {
  const s1 = avancado();
  s1.regiao = e.regiao === 'qualquer' ? 'yeonseong' : e.regiao;
  s1.eventoPendente = e.id;
  saves['eco' + i] = serializar(s1);
});
// alcunha e rostos: aba Laços com o quadro "Como chamam você" e os NPCs das regiões novas
const fama = avancado();
fama.alcunha = ALCUNHAS.reduce((a, b) => (b.titulo.length > a.titulo.length ? b : a)).id;
fama.npcs = { ...fama.npcs, 'jin-sol': 12, 'gi-tae': -4, 'ye-rin': 8, khan: 3, dok: -9 };
saves.alcunha = serializar(fama);
// opções extras (talento, defeito, origem, caminho, alcunha): as 4 cenas com mais texto que mostram duas
const comExtras = [...new Set(OPCOES_EXTRAS.map((x) => x.evento))].map((id) => {
  const s0 = avancado();
  s0.alcunha = fama.alcunha;
  const ev = EVENTOS.find((e) => e.id === id);
  if (ev && ev.regiao !== 'qualquer') s0.regiao = ev.regiao;
  const comp = eventoPorId(id, s0);
  const n = comp ? comp.opcoes.length - (ev?.opcoes.length ?? 0) : 0;
  return { id, s0, n, tam: comp ? comp.texto(s0).length + comp.opcoes.reduce((t, o) => t + o.texto.length, 0) : 0 };
}).filter((x) => x.n > 0).sort((a, b) => b.n - a.n || b.tam - a.tam).slice(0, 4);
comExtras.forEach(({ id, s0 }, i) => {
  s0.eventoPendente = id;
  saves['extra' + i] = serializar(s0);
});
const doze = avancado();
doze.marcas.push('mestre-do-baixio');
doze.mundo.fenda = 60;
doze.eventoPendente = 'discipulos-de-barro';
saves.doze = serializar(doze);
const khan = criarPersonagem({ ...base, origem: 'estepe' });
khan.semana = 48 * 8;
khan.npcs['yeom'] = 3;
khan.eventoPendente = 'tenda-do-khan';
saves.khan = serializar(khan);
const mundoVivo = avancado();
for (let a = 1; a <= 12; a++) simularAno(mundoVivo, 312 + a);
mundoVivo.npcs['ji-hu'] = -5;
mundoVivo.memorias['eun-ho'] = ['perdeu um duelo para você'];
saves.mundo = serializar(mundoVivo);
const l = legadoVazio();
const morto = avancado();
morto.tecnicas.push('corte-reto');
morto.vivo = false;
registrarVida(l, morto);
saves.legado = JSON.stringify(l);
writeFileSync(process.argv[2] ?? 'dist/e2e-saves.json', JSON.stringify(saves));
console.log(Object.keys(saves).join(', '));
