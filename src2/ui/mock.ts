/**
 * Protótipo (só na branch feat/prototipo-manhwa): telas sem rolagem para o Andre avaliar por print.
 * Abre com index.html?mock=jornada | evento | evento-opcoes | personagem. Não mexe em save nenhum.
 */
import { REGIOES } from '../data/regioes';
import { aparenciaDaTrilha, type Fase } from '../data/aparencia';
import type { Ctx } from './comum';

const ic = (d: string) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONES = {
  meditar: '<path d="M12 20c-4 0-8-2-9-6 3 0 6 1 9 4 3-3 6-4 9-4-1 4-5 6-9 6z"/><path d="M12 17c-2-3-2-7 0-11 2 4 2 8 0 11z"/>',
  corpo: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',
  estudar: '<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>',
  trabalhar: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
  explorar: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  lacos: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c1-4 4-6 6-6s5 2 6 6M12 20c1-4 2-6 4-6s5 2 6 6"/>',
  descansar: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  viajar: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
};
const ABAS = `<nav class="abas">
  <button class="aba ativa">${ic('<path d="M3 20l6-14 4 8 3-5 5 11z"/>')}Jornada</button>
  <button class="aba">${ic('<circle cx="12" cy="5" r="3"/><path d="M12 8v6M6 21l6-7 6 7M5 12h14"/>')}Cultivo</button>
  <button class="aba">${ic(ICONES.lacos)}Mundo</button>
  <button class="aba">${ic('<path d="M5 3h12l2 2v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>')}Diário</button>
</nav>`;
const HUD = `<header class="hud mock-hud">
  <div class="linha"><span class="nome">Wol-ha Bae-seong</span><span class="reino">Fluxo Contínuo</span><button class="menu">Menu</button></div>
  <div class="sub"><span>24 anos · 31 de prata · Lâmina Serena</span><span class="data est-primavera">Primavera do Ano 321</span></div>
  <div class="barras"><div class="barra"><i style="width:100%"></i><span>Saúde 106/106</span></div><div class="barra qi"><i style="width:62%"></i><span>Qi 102/164</span></div><div class="barra corr"><i style="width:20%"></i><span>Corr. 20/100</span></div></div>
</header>`;

function jornada(): string {
  const acoes: [keyof typeof ICONES, string, string][] = [
    ['meditar', 'Meditar', '3 sem.'], ['corpo', 'Treinar', '3 sem.'], ['estudar', 'Estudar', '3 sem.'], ['trabalhar', 'Trabalhar', '+12 prata'],
    ['explorar', 'Explorar', 'luta?'], ['lacos', 'Laços', '2 sem.'], ['descansar', 'Descansar', '+saúde'], ['viajar', 'Viajar', 'mapa'],
  ];
  return `<div class="mock-tela">${HUD}
    <div class="janela-3d mock-janela" aria-hidden="true"><span class="rotulo">Montes de Ohak</span></div>
    <section class="mock-baixo">
      <div class="mock-agora"><b>Agora</b><p>Três semanas meditando no pátio de dentro. O Qi sobe devagar, como água no poço. <span class="mais">Diário ▸</span></p></div>
      <div class="mock-grade">${acoes.map(([i, n, d]) => `<button class="mock-acao">${ic(ICONES[i])}<span>${n}</span><small>${d}</small></button>`).join('')}</div>
      <div class="mock-extras"><button>Mercado</button><button>Seita</button><button class="aceso">Romper ●</button></div>
    </section>${ABAS}</div>`;
}

const TEXTO = [
  'Antes do sol, no mirante mais alto de Ohak, você encontra Yeom Sa-hyeon sozinho e sem espada, olhando para o risco de luz da Fenda no horizonte.',
  'O mestre-chefe da sua seita não parece surpreso de ver você ali. "Vejo uma muralha que eu não vou terminar", diz, sem se virar.',
];
function evento(pagina: number): string {
  const ultima = pagina === TEXTO.length - 1;
  return `<div class="mock-tela evento-tela">
    <div class="janela-3d mock-janela" aria-hidden="true"><span class="rotulo">Montes de Ohak</span></div>
    <section class="mock-baixo">
      <div class="quadro evento corte mock-evento"><h3>O mestre-chefe sem espada</h3><div class="balao"><p>${TEXTO[pagina]}</p></div>
        <div class="mock-paginas">${TEXTO.map((_, i) => `<i class="${i === pagina ? 'on' : ''}"></i>`).join('')}</div></div>
      ${ultima
        ? `<div class="mock-opcoes"><button class="botao">Perguntar o que ele vê</button><button class="botao">Pedir uma lição de espada</button><button class="botao">Deixar o mestre-chefe com a Fenda</button></div>`
        : `<button class="botao primario mock-seguir">Continuar ▸</button>`}
    </section></div>`;
}

