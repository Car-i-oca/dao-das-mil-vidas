import type { Estado } from '../core/estado';
import { nomeDaAlcunha } from '../core/conduta';
import type { Armazem } from '../core/save';
import type { Palco } from '../three/palco';
import type { Legado } from '../core/legado';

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

export function barra(rotulo: string, v: number, max: number, classe: string): string {
  const pct = Math.max(0, Math.min(100, (v / Math.max(1, max)) * 100));
  return `<div class="barra ${classe}"><i style="width:${pct}%"></i><span>${esc(rotulo)} ${Math.round(v)}/${Math.round(max)}</span></div>`;
}

/** Aviso curto que aparece e some (resultado de ação). */
export function aviso(texto: string, tipo: 'normal' | 'bom' | 'ruim' = 'normal'): void {
  const el = document.createElement('div');
  el.className = `aviso ${tipo}`;
  el.textContent = texto;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('sai'), 2600);
  setTimeout(() => el.remove(), 3100);
}

export function tremer(forte = false): void {
  const app = document.getElementById('app')!;
  app.classList.remove('tremor', 'tremor-forte');
  void app.offsetWidth;
  app.classList.add(forte ? 'tremor-forte' : 'tremor');
}

export const pct = (x: number) => `${Math.round(x * 100)}%`;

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
