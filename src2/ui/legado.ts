import { CONQUISTAS, descreverHeranca } from '../core/legado';
import { REINOS } from '../core/cultivo';
import { CODEX } from '../data/codex';
import { finalPorId } from '../data/finais';
import { TRILHAS, type TrilhaId } from '../data/tecnicas';
import { barra, esc, type Ctx } from './comum';

type AbaLegado = 'linhagem' | 'codex' | 'conquistas';

/** Tela de Legado: as vidas passadas, o codex do mundo e as conquistas. */
export function telaLegado(ctx: Ctx, app: HTMLElement, voltar: () => void, aba: AbaLegado = 'linhagem'): void {
  const l = ctx.legado;
  let corpo = '';
  if (aba === 'linhagem') {
    corpo = l.vidas.length
      ? `<ol class="linhagem">${l.vidas
          .map(
            (v, i) => `<li><div class="npc"><div><b>${esc(v.nome)}</b>${v.alcunha ? `<div class="dica">${esc(v.alcunha)}</div>` : ''}<div class="dica">${v.idade} anos · ${esc(REINOS[v.reino].nome)} · ${esc(TRILHAS[v.trilha as TrilhaId]?.nome ?? '')}</div></div><span class="humor">${i === 0 ? 'Última vida' : `Ano ${v.anoMorte}`}</span><p class="dica" style="grid-column:1/-1;margin:0">${v.final ? `Final: ${esc(finalPorId(v.final)?.titulo ?? v.final)}` : `Morreu ${esc(v.causa === 'combate' ? 'em combate' : v.causa === 'velhice' ? 'de velhice' : v.causa === 'febre' ? 'de febre de Qi' : v.causa === 'rompimento' ? 'num rompimento' : 'de ferimentos')}`} · ${v.vitorias} vitórias</p></div></li>`,
          )
          .join('')}</ol>`
      : '<p class="dica">Nenhuma vida terminou ainda. Quando a primeira acabar, ela entra aqui, e a próxima pode herdar algo dela.</p>';
  } else if (aba === 'codex') {
    const cats = [...new Set(CODEX.map((c) => c.categoria))];
    corpo = `${barra('Páginas', l.codex.length, CODEX.length, 'postura')}${cats
      .map(
        (cat) => `<h3 style="margin-top:12px">${cat}</h3>${CODEX.filter((c) => c.categoria === cat)
          .map((c) => (l.codex.includes(c.id) ? `<div class="tecnica"><b>${esc(c.titulo)}</b><span></span><p>${esc(c.texto)}</p></div>` : `<div class="tecnica travada"><b>???</b><span></span><p>${esc(c.pista)}</p></div>`))
          .join('')}`,
      )
      .join('')}`;
  } else {
    corpo = `${barra('Conquistas', l.conquistas.length, CONQUISTAS.length, 'qi')}${CONQUISTAS.map(
      (c) => `<div class="tecnica ${l.conquistas.includes(c.id) ? '' : 'travada'}"><b>${l.conquistas.includes(c.id) ? '★ ' : ''}${esc(c.titulo)}</b><span></span><p>${esc(c.texto)}</p></div>`,
    ).join('')}`;
  }
  app.innerHTML = `<div class="rolavel"><section class="tela entra">
    <div class="quadro corte"><h3>Legado</h3><h2>A linhagem de Daeryun</h2><p class="dica">O que fica de uma vida para a outra.</p></div>
    <div class="grade abas3" style="grid-template-columns:repeat(3,1fr)">
      ${(['linhagem', 'codex', 'conquistas'] as AbaLegado[]).map((a) => `<button class="botao ${a === aba ? 'primario' : ''}" data-aba-l="${a}" style="font-size:13px;padding:8px 4px">${a === 'linhagem' ? 'Linhagem' : a === 'codex' ? 'Codex' : 'Conquistas'}</button>`).join('')}
    </div>
    <div class="quadro">${corpo}</div>
    <button class="botao" data-acao="voltar">Voltar</button>
  </section></div>`;
  app.querySelectorAll<HTMLButtonElement>('[data-aba-l]').forEach((b) => b.addEventListener('click', () => telaLegado(ctx, app, voltar, b.dataset.abaL as AbaLegado)));
  app.querySelector('[data-acao="voltar"]')!.addEventListener('click', voltar);
}

export { descreverHeranca };
