import { eventoAberto, resolverEvento } from '../core/eventos';
import { escolherTecnica, REINOS, trilhaDe } from '../core/cultivo';
import { tecnicaPorId, TRILHAS } from '../data/tecnicas';
import { REGIOES } from '../data/regioes';
import { avisarAlcunha, esc, janela3d, travarToques, type Ctx } from './comum';
import { som } from '../audio/som';
import { quemNaCena, retrato } from './retrato';

let ultimoEventoSom = '';

const TIPO: Record<string, string> = { golpe: 'Golpe', abertura: 'Abertura', quebra: 'Quebra', finalizador: 'Finalizador', guarda: 'Guarda', esquiva: 'Esquiva', foco: 'Foco' };
export const nomeTipo = (t: string) => TIPO[t] ?? t;

/** Rompimento: barras de cinema, linhas de velocidade, espiral de Qi no 3D, letreiro carimbado. */
export function cenaRompimento(ctx: Ctx, app: HTMLElement): void {
  const s = ctx.estado!;
  const cena = s.cena!;
  const cor = TRILHAS[trilhaDe(s)].cor;
  ctx.palco?.romper(cena.sucesso, cor);
  som.musica('silencio');
  som.efeito(cena.sucesso ? 'rompimento' : 'falha');
  const reino = REINOS[Math.min(cena.reino, REINOS.length - 1)];
  app.innerHTML = `
    <div class="cinema ${cena.sucesso ? '' : 'falha'}">
      <div class="velocidade"></div>
      <div class="letreiro${cena.sucesso ? '' : ' falhou'}">${cena.sucesso ? `<b>${esc(reino.nome)}</b><span>${esc(reino.frase)}</span>` : `<b>O Qi desaba</b><span>${s.vivo ? 'O rompimento falhou. O corpo paga o preço.' : 'O corpo não aguentou.'}</span>`}</div>
    </div>
    <div class="sobre" style="justify-content:flex-end;padding:0 16px max(16px, env(safe-area-inset-bottom))">
      <button class="botao primario" data-acao="continuar" style="max-width:480px;margin:0 auto 14vh;opacity:0;transition:opacity .4s" disabled>Continuar</button>
    </div>`;
  const b = app.querySelector<HTMLButtonElement>('[data-acao="continuar"]')!;
  setTimeout(() => {
    b.disabled = false;
    b.style.opacity = '1';
  }, 3600);
  b.addEventListener('click', () => {
    s.cena = null;
    ctx.palco?.definirModo('jogo');
    ctx.aba = 'cultivo';
    ctx.salvar();
    ctx.render();
  });
}

export function cenaEscolhaTecnica(ctx: Ctx, app: HTMLElement): void {
  const s = ctx.estado!;
  const opcoes = s.escolhaTecnica!.map((id) => tecnicaPorId(id)!);
  app.innerHTML = `<div class="sobre escuro tem-janela">${janela3d(REGIOES[s.regiao].nome)}<div class="rolavel"><section class="tela entra">
    <div class="quadro corte"><h3>A trilha se divide</h3><h2>Escolha uma técnica</h2><p>Só dá para dominar uma das duas nesta vida. A escolha é definitiva.</p></div>
    ${opcoes
      .map(
        (t) => `<button class="botao qi" data-id="${t.id}" style="text-align:left"><span class="etiqueta">${nomeTipo(t.tipo)}</span>${esc(t.nome)}<small>${esc(t.texto)} · ${t.qi} de Qi</small></button>`,
      )
      .join('')}
  </section></div></div>`;
  app.querySelectorAll<HTMLButtonElement>('[data-id]').forEach((b) =>
    b.addEventListener('click', () => {
      escolherTecnica(s, b.dataset.id!);
      ctx.salvar();
      ctx.render();
    }),
  );
}