function personagem(): string {
  return `<div class="mock-tela"><div class="janela-3d mock-janela grande" aria-hidden="true"><span class="rotulo">Traço de manhwa · protótipo</span></div></div>`;
}

export function mostrarMock(ctx: Ctx, app: HTMLElement, qual: string): void {
  const est = document.createElement('style');
  est.textContent = CSS;
  document.head.append(est);
  const palco = ctx.palco;
  const q = new URLSearchParams(location.search);
  const trilha = q.get('trilha') ?? 'lamina';
  const fase = (q.get('fase') ?? 'adulto') as Fase;
  palco?.definirRegiao(REGIOES.ohak, 'Primavera');
  palco?.definirJogador(trilha, 2, 0x9fe6a0, fase);
  palco?.definirModo(qual === 'personagem' || qual === 'meditar' ? 'cultivo' : 'jogo');
  if (qual === 'personagem') palco?.dePe();
  if (qual === 'luta') palco?.arenaIniciar({ ...aparenciaDaTrilha('punho'), adulto: { corpo: 'm', roupa: 'patrulheiro', cabelo: 'raspado', barba: true } });
  (window as unknown as { depurar?: () => string }).depurar = () => palco?.depurar() ?? 'sem palco';
  app.innerHTML = qual === 'evento' ? evento(0) : qual === 'evento-opcoes' ? evento(1) : qual === 'personagem' || qual === 'meditar' || qual === 'luta' ? personagem() : jornada();
}

const CSS = `
.mock-tela { position: absolute; inset: 0; display: flex; flex-direction: column; }
.mock-tela .hud { position: relative; }
.mock-tela .janela-3d.mock-janela { position: relative; top: auto; height: auto; flex: 1 1 auto; min-height: 120px; max-height: 340px; }
.mock-tela .janela-3d.grande { max-height: none; }
.mock-baixo { flex: none; background: var(--tinta-2) var(--grao); padding: 8px 10px 10px; display: flex; flex-direction: column; gap: 8px; }
.mock-tela:not(.evento-tela) .mock-baixo { padding-bottom: calc(var(--barra-abas) + env(safe-area-inset-bottom) + 8px); }
.mock-agora { background: var(--papel) var(--grao); border: 3px solid var(--tinta); box-shadow: var(--sombra); padding: 6px 10px; }
.mock-agora b { font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--sangue); }
.mock-agora p { margin: 2px 0 0; font-size: 14px; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.mock-agora .mais { color: var(--sangue); font-weight: 700; }
.mock-grade { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.mock-acao { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; min-height: 62px; padding: 4px 2px; background: var(--papel) var(--grao); border: 3px solid var(--tinta); box-shadow: 3px 3px 0 var(--tinta); font-weight: 700; font-size: 13px; color: var(--texto); min-width: 0; }
.mock-acao span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@media (max-width: 340px) { .mock-acao { font-size: 11.5px; } }
.mock-acao .ic { width: 22px; height: 22px; }
.mock-acao small { font-size: 10px; font-weight: 600; opacity: .7; }
.mock-extras { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.mock-extras button { min-height: 36px; background: var(--tinta); color: var(--papel); border: 2px solid var(--papel); font-weight: 700; font-size: 13px; }
.mock-extras .aceso { background: var(--qi); color: var(--tinta); border-color: var(--tinta); }
.evento-tela .mock-baixo { padding-bottom: max(10px, env(safe-area-inset-bottom)); }
.mock-evento .balao p { min-height: 5.6em; margin: 0; }
.mock-paginas { display: flex; justify-content: center; gap: 6px; margin-top: 6px; }
.mock-paginas i { width: 8px; height: 8px; border: 2px solid var(--tinta); border-radius: 50%; }
.mock-paginas i.on { background: var(--tinta); }
.mock-opcoes { display: flex; flex-direction: column; gap: 6px; }
.mock-opcoes .botao { min-height: 42px; padding: 6px 10px; font-size: 15px; }
`;
