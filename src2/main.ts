import './ui/estilo.css';
import { som } from './audio/som';
import { atualizarTecnicas, REINOS } from './core/cultivo';
import { eventoAberto } from './core/eventos';
import { CHAVE_LEGADO, CONQUISTAS, lerLegado, registrarVida } from './core/legado';
import { apagar, carregar, salvar, type Armazem } from './core/save';
import { CAUSA, dataComPreposicao, idade } from './core/tempo';
import { epilogo, epitafioAnonimo, finalPorId } from './data/finais';
import { REGIOES } from './data/regioes';
import { cenaEscolhaTecnica, cenaEvento, cenaRompimento } from './ui/cenas';
import { telaCombate } from './ui/combate';
import { esc, type Ctx } from './ui/comum';
import { telaCriacao } from './ui/criacao';
import { telaJogo } from './ui/jogo';
import { telaLegado } from './ui/legado';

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
  legado: lerLegado((() => {
    try {
      return armazem.getItem(CHAVE_LEGADO);
    } catch {
      return null;
    }
  })()),
  noticias: [],
  salvar() {
    if (ctx.estado) salvar(armazem, ctx.estado);
  },
  salvarLegado() {
    try {
      armazem.setItem(CHAVE_LEGADO, JSON.stringify(ctx.legado));
    } catch {
      /* sem espaço: o legado fica só nesta sessão */
    }
  },
  render,
};
som.configurar(ctx.legado.musica, ctx.legado.efeitos);
// O áudio só pode começar depois de um toque do jogador.
document.addEventListener('pointerdown', () => som.iniciar(), { once: false, passive: true });
document.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('button')) som.efeito('clique');
});

// A cena 3D carrega depois da primeira tela, para não atrasar a abertura.
import('./three/palco')
  .then(({ criarPalco }) => {
    ctx.palco = criarPalco(document.getElementById('palco')!);
    const mock = /[?&]mock=([a-z-]+)/.exec(location.search)?.[1];
    if (mock) {
      void import('./ui/mock').then(({ mostrarMock }) => mostrarMock(ctx, app, mock));
      return;
    }
    render();
  })
  .catch(() => {
    document.getElementById('palco')!.style.background = 'linear-gradient(#bcd3d6, #5d7a4a)';
  });

function novaVida(): void {
  naTitulo = false;
  telaCriacao(ctx, app, telaTitulo);
}

function telaTitulo(): void {
  naTitulo = true;
  ctx.palco?.definirModo('titulo');
  ctx.palco?.definirRegiao(REGIOES.baixio);
  som.musica('titulo');
  const save = carregar(armazem);
  const l = ctx.legado;
  // Uma vida que terminou com o app fechado ainda precisa entrar no legado.
  if (save && !save.vivo && !save.marcas.includes('registrada-no-legado')) {
    ctx.estado = save;
    naTitulo = false;
    save.cena = null;
    save.combate = null;
    telaFim();
    return;
  }
  app.innerHTML = `
    <div class="rolavel"><section class="tela titulo entra">
      <div class="logo"><h1>MURIM QUEST</h1><div class="selo">2.0 · TESTE</div><p>As Terras da Fenda</p></div>
      <div class="acoes">
        ${save && save.vivo ? `<button class="botao primario" data-acao="continuar">Continuar<small>${esc(save.nome)}, ${idade(save)} anos · ${esc(REINOS[save.reino].nome)}</small></button>` : ''}
        <button class="botao ${save && save.vivo ? '' : 'primario'}" data-acao="nova">Nova vida${l.vidas.length ? `<small>${l.vidas.length} vida${l.vidas.length > 1 ? 's' : ''} na linhagem</small>` : ''}</button>
        <button class="botao" data-acao="legado">Legado<small>${l.codex.length} páginas do codex · ${l.conquistas.length} de ${CONQUISTAS.length} conquistas</small></button>
        <div class="grade">
          <button class="botao" data-acao="musica">Música: ${l.musica ? 'ligada' : 'desligada'}</button>
          <button class="botao" data-acao="efeitos">Efeitos: ${l.efeitos ? 'ligados' : 'desligados'}</button>
        </div>
        <p class="rodape">Versão de teste do Renascimento · © 2026 Andre Barbosa Vieira</p>
        <p class="rodape">Modelos 3D: Kay Lousberg (KayKit) e Quaternius, licença CC0</p>
      </div>
    </section></div>`;
  app.querySelector('[data-acao="nova"]')!.addEventListener('click', () => {
    if (save && save.vivo && !confirmarTroca()) return;
    novaVida();
  });
  app.querySelector('[data-acao="continuar"]')?.addEventListener('click', () => {
    ctx.estado = save;
    atualizarTecnicas(save!);
    ctx.ultimo = null;
    naTitulo = false;
    render();
  });
  app.querySelector('[data-acao="legado"]')!.addEventListener('click', () => telaLegado(ctx, app, telaTitulo));
  app.querySelector('[data-acao="musica"]')!.addEventListener('click', () => {
    l.musica = !l.musica;
    som.configurar(l.musica, l.efeitos);
    ctx.salvarLegado();
    telaTitulo();
  });
  app.querySelector('[data-acao="efeitos"]')!.addEventListener('click', () => {
    l.efeitos = !l.efeitos;
    som.configurar(l.musica, l.efeitos);
    ctx.salvarLegado();
    telaTitulo();
  });
}

