import type { Estado } from '../core/estado';
import { nomeDaAlcunha } from '../core/conduta';
import type { Armazem } from '../core/save';
import type { Palco } from '../three/palco';
import type { Legado } from '../core/legado';
import { faseDaIdade, type Fase } from '../data/aparencia';
import { idadeVelhice } from '../core/cultivo';
import { idade } from '../core/tempo';

export interface Ctx {
  estado: Estado | null;
  palco: Palco | null;
  armazem: Armazem;
  /** Último acontecimento mostrado no topo da Jornada. */
  ultimo: string | null;
  aba: 'jornada' | 'cultivo' | 'lacos' | 'diario';
  legado: Legado;
  /** Notícias da região mostradas na chegada ("enquanto você esteve fora"). */
  noticias: string[];
  render(): void;
  salvar(): void;
  salvarLegado(): void;
}

export function esc(t: string): string {
  return t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

// Última largura de cada barra: a tela é redesenhada inteira, então a barra nasce no valor antigo e anda até o novo.
const larguras = new Map<string, number>();
let animarAgendado = false;
function animarBarras(): void {
  if (animarAgendado) return;
  animarAgendado = true;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      animarAgendado = false;
      document.querySelectorAll<HTMLElement>('.barra [data-alvo]').forEach((el) => {
        el.style.width = `${el.dataset.alvo}%`;
        delete el.dataset.alvo;
      });
    }),
  );
}

/** Barra de valor. A parte perdida fica clara por um instante antes de sumir, como nos jogos de luta. */
export function barra(rotulo: string, v: number, max: number, classe: string, chave = `${classe}:${rotulo}`): string {
  const pct = Math.max(0, Math.min(100, (v / Math.max(1, max)) * 100));
  const antes = larguras.get(chave);
  larguras.set(chave, pct);
  const mudou = antes !== undefined && Math.abs(antes - pct) > 0.1;
  if (mudou) animarBarras();
  const ini = mudou ? antes : pct;
  const caiu = mudou && pct < antes;
  const rastro = `<b style="width:${ini}%"${caiu ? ` data-alvo="${pct}"` : ''}></b>`;
  const cheio = `<i style="width:${caiu ? pct : ini}%"${mudou && !caiu ? ` data-alvo="${pct}"` : ''}></i>`;
  return `<div class="barra ${classe}${caiu ? ' perdeu' : ''}${mudou && !caiu ? ' ganhou' : ''}">${rastro}${cheio}<span>${esc(rotulo)} ${Math.round(v)}/${Math.round(max)}</span></div>`;
}

/** Aviso curto que aparece e some (resultado de ação). */
export function aviso(texto: string, tipo: 'normal' | 'bom' | 'ruim' = 'normal'): void {
  const el = document.createElement('div');
  el.className = `aviso ${tipo}`;
  el.textContent = texto;
  // Posiciona depois do próximo desenho: o aviso costuma nascer logo antes de a tela trocar (para uma cena, por exemplo).
  requestAnimationFrame(() => {
    // Numa cena aberta com o texto em cima, o aviso vai para baixo e empilha para cima (no evento sem rolagem o texto fica embaixo, então o aviso fica em cima, sobre o 3D).
    // Nas outras telas, fica logo abaixo do cabeçalho, sem cobrir nome e barras, e empilha para baixo.
    const outros = [...document.querySelectorAll<HTMLElement>('.aviso:not(.sai)')];
    if (document.querySelector('.sobre.escuro:not(.fixa)')) {
      let baixo = 12;
      for (const o of outros) if (o.dataset.baixo) baixo = Math.max(baixo, Number(o.dataset.baixo) + o.offsetHeight + 6);
      el.dataset.baixo = String(baixo);
      el.style.top = 'auto';
      el.style.bottom = `calc(env(safe-area-inset-bottom, 0px) + ${Math.round(baixo)}px)`;
    } else {
      const hud = document.querySelector('.hud, .luta-topo')?.getBoundingClientRect();
      document.body.appendChild(el);
      // Sem cabeçalho, a base é o topo do CSS, que já respeita o entalhe da tela.
      const base = hud ? hud.bottom + 8 : parseFloat(getComputedStyle(el).top) || 8;
      let topo = base;
      // offsetHeight ignora a escala da animação de entrada, que encolhe o aviso anterior por um instante.
      for (const o of outros) if (!o.dataset.baixo) topo = Math.max(topo, parseFloat(o.style.top) + o.offsetHeight + 6);
      if (topo > window.innerHeight * 0.6) topo = base;
      el.style.top = `${Math.round(topo)}px`;
    }
    if (!el.isConnected) document.body.appendChild(el);
    // Os tempos contam daqui: com o app em segundo plano o quadro atrasa, e o aviso não pode ficar preso na tela.
    setTimeout(() => el.classList.add('sai'), 2600);
    setTimeout(() => el.remove(), 3100);
  });
}

export function tremer(forte = false): void {
  const app = document.getElementById('app')!;
  app.classList.remove('tremor', 'tremor-forte');
  void app.offsetWidth;
  app.classList.add(forte ? 'tremor-forte' : 'tremor');
}

export const pct = (x: number) => `${Math.round(x * 100)}%`;

/** Janela fixa onde o 3D do personagem aparece, sem texto por cima (o palco se encaixa nela). */
export const janela3d = (rotulo: string) => `<div class="janela-3d" aria-hidden="true"><span class="rotulo">${esc(rotulo)}</span></div>`;

/** Depois de uma ação, ignora toques por um instante: evita que um toque duplo caia na tela seguinte. */
export function travarToques(ms = 350): void {
  const app = document.getElementById('app')!;
  app.style.pointerEvents = 'none';
  setTimeout(() => (app.style.pointerEvents = ''), ms);
}

/** Avisa que o mundo passou a chamar o jogador por outro nome. */
export function avisarAlcunha(s: Estado): void {
  const nome = nomeDaAlcunha(s);
  aviso(nome ? `Agora chamam você de ${nome}.` : 'Já não chamam você por nenhum nome.', 'bom');
}

/** Fase do corpo do personagem pela idade (o 3D muda de criança a idoso). */
export const faseDoJogador = (s: Estado): Fase => faseDaIdade(idade(s), idadeVelhice(s));
