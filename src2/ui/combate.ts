import { concluirCombate, custoQi, fugir, modeloPorId, turno, type Combate } from '../core/combate';
import { trilhaDe } from '../core/cultivo';
import { tecnicaPorId, TRILHAS } from '../data/tecnicas';
import { aparenciaDaTrilha, type Aparencia } from '../data/aparencia';
import { nomeTipo } from './cenas';
import { barra, esc, faseDoJogador, tremer, type Ctx } from './comum';
import { som } from '../audio/som';

let arenaDe: Combate | null = null;
let animando = false;

const MODELO_BESTA: Record<string, string> = { 'cobra-canal': 'cobra', 'serpente-leito': 'cobra', 'lobo-nevoa': 'lobo', 'besta-fenda': 'lobo', 'guardiao-abismo': 'dragao', 'cao-de-cinzas': 'lobo', 'verme-galeria': 'cobra', 'enguia-lodo': 'cobra' };

/** Modelo dos inimigos humanos que não seguem a trilha das técnicas. */
const MODELO_HUMANO: Record<string, string> = {
  'ladrao-dique': 'ladino', 'capanga-mok': 'encapuzado', 'discipulo-arrogante': 'cavaleiro', 'rezador-lua': 'mago', 'batedor-vento': 'encapuzado',
  'cavaleiro-ferro': 'cavaleiro', 'monge-errante': 'barbaro', 'anciao-renegado': 'cavaleiro', 'sacerdotisa-lua': 'mago', 'general-vento': 'barbaro',
  'mestre-agulhas': 'encapuzado', 'gong-bi-ryeo': 'ladino', 'filha-da-seda': 'encapuzado',
  'saqueador-ruinas': 'ladino', 'velado-febril': 'encapuzado', 'capataz-mina': 'barbaro', 'agulheira-renegada': 'mago', 'ladra-de-oferendas': 'ladino', 'carregador-do-cobrador': 'barbaro', 'brigao-do-cais': 'barbaro',
};

function aparenciaInimigo(c: Combate): Aparencia {
  const m = modeloPorId(c.modelo)!;
  if (m.besta) return { roupa: m.cor, faixa: 0xff5533, cabelo: 0, pele: 0, arma: 'nenhuma', besta: true, escala: Math.min(1.5, 0.8 + m.forca * 0.35), modelo: MODELO_BESTA[m.id] ?? 'lobo' };
  const trilha = m.id === 'eun-ho' ? 'lamina' : (tecnicaPorId(m.tecnicas.find((t) => tecnicaPorId(t)?.trilha !== 'todas') ?? '')?.trilha ?? 'andarilho');
  return { ...aparenciaDaTrilha(trilha, 0x2a1a14), roupa: m.cor, modelo: MODELO_HUMANO[m.id] ?? aparenciaDaTrilha(trilha).modelo };
}