let confirmando = 0;
/** Começar outra vida apaga a atual: pede um segundo toque para confirmar. */
function confirmarTroca(): boolean {
  if (Date.now() - confirmando < 4000) return true;
  confirmando = Date.now();
  const b = app.querySelector<HTMLButtonElement>('[data-acao="nova"]')!;
  b.innerHTML = 'Toque de novo para abandonar a vida atual<small>Ela não entra no legado</small>';
  return false;
}

function telaFim(): void {
  const s = ctx.estado!;
  ctx.palco?.definirModo('titulo');
  som.musica('silencio');
  const novas = registrarVida(ctx.legado, s);
  ctx.salvarLegado();
  ctx.salvar();
  const fin = s.final ? finalPorId(s.final) : null;
  const anonimo = epitafioAnonimo(s);
  app.innerHTML = `<div class="rolavel"><section class="tela entra">
    <div class="quadro corte"><h3>${fin ? 'Final' : 'Fim da vida'}</h3><h2>${fin ? esc(fin.titulo) : esc(s.nome)}</h2>
      ${fin ? `<p>${esc(fin.texto(s))}</p>` : `<p>${esc(s.nome)} morreu aos ${idade(s)} anos, ${CAUSA[s.causa ?? 'ferimentos']}, ${esc(REGIOES[s.regiao].em)}, ${esc(dataComPreposicao(s))}.</p>${anonimo ? `<p><i>${esc(anonimo)}</i></p>` : ''}`}
    </div>
    <div class="quadro"><h3>O que ficou</h3>
      <p>${esc(s.nome)} chegou ao reino <b>${esc(REINOS[s.reino].nome)}</b>, venceu ${s.vitorias} luta${s.vitorias === 1 ? '' : 's'} e viveu ${s.eventosVistos.length} acontecimento${s.eventosVistos.length === 1 ? '' : 's'} marcante${s.eventosVistos.length === 1 ? '' : 's'}.</p>
      ${epilogo(s).map((l) => `<p>${esc(l)}</p>`).join('')}
    </div>
    ${novas.length ? `<div class="quadro evento"><h3>Conquistas novas</h3>${novas.map((id) => { const c = CONQUISTAS.find((x) => x.id === id)!; return `<p><b>★ ${esc(c.titulo)}</b> · ${esc(c.texto)}</p>`; }).join('')}</div>` : ''}
    <button class="botao primario" data-acao="nova">Nova vida${ctx.legado.vidas.length ? '<small>Escolha o que herdar desta vida</small>' : ''}</button>
    <button class="botao" data-acao="legado">Ver o legado</button>
  </section></div>`;
  app.querySelector('[data-acao="nova"]')!.addEventListener('click', () => {
    apagar(armazem);
    ctx.estado = null;
    novaVida();
  });
  app.querySelector('[data-acao="legado"]')!.addEventListener('click', () => telaLegado(ctx, app, telaFim));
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