export function cenaEvento(ctx: Ctx, app: HTMLElement): void {
  const s = ctx.estado!;
  const ev = eventoAberto(s)!;
  if (ultimoEventoSom !== `${ev.id}:${s.semana}`) {
    ultimoEventoSom = `${ev.id}:${s.semana}`;
    som.efeito('evento');
  }
  const textoEv = ev.texto(s);
  const quem = ev.id.startsWith('rival:') ? ev.id.slice(6) : ev.id.startsWith('luto:') ? null : quemNaCena(ev.titulo, textoEv);
  const rosto = quem ? retrato(quem) : '';
  // Sem rolagem: o texto vira páginas que cabem acima das escolhas, e a janela do 3D fica com o resto.
  const opcoes = ev.opcoes
    .map((o, i) => {
      const livre = o.disponivel?.(s) ?? true;
      return `<button class="botao${o.selo ? ' com-selo' : ''}" data-opcao="${i}" ${livre ? '' : 'disabled'}>${o.selo ? `<span class="selo-traco">${esc(o.selo)}</span>` : ''}${esc(o.texto)}${!livre && o.exige ? `<small>Exige ${esc(o.exige)}</small>` : ''}</button>`;
    })
    .join('');
  const balao = (t: string) => `<div class="balao"><p>${esc(t)}</p></div>`;
  app.innerHTML = `<div class="sobre escuro tem-janela fixa">${janela3d(REGIOES[s.regiao].nome)}<section class="painel-evento entra">
    <div class="quadro evento corte"><h3>${esc(ev.titulo)}</h3>${rosto ? `<div class="evento-rosto">${rosto}${balao(textoEv)}</div>` : balao(textoEv)}<div class="paginas"></div></div>
    <div class="opcoes">${opcoes}</div>
  </section></div>`;
  const painel = app.querySelector<HTMLElement>('.painel-evento')!;
  const p = painel.querySelector<HTMLElement>('.balao p')!;
  const caixaOpcoes = painel.querySelector<HTMLElement>('.opcoes')!;
  const alvo = window.innerHeight - Math.min(150, window.innerHeight * 0.22);
  const cabe = () => painel.offsetHeight <= alvo;
  const paginas: string[] = [];
  if (!cabe()) {
    // corta por frases; todas as páginas reservam o espaço das escolhas (que só aparecem na última)
    const frases = textoEv.match(/[^.!?…]+[.!?…]+["”»']?\s*|[^.!?…]+$/g) ?? [textoEv];
    let atual = '';
    for (const f of frases) {
      p.textContent = (atual + f).trim();
      if (atual && !cabe()) {
        paginas.push(atual.trim());
        atual = f;
      } else atual += f;
    }
    if (atual.trim()) paginas.push(atual.trim());
  }
  let pagina = 0;
  const mostrar = () => {
    const ultima = pagina >= paginas.length - 1;
    if (paginas.length) {
      p.textContent = paginas[pagina];
      painel.querySelector('.paginas')!.innerHTML = paginas.map((_, i) => `<i class="${i === pagina ? 'on' : ''}"></i>`).join('');
    }
    caixaOpcoes.innerHTML = ultima ? opcoes : '<button class="botao primario" data-acao="seguir">Continuar ▸</button>';
    caixaOpcoes.querySelector('[data-acao="seguir"]')?.addEventListener('click', () => {
      pagina++;
      mostrar();
    });
    ligarOpcoes();
    document.documentElement.style.setProperty('--painel-h', `${painel.offsetHeight}px`);
  };
  function ligarOpcoes() {
    app.querySelectorAll<HTMLButtonElement>('[data-opcao]').forEach((b) =>
      b.addEventListener('click', () => {
        travarToques();
        const antes = s.alcunha;
        const texto = resolverEvento(s, Number(b.dataset.opcao));
        if (texto === null) return;
        if (s.alcunha !== antes) avisarAlcunha(s);
        ctx.ultimo = texto;
        ctx.aba = 'jornada';
        ctx.salvar();
        ctx.render();
      }),
    );
  }
  mostrar();
}