function numero(app: HTMLElement, texto: string, lado: 'jogador' | 'inimigo', classe = ''): void {
  const el = document.createElement('div');
  el.className = `numero ${lado === 'inimigo' ? '' : 'inimigo'} ${classe}`;
  el.textContent = texto;
  // Um pouco de desvio para golpes seguidos não caírem um em cima do outro.
  el.style.left = `${(lado === 'jogador' ? 58 : 18) + (Math.random() - 0.5) * 10}%`;
  el.style.top = `${38 + (Math.random() - 0.5) * 8}%`;
  app.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

export function telaCombate(ctx: Ctx, app: HTMLElement): void {
  const s = ctx.estado!;
  const c = s.combate!;
  if (arenaDe !== c) {
    arenaDe = c;
    ctx.palco?.definirJogador(trilhaDe(s), s.reino, TRILHAS[trilhaDe(s)].cor, faseDoJogador(s));
    ctx.palco?.arenaIniciar(aparenciaInimigo(c));
  }
  const j = c.jogador;
  const e = c.inimigo;
  const intencao = tecnicaPorId(c.intencao)!;
  const cor = TRILHAS[trilhaDe(s)].cor;
  const minhas = j.tecnicas.map((id) => tecnicaPorId(id)!).filter(Boolean);
  const estado = (l: typeof j) => [l.atordoado ? 'sem reação' : '', l.aberto > 0 ? 'guarda aberta' : '', l.veneno > 0 ? `veneno ${l.veneno}` : '', l.foco && !l.carga ? 'em foco' : '', l.carga ? 'juntando força' : ''].filter(Boolean).join(' · ');
  const fim = c.fim;
  som.musica(fim ? 'silencio' : 'combate');
  // Dica tática: destaca a técnica que faz sentido agora (sem jogar pelo jogador).
  const usaveis = minhas.filter((t) => custoQi(j, t) <= j.qi);
  const melhor = (tipos: string[]) => usaveis.filter((t) => tipos.includes(t.tipo)).sort((a, b) => b.dano - a.dano)[0]?.id;
  const expostoI = e.aberto > 0 || e.atordoado;
  const dica = fim
    ? null
    : e.carga
      ? { id: melhor(['quebra']) ?? melhor(['esquiva', 'guarda']), texto: `${e.nome} junta força para um golpe pesado: uma quebra desfaz o preparo; a guarda reduz o golpe e a esquiva o evita.` }
      : expostoI
      ? { id: melhor(['finalizador', 'golpe']), texto: `${e.nome} está ${e.atordoado ? (e.feminino ? 'atordoada' : 'atordoado') : e.feminino ? 'aberta' : 'aberto'}: golpes e finalizadores causam o dobro.` }
      : c.intencaoVista && ['golpe', 'finalizador'].includes(intencao.tipo)
        ? { id: melhor(['esquiva', 'guarda']), texto: `${e.nome} vai atacar: uma guarda segura, uma esquiva evita.` }
        : c.intencaoVista && intencao.tipo === 'guarda'
          ? { id: melhor(['quebra', 'foco', 'abertura']), texto: `${e.nome} vai se defender: quebras atravessam a guarda; também é hora de respirar.` }
          : null;
  const carimbo = fim && !animando ? `<div class="carimbo-fim ${fim}"><b>${fim === 'vitoria' ? 'Vitória' : fim === 'fuga' ? 'Fuga' : 'Derrota'}</b></div>` : '';
  app.innerHTML = `
    ${carimbo}
    <div class="sobre">
      <div class="luta-topo">
        <div class="nome"><span>${esc(e.nome)}</span><span class="dica">Reino ${e.reino}${estado(e) ? ` · ${estado(e)}` : ''}</span></div>
        <div class="luta-barras">${barra('Vida', e.vida, e.vidaMax, '', 'i-vida')}${barra('Qi', e.qi, e.qiMax, 'qi', 'i-qi')}${barra('Post.', e.postura, e.posturaMax, 'postura', 'i-post')}</div>
        ${
          fim
            ? ''
            : c.intencaoVista
              ? `<div class="intencao" data-tipo="${intencao.tipo}">Você lê o movimento: <b>${esc(intencao.nome)}</b> (${nomeTipo(intencao.tipo)})</div>`
              : '<div class="intencao oculta">Você não consegue ler o próximo movimento.</div>'
        }
      </div>
      <div class="luta-base">
        ${dica ? `<div class="intencao" style="margin:0 0 6px">${esc(dica.texto)}</div>` : ''}
        <div class="registro">${c.log.slice(-3).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
        <div class="nome"><span>${esc(j.nome)}</span><span class="dica">${estado(j) || `Turno ${c.turno}`}</span></div>
        <div class="luta-barras">${barra('Vida', j.vida, j.vidaMax, '', 'j-vida')}${barra('Qi', j.qi, j.qiMax, 'qi', 'j-qi')}${barra('Post.', j.postura, j.posturaMax, 'postura', 'j-post')}</div>
        <div style="height:8px"></div>
        ${
          fim
            ? `<button class="botao primario" data-acao="concluir" ${animando ? 'disabled' : ''}>${fim === 'vitoria' ? 'Vitória! Continuar' : fim === 'fuga' ? 'Fugiu. Continuar' : s.vivo ? 'Derrota. Continuar' : 'Continuar'}</button>`
            : `<div class="golpes">${minhas
                .map((t) => {
                  const custo = custoQi(j, t);
                  return `<button class="botao${dica?.id === t.id ? ' destaque' : ''}" data-tec="${t.id}" data-tipo="${t.tipo}" ${custo > j.qi || animando ? 'disabled' : ''}>${esc(t.nome)}<small>${nomeTipo(t.tipo)} · ${custo} Qi</small></button>`;
                })
                .join('')}<button class="botao fugir" data-acao="fugir" ${animando ? 'disabled' : ''}>Fugir<small>${c.letal ? 'besta letal' : 'perde a luta'}</small></button></div>`
        }
      </div>
    </div>`;
  // O carimbo some pela animação; o timer garante que suma também com "reduzir movimento" ligado.
  const carimboEl = app.querySelector('.carimbo-fim');
  if (carimboEl) setTimeout(() => carimboEl.remove(), 2300);

  const depois = () => {
    const golpes = c.golpes.map((g) => ({ lado: g.lado, tipo: g.tipo, acerto: g.acerto, dano: g.dano }));
    animando = true;
    telaCombate(ctx, app);
    const dur = ctx.palco ? ctx.palco.arenaTurno(golpes, cor) : 0;
    let atraso = 0;
    for (const g of golpes) {
      const pesado = g.tipo === 'finalizador' || g.tipo === 'quebra';
      setTimeout(() => {
        if (g.tipo === 'guarda' || g.tipo === 'esquiva' || g.tipo === 'foco') {
          som.efeito(g.tipo === 'guarda' ? 'defesa' : g.tipo === 'esquiva' ? 'esquiva' : 'foco');
          return;
        }
        som.efeito(!g.acerto ? 'esquiva' : pesado ? 'pesado' : 'golpe');
        if (!g.acerto) numero(app, 'Errou!', g.lado === 'jogador' ? 'inimigo' : 'jogador', 'erro');
        else {
          numero(app, String(g.dano), g.lado === 'jogador' ? 'jogador' : 'inimigo', pesado ? 'forte' : '');
          tremer(pesado);
          if (pesado) {
            const clarao = document.createElement('div');
            clarao.className = 'impacto';
            app.appendChild(clarao);
            setTimeout(() => clarao.remove(), 450);
          }
          if (ctx.legado.efeitos && g.lado === 'inimigo') navigator.vibrate?.(pesado ? 80 : 30);
        }
      }, (atraso + (pesado ? 0.45 : 0.25)) * 1000);
      atraso += pesado ? 1 : 0.75;
    }
    setTimeout(() => {
      animando = false;
      if (s.combate !== c) return;
      if (c.fim) {
        ctx.palco?.arenaFim(c.fim === 'vitoria' ? 'jogador' : c.fim === 'derrota' ? 'inimigo' : 'fuga');
        som.efeito(c.fim === 'vitoria' ? 'vitoria' : c.fim === 'derrota' ? 'derrota' : 'passo');
      }
      ctx.salvar();
      telaCombate(ctx, app);
    }, Math.max(dur, atraso) * 1000 + 150);
  };

  app.querySelectorAll<HTMLButtonElement>('[data-tec]').forEach((b) =>
    b.addEventListener('click', () => {
      if (animando) return;
      turno(s, b.dataset.tec!);
      ctx.salvar();
      depois();
    }),
  );
  app.querySelector('[data-acao="fugir"]')?.addEventListener('click', () => {
    if (animando) return;
    fugir(s);
    ctx.salvar();
    depois();
  });
  app.querySelector('[data-acao="concluir"]')?.addEventListener('click', () => {
    const texto = concluirCombate(s);
    arenaDe = null;
    ctx.palco?.arenaSair();
    ctx.ultimo = texto;
    ctx.salvar();
    ctx.render();
  });
}
