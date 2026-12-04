import './ui/estilo.css';
import { atualizarTecnicas, REINOS } from './core/cultivo';
import { eventoAberto } from './core/eventos';
import { apagar, carregar, salvar, type Armazem } from './core/save';
import { CAUSA, dataComPreposicao, idade } from './core/tempo';
import { REGIOES } from './data/regioes';
import { cenaEscolhaTecnica, cenaEvento, cenaRompimento } from './ui/cenas';
import { telaCombate } from './ui/combate';
import { esc, type Ctx } from './ui/comum';
import { telaCriacao } from './ui/criacao';
import { telaJogo } from './ui/jogo';

const app = document.getElementById('app')!;
const memoria = new Map<string, string>();
const armazem: Armazem = (() => {
  try {
    const t = '__teste__';
    localStorage.setItem(t, t);
    localStorage.removeItem(t);
    return localStorage;
  } catch {
    return { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => void memoria.set(k, v), removeItem: (k) => void memoria.delete(k) };
  }
})();

let naTitulo = true;
const ctx: Ctx = {
  estado: null,
  palco: null,
  armazem,
  ultimo: null,
  aba: 'jornada',
  salvar() {
    if (ctx.estado) salvar(armazem, ctx.estado);
  },
  render,
};

// A cena 3D carrega depois da primeira tela, para não atrasar a abertura.
import('./three/palco')
  .then(({ criarPalco }) => {
    ctx.palco = criarPalco(document.getElementById('palco')!);
    render();
  })
  .catch(() => {
    document.getElementById('palco')!.style.background = 'linear-gradient(#bcd3d6, #5d7a4a)';
  });

function telaTitulo(): void {
  naTitulo = true;
  ctx.palco?.definirModo('titulo');
  ctx.palco?.definirRegiao(REGIOES.baixio);
  const save = carregar(armazem);
  app.innerHTML = `
    <div class="rolavel"><section class="tela titulo entra">
      <div class="logo"><h1>MURIM QUEST</h1><div class="selo">2.0 · TESTE</div><p>As Terras da Fenda</p></div>
      <div class="acoes">
        ${save && save.vivo ? `<button class="botao primario" data-acao="continuar">Continuar<small>${esc(save.nome)}, ${idade(save)} anos · ${esc(REINOS[save.reino].nome)}</small></button>` : ''}
        <button class="botao ${save && save.vivo ? '' : 'primario'}" data-acao="nova">Nova vida</button>
        <p class="rodape">Versão de teste do Renascimento · © 2026 Andre Barbosa Vieira</p>
      </div>
    </section></div>`;
  app.querySelector('[data-acao="nova"]')!.addEventListener('click', () => {
    naTitulo = false;
    telaCriacao(ctx, app, telaTitulo);
  });
  app.querySelector('[data-acao="continuar"]')?.addEventListener('click', () => {
    ctx.estado = save;
    atualizarTecnicas(save!);
    ctx.ultimo = null;
    naTitulo = false;
    render();
  });
}

function telaFim(): void {
  const s = ctx.estado!;
  ctx.palco?.definirModo('titulo');
  app.innerHTML = `<div class="rolavel"><section class="tela titulo entra">
    <div></div>
    <div class="acoes">
      <div class="quadro corte"><h3>Fim da vida</h3><h2>${esc(s.nome)}</h2>
        <p>Morreu aos ${idade(s)} anos, ${CAUSA[s.causa ?? 'ferimentos']}, ${esc(REGIOES[s.regiao].em)}, ${esc(dataComPreposicao(s))}.</p>
        <p>Chegou ao reino <b>${esc(REINOS[s.reino].nome)}</b>, venceu ${s.vitorias} luta${s.vitorias === 1 ? '' : 's'} e viveu ${s.eventosVistos.length} acontecimentos marcantes.</p>
        <p class="dica">O legado entre vidas chega numa fase futura do Renascimento.</p></div>
      <button class="botao primario" data-acao="nova">Nova vida</button>
    </div>
  </section></div>`;
  app.querySelector('[data-acao="nova"]')!.addEventListener('click', () => {
    apagar(armazem);
    ctx.estado = null;
    naTitulo = false;
    telaCriacao(ctx, app, telaTitulo);
  });
}

function render(): void {
  const s = ctx.estado;
  if (naTitulo || !s) {
    if (naTitulo) telaTitulo();
    return;
  }
  if (s.cena) return cenaRompimento(ctx, app);
  if (s.combate) return telaCombate(ctx, app);
  if (!s.vivo) return telaFim();
  if (s.escolhaTecnica) return cenaEscolhaTecnica(ctx, app);
  if (eventoAberto(s)) return cenaEvento(ctx, app);
  telaJogo(ctx, app, telaTitulo);
}

telaTitulo();
