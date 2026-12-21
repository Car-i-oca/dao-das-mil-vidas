import { sortearEvento } from '../core/eventos';
import {
  chanceMeridiano, chanceRompimento, custoMeridiano, meridianosAbertos, MERIDIANOS, podeRomper, qiExigido, qiMax, REINOS, trilhaDe,
} from '../core/cultivo';
import { acaoAbrirMeridiano, acaoPurificar, acaoRomper, ano, comprar, estacao, doarSeita, MERCADO, PRECO, criarLacos, dataTexto, descansar, explorar, fundarSeita, idade, pedirEntrada, podeFundar, semanasViagem, trabalhar, treinar, viajar, type Resultado } from '../core/tempo';
import { NOME_SEITA, noticiasDesde, resumoDe } from '../core/mundo';
import { atualizarCodex } from '../core/legado';
import { CODEX } from '../data/codex';
import { RIVAIS } from '../data/rivais';
import { som } from '../audio/som';
import { seitaDe, SEITAS } from '../data/seitas';
import { NPCS, humorDe } from '../data/npcs';
import { NOME_ATRIBUTO, type Atributo } from '../data/personagem';
import { ORDEM_REGIOES, REGIOES, type RegiaoId } from '../data/regioes';
import { TECNICAS, tecnicaPorId, TRILHAS } from '../data/tecnicas';
import { nomeTipo } from './cenas';
import { retrato } from './retrato';
import { alcunhaAtual, nomeDaAlcunha, perfilConduta } from '../core/conduta';
import { NOME_EIXO, type Eixo } from '../data/conduta';
import type { Estado } from '../core/estado';
import { aviso, avisarAlcunha, barra, esc, faseDoJogador, janela3d, pct, travarToques, type Ctx } from './comum';

const ICONES: Record<Ctx['aba'], string> = {
  jornada: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M3 20l6-14 4 8 3-5 5 11z"/></svg>',
  cultivo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="5" r="3"/><path d="M12 8v6M6 21l6-7 6 7M5 12h14"/></svg>',
  lacos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c1-4 4-6 6-6s5 2 6 6M12 20c1-4 2-6 4-6s5 2 6 6"/></svg>',
  diario: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 3h12l2 2v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
};
/** Ícones das ações da Jornada, no mesmo traço das abas. */
const ICONE_ACAO: Record<string, string> = {
  corpo: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',
  meditar: '<path d="M12 20c-4 0-8-2-9-6 3 0 6 1 9 4 3-3 6-4 9-4-1 4-5 6-9 6z"/><path d="M12 17c-2-3-2-7 0-11 2 4 2 8 0 11z"/>',
  estudar: '<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>',
  trabalhar: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
  explorar: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  lacos: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c1-4 4-6 6-6s5 2 6 6M12 20c1-4 2-6 4-6s5 2 6 6"/>',
  descansar: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  seita: '<path d="M3 5h18M5 9h14M7 5v15M17 5v15"/>',
  viajar: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
};
/** Cor da data no cabeçalho, conforme a estação. */
const ESTACAO_CLASSE: Record<string, string> = { Primavera: 'primavera', Verão: 'verao', Outono: 'outono', Inverno: 'inverno' };

const ic = (nome: string) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONE_ACAO[nome]}</svg>`;
const NOME_ABA: Record<Ctx['aba'], string> = { jornada: 'Jornada', cultivo: 'Cultivo', lacos: 'Mundo', diario: 'Diário' };

const POS: Record<RegiaoId, [number, number]> = {
  estepe: [58, 44], yeonseong: [170, 70], ohak: [250, 34], lamparina: [292, 92], bambuzal: [128, 132], margens: [48, 150], cais: [150, 196], baixio: [252, 166],
  seoha: [26, 98], cheolsan: [124, 26], agulhas: [298, 136],
};
const ROTULO: Record<RegiaoId, string> = { estepe: 'Estepe', yeonseong: 'Yeonseong', ohak: 'Ohak', lamparina: 'Lamparina', bambuzal: 'Bambuzal', margens: 'Margens', cais: 'Cais', baixio: 'Baixio', seoha: 'Seoha', cheolsan: 'Cheolsan', agulhas: 'Agulhas' };

function mapa(ctx: Ctx): string {
  const s = ctx.estado!;
  const linhas = new Set<string>();
  let svg = '';
  for (const id of ORDEM_REGIOES) {
    for (const d of Object.keys(REGIOES[id].rotas) as RegiaoId[]) {
      const k = [id, d].sort().join('-');
      if (linhas.has(k)) continue;
      linhas.add(k);
      const [x1, y1] = POS[id];
      const [x2, y2] = POS[d];
      const perto = id === s.regiao || d === s.regiao;
      svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#15121a" stroke-width="${perto ? 3 : 1.5}" stroke-dasharray="${perto ? '' : '4 4'}"/>`;
    }
  }
  // Rosa dos ventos no canto vazio do mapa.
  svg += '<g class="rosa" transform="translate(300 200)"><path d="M0 -14 L4 0 L0 14 L-4 0Z M-14 0 L0 -4 L14 0 L0 4Z" fill="#15121a" opacity=".55"/><path d="M0 -14 L4 0 L-4 0Z" fill="#b3262e"/><text x="0" y="-17" text-anchor="middle">N</text></g>';
  svg += '<path d="M96 0 L88 40 L100 80 L84 120 L98 160 L90 220" stroke="#c77dff" stroke-width="5" fill="none" opacity=".75"/>';
  for (const id of ORDEM_REGIOES) {
    const [x, y] = POS[id];
    const aqui = id === s.regiao;
    const pode = REGIOES[s.regiao].rotas[id] !== undefined;
    // Nomes perto da borda crescem para dentro, para não sair do mapa.
    const ancora = x > 270 ? 'end' : x < 40 ? 'start' : 'middle';
    const tx = ancora === 'end' ? x + 10 : ancora === 'start' ? x - 10 : x;
    svg += `<g class="no" data-ir="${pode ? id : ''}">${aqui ? `<circle class="pulso-mapa" cx="${x}" cy="${y}" r="11" fill="none" stroke="#b3262e" stroke-width="3"/>` : ''}<circle cx="${x}" cy="${y}" r="${aqui ? 11 : 8}" fill="${aqui ? '#b3262e' : pode ? '#f4ecdc' : '#c9bfa9'}" stroke="#15121a" stroke-width="3"/><text x="${tx}" y="${y + (y > 180 ? -16 : 24)}" text-anchor="${ancora}"${aqui || pode ? '' : ' class="longe"'}>${ROTULO[id]}</text></g>`;
  }
  return `<div class="quadro mapa"><h3>Mapa de Daeryun</h3><svg viewBox="0 0 320 220" role="img" aria-label="Mapa">${svg}</svg><p class="dica">Toque numa região ligada à sua para viajar.</p></div>`;
}

/** Folhas da Jornada: o que antes ficava rolando abaixo das ações abre por cima, só quando pedido. */
type Folha = 'agora' | 'tutorial' | 'viajar' | 'ficha' | 'mercado' | 'seita';
let folhaAberta: Folha | null = null;

function folha(ctx: Ctx, qual: Folha): string {
  const s = ctx.estado!;
  const r = REGIOES[s.regiao];
  const seitaAqui = SEITAS.find((x) => x.regiao === s.regiao);
  const minhaAqui = !!s.seita && seitaDe(s.seita)?.regiao === s.regiao;
  const corpo = (titulo: string, html: string) =>
    `<div class="folha entra" role="dialog" aria-label="${esc(titulo)}"><div class="folha-topo"><h3>${esc(titulo)}</h3><button class="fechar" data-acao="fechar-folha">Fechar</button></div><div class="folha-corpo">${html}</div></div>`;
  switch (qual) {
    case 'tutorial':
      return corpo(
        'Primeiros passos',
        `<p>Cada ação gasta semanas ou meses: escolha bem onde gastar os anos. <b>Meditar</b> enche o Qi; na aba <b>Cultivo</b>, use o Qi para abrir meridianos e, com meridianos suficientes, tente o <b>rompimento</b> para o próximo reino. Explorar leva a lutas; entrar numa seita abre técnicas. O mundo anda sozinho enquanto você vive.</p><button class="botao primario" data-acao="tutorial">Entendi</button>`,
      );
    case 'agora':
      return corpo(
        r.nome,
        `${ctx.ultimo ? `<div class="quadro acontecimento"><p>${esc(ctx.ultimo)}</p></div>` : ''}${ctx.noticias.length ? `<div class="quadro"><h3>Enquanto você esteve fora</h3>${ctx.noticias.map((n) => `<p>${esc(n)}</p>`).join('')}</div>` : ''}<div class="quadro corte"><p>${esc(resumoDe(s, s.regiao, r.resumo))}</p></div>`,
      );
    case 'viajar': {
      const rotas = (Object.keys(r.rotas) as RegiaoId[])
        .map(
          (d) =>
            `<button class="botao" data-viajar="${d}">${esc(REGIOES[d].nome)}<small>${semanasViagem(s, d)} semana(s) de ${s.regiao === 'cais' || d === 'cais' ? 'barco' : 'estrada'}${d === 'margens' && s.reino < 2 ? ' · perigo mortal' : ''}</small></button>`,
        )
        .join('');
      return corpo('Viajar', `${mapa(ctx)}<div class="opcoes">${rotas}</div>`);
    }
    case 'ficha': {
      const atr = (Object.keys(NOME_ATRIBUTO) as Atributo[]).map((k) => `<div><b>${Math.floor(s.atributos[k])}</b><span>${NOME_ATRIBUTO[k]}</span></div>`).join('');
      return corpo('Ficha', `<div class="atributos">${atr}</div><p class="nota">Reputação em ${esc(r.nome)}: ${Math.floor(s.reputacao[s.regiao] ?? 0)}.</p>`);
    }
    case 'mercado':
      return corpo(
        'Mercado',
        `<div class="opcoes">${(MERCADO[s.regiao] ?? [])
          .map(
            (i) =>
              `<button class="botao" data-comprar="${i}" ${s.prata < PRECO[i] ? 'disabled' : ''}>${{ remedio: 'Remédio', pilula: 'Pílula de Qi', manual: 'Manual raro' }[i]}<small>${PRECO[i]} de prata · ${{ remedio: 'cura metade', pilula: '+Qi, um pouco de corrupção', manual: 'Mente e Fluxo, 1 por ano' }[i]}</small></button>`,
          )
          .join('')}</div><p class="nota">Você tem ${s.prata} de prata.</p>`,
      );
    case 'seita':
      return corpo(
        'Seita',
        `<div class="opcoes">${seitaAqui && !s.seita ? `<button class="botao primario" data-acao="seita">${ic('seita')}Pedir entrada<small>${esc(seitaAqui.nome)}</small></button>` : ''}${minhaAqui ? `<button class="botao" data-acao="doar" ${s.prata < PRECO.doacao ? 'disabled' : ''}>Doar à seita<small>${PRECO.doacao} de prata · fortalece a seita</small></button>` : ''}${!podeFundar(s) ? '<button class="botao primario" data-acao="fundar">Fundar a sua própria seita<small>Encerra a vida com o final do Fundador · 150 de prata</small></button>' : ''}</div>`,
      );
  }
}

/** Jornada sem rolagem: o que aconteceu, oito ações e atalhos; o resto abre em folhas. */
function jornada(ctx: Ctx): string {
  const s = ctx.estado!;
  const r = REGIOES[s.regiao];
  const seitaAqui = SEITAS.find((x) => x.regiao === s.regiao);
  const minhaAqui = !!s.seita && seitaDe(s.seita)?.regiao === s.regiao;
  const perigoso = s.regiao === 'margens' && s.reino < 2;
  const tutorial = !ctx.legado.tutorialVisto && ctx.legado.vidas.length === 0;
  if (tutorial) folhaAberta = 'tutorial';
  const temSeita = (seitaAqui && !s.seita) || minhaAqui || !podeFundar(s);
  const temMercado = !!MERCADO[s.regiao]?.length;
  const acao = (dados: string, icone: string, nome: string, nota: string, extra = '') => `<button class="acao${extra}" ${dados}>${ic(icone)}<span>${nome}</span><small>${nota}</small></button>`;
  const agoraTitulo = ctx.noticias.length ? 'Enquanto você esteve fora' : 'Agora';
  const agoraTexto = ctx.noticias.length ? ctx.noticias[0] : (ctx.ultimo ?? resumoDe(s, s.regiao, r.resumo));
  return `<div class="painel">
    <button class="agora" data-folha="agora"><b>${agoraTitulo}</b><p>${esc(agoraTexto)}</p></button>
    <div class="acoes">
      ${acao('data-treinar="fluxo"', 'meditar', 'Meditar', 'Fluxo e Qi', ' qi')}
      ${acao('data-treinar="corpo"', 'corpo', 'Treinar', 'Corpo')}
      ${acao('data-treinar="mente"', 'estudar', 'Estudar', 'Mente')}
      ${acao('data-acao="trabalhar"', 'trabalhar', 'Trabalhar', 'prata')}
      ${acao('data-acao="explorar"', 'explorar', 'Explorar', perigoso ? 'letal!' : `risco ${r.perigo}`, perigoso ? ' perigo' : '')}
      ${acao('data-acao="lacos"', 'lacos', 'Laços', '2 semanas')}
      ${acao('data-acao="descansar"', 'descansar', 'Descansar', '2 semanas')}
      ${acao('data-folha="viajar"', 'viajar', 'Viajar', 'mapa')}
    </div>
    <div class="atalhos">
      <button data-folha="ficha">Ficha</button>
      ${temMercado ? '<button data-folha="mercado">Mercado</button>' : ''}
      ${temSeita ? `<button data-folha="seita" class="${seitaAqui && !s.seita ? 'aceso' : ''}">Seita</button>` : ''}
      ${podeRomper(s) ? '' : '<button data-aba="cultivo" class="aceso qi">Romper</button>'}
    </div>
  </div>${folhaAberta ? folha(ctx, folhaAberta) : ''}`;
}

const POS_MERIDIANO: [number, number][] = [
  [78, 92], [42, 118], [100, 128], [80, 140], [100, 96], [158, 118], [100, 158], [120, 140], [122, 92], [170, 150], [118, 210], [82, 210],
];

function cultivo(ctx: Ctx): string {
  const s = ctx.estado!;
  const reino = REINOS[s.reino];
  const prox = REINOS[s.reino + 1];
  const trilha = TRILHAS[trilhaDe(s)];
  const motivo = podeRomper(s);
  // Fios de Qi: de cada meridiano aberto até o núcleo, correndo para dentro; os tortos ficam roxos e parados.
  const fios = s.meridianos
    .map((m, i) => {
      if (!m) return '';
      const [x, y] = POS_MERIDIANO[i];
      const meio = `${(x + 100) / 2 + (y - 148) * 0.15} ${(y + 148) / 2 - (x - 100) * 0.15}`;
      return `<path class="fio${m === 2 ? ' torto' : ''}" style="animation-delay:${(i * 0.17) % 1.2}s" d="M${x} ${y} Q${meio} 100 148"/>`;
    })
    .join('');
  const corpo = `<svg class="corpo-svg" viewBox="0 0 200 250" role="img" aria-label="Meridianos">
    <defs><radialGradient id="aura-corpo"><stop offset="0" stop-color="#3fb7d9" stop-opacity=".45"/><stop offset="1" stop-color="#3fb7d9" stop-opacity="0"/></radialGradient></defs>
    ${s.reino ? `<ellipse class="aura-corpo" cx="100" cy="135" rx="${70 + s.reino * 6}" ry="${100 + s.reino * 6}" fill="url(#aura-corpo)" opacity="${Math.min(1, 0.35 + s.reino * 0.15).toFixed(2)}"/>` : ''}
    <circle cx="100" cy="40" r="24" fill="#e7dcc6" stroke="#15121a" stroke-width="3"/>
    <path d="M64 72 Q100 62 136 72 L142 170 Q100 182 58 170 Z" fill="#e7dcc6" stroke="#15121a" stroke-width="3"/>
    <path d="M64 76 L30 150 M136 76 L172 160 M78 172 L80 238 M122 172 L120 238" stroke="#15121a" stroke-width="12" stroke-linecap="round"/>
    <path d="M64 76 L30 150 M136 76 L172 160 M78 172 L80 238 M122 172 L120 238" stroke="#e7dcc6" stroke-width="6" stroke-linecap="round"/>
    ${fios}
    <circle class="nucleo" cx="100" cy="148" r="${8 + s.reino * 2}" fill="${s.reino ? '#3fb7d9' : 'none'}" opacity=".35"/>
    ${s.meridianos
      .map((m, i) => {
        const [x, y] = POS_MERIDIANO[i];
        const cor = m === 1 ? '#3fb7d9' : m === 2 ? '#7b3fa0' : '#9a9088';
        return `<g class="canal" data-canal="${i}"><circle cx="${x}" cy="${y}" r="14" fill="transparent"/><circle cx="${x}" cy="${y}" r="${m ? 8 : 7}" fill="${cor}" stroke="#15121a" stroke-width="2.5"/>${m === 1 ? `<circle class="pulso" style="animation-delay:${(i * 0.23) % 1.8}s" cx="${x}" cy="${y}" r="12" fill="none" stroke="#3fb7d9" stroke-width="2" opacity=".6"/>` : ''}</g>`;
      })
      .join('')}
  </svg>`;
  const doCaminho = TECNICAS.filter((t) => t.trilha === trilha.id || t.trilha === 'todas');
  const outras = s.tecnicas.map((id) => tecnicaPorId(id)!).filter((t) => t && t.trilha !== trilha.id && t.trilha !== 'todas');
  const linhaTec = (t: (typeof TECNICAS)[number]) => {
    const tem = s.tecnicas.includes(t.id);
    const irma = t.grupo ? TECNICAS.find((x) => x.grupo === t.grupo && x.id !== t.id) : null;
    const perdida = irma && s.tecnicas.includes(irma.id);
    return `<div class="tecnica ${tem ? '' : 'travada'}"><b>${esc(t.nome)}</b><span class="tipo">${nomeTipo(t.tipo)}</span><p>${tem ? '' : perdida ? 'Caminho não escolhido. ' : `Reino ${t.reino}${t.grupo ? ' · bifurcação' : ''}. `}${esc(t.texto)} · ${t.qi} Qi</p></div>`;
  };
  return `
    <div class="quadro corte"><h3>Reino ${s.reino} de 5</h3><h2>${esc(reino.nome)}</h2><p>${esc(reino.frase)}</p>
      ${barra('Qi', s.qi, qiMax(s), 'qi', 'cult-qi')}</div>
    <div class="quadro"><h3>Meridianos · ${meridianosAbertos(s)} de 12</h3>${corpo}
      <div class="legenda"><span><i style="background:#9a9088"></i>fechado</span><span><i style="background:#3fb7d9"></i>aberto</span><span><i style="background:#7b3fa0"></i>corrompido</span></div>
      <p class="dica" style="text-align:center">Toque num canal fechado para abri-lo: ${custoMeridiano(s)} de Qi, ${pct(chanceMeridiano(s))} de chance, 2 semanas.</p>
    </div>
    ${
      prox
        ? `<div class="quadro"><h3>Rompimento</h3><p>Próximo: <b>${esc(prox.nome)}</b> (${prox.meridianos} meridianos e ${qiExigido(s)} de Qi).</p>
           <p class="dica">${motivo ? esc(motivo) : `Chance agora: ${pct(chanceRompimento(s))}.${s.reino + 1 >= 4 ? ' Falhar aqui pode matar.' : ''}${s.regiao === 'lamparina' ? ' A calma do mosteiro ajuda.' : s.regiao === 'margens' ? ' O Qi selvagem das Margens ajuda, mas corrompe.' : ''}`}</p>
           <button class="botao primario" data-acao="romper" ${motivo ? 'disabled' : ''}>Tentar romper</button></div>`
        : ''
    }
    ${s.regiao === 'lamparina' ? `<button class="botao" data-acao="purificar">Purificar com os monges<small>1 mês · −15 de corrupção${s.seita === 'lamparina-fria' ? '' : ' · 15 de prata'}</small></button>` : ''}
    <div class="quadro"><h3>${esc(trilha.nome)}</h3><p class="dica">${esc(trilha.passiva)}</p>${doCaminho.map(linhaTec).join('')}</div>
    ${outras.length ? `<div class="quadro"><h3>Técnicas de outros caminhos</h3>${outras.map(linhaTec).join('')}</div>` : ''}`;
}

function quadroAlcunha(s: Estado): string {
  const a = alcunhaAtual(s);
  if (!a) return `<div class="quadro alcunha"><h3>Como chamam você</h3><p class="dica">Ninguém tem um nome para você ainda. O que você escolhe nas cenas (cumprir ou trair, poupar ou ferir, recusar ou beber da Fenda) vira fama, e muitas vitórias em combate também.</p></div>`;
  return `<div class="quadro alcunha"><h3>Como chamam você</h3><h2>${esc(nomeDaAlcunha(s)!)}</h2><p>${esc(a.porque)}</p><p class="dica">${esc(a.efeito)} Algumas cenas abrem opções para quem tem esse nome.</p></div>`;
}

function eixosConduta(s: Estado): string {
  const p = perfilConduta(s);
  return (Object.keys(NOME_EIXO) as Eixo[])
    .map((e) => {
      const v = Math.max(-12, Math.min(12, p[e]));
      const w = (Math.abs(v) / 12) * 50;
      return `<div class="eixo"><span>${NOME_EIXO[e][0]}</span><div class="trilho"><i style="${v < 0 ? `right:50%;width:${w}%` : `left:50%;width:${w}%`}"></i></div><span>${NOME_EIXO[e][1]}</span></div>`;
    })
    .join('');
}

function lacos(ctx: Ctx): string {
  const s = ctx.estado!;
  const seita = seitaDe(s.seita);
  const conhecidos = NPCS.filter((n) => s.npcs[n.id] !== undefined);
  const reps = ORDEM_REGIOES.filter((r) => (s.reputacao[r] ?? 0) > 0);
  return `
    <div class="quadro corte"><h3>Seita</h3>${seita ? `<h2>${esc(seita.nome)}</h2><p class="dica">Treinar ${NOME_ATRIBUTO[seita.atributo]} na sede (${esc(REGIOES[seita.regiao].nome)}) rende 40% a mais.</p>` : '<h2>Sem seita</h2><p class="dica">Peça entrada na sede de uma seita. Cada uma tem suas exigências.</p>'}</div>
    ${quadroAlcunha(s)}
    <div class="quadro"><h3>Pessoas</h3>${
      conhecidos.length
        ? conhecidos
            .map((n) => {
              const a = s.npcs[n.id];
              const w = Math.abs(a) * 2.5;
              return `<div class="npc com-rosto">${retrato(n.id)}<div><b>${esc(n.nome)}</b><div class="dica">${esc(n.papel)}</div></div><span class="humor">${humorDe(a)}</span><div class="medidor"><i class="${a < 0 ? 'neg' : ''}" style="${a < 0 ? `right:50%;left:auto;width:${w}%` : `width:${w}%`}"></i></div></div>`;
            })
            .join('')
        : '<p class="dica">Ninguém importante sabe seu nome ainda.</p>'
    }</div>
    ${mundo(ctx)}
    <div class="quadro"><h3>Reputação</h3>${reps.length ? reps.map((r) => `<p>${esc(REGIOES[r].nome)}: <b>${Math.floor(s.reputacao[r]!)}</b></p>`).join('') : '<p class="dica">Nenhuma ainda.</p>'}</div>`;
}

function mundo(ctx: Ctx): string {
  const s = ctx.estado!;
  const m = s.mundo;
  const seitas = Object.entries(m.seitas)
    .map(([id, e]) => `<p style="margin:6px 0 2px">${esc(NOME_SEITA[id].replace(/^(a|o|os) /, ''))}${e.destruida ? ' · <b>caiu</b>' : ''}</p>${e.destruida ? '' : barra('Poder', e.poder, 100, id === 'lua-afogada' ? 'corr' : 'qi', `seita:${id}`)}`)
    .join('');
  const rivais = RIVAIS.map((mr) => {
    const r = m.rivais.find((x) => x.id === mr.id)!;
    const conhece = s.npcs[mr.id] !== undefined || r.vitorias + r.derrotas > 0;
    if (!conhece) return `<div class="npc"><div><b>???</b><div class="dica">Alguém da sua geração cultiva ${esc(REGIOES[mr.regiao].em)}.</div></div></div>`;
    const lembra = s.memorias[mr.id]?.[0];
    return `<div class="npc com-rosto">${retrato(mr.id)}<div><b>${esc(mr.nome)}</b><div class="dica">${r.vivo ? `Reino ${r.reino} · ${esc(REGIOES[r.regiao].nome)}` : `Morreu ${esc(r.causa ?? '')}`} · duelos ${r.derrotas}×${r.vitorias}</div>${lembra ? `<div class="dica">Lembra que você ${esc(lembra)}.</div>` : ''}</div><span class="humor">${humorDe(s.npcs[mr.id] ?? 0)}</span></div>`;
  }).join('');
  return `<div class="quadro"><h3>O mundo</h3>${barra('Largura da Fenda', m.fenda, 100, 'corr')}
      ${m.guerra ? '<p class="aviso-perigo">Guerra entre a Lâmina Serena e a Lua Afogada.</p>' : ''}
      ${m.invasao && m.invasao.resultado === null ? '<p class="aviso-perigo">O Sétimo Vento cerca Yeonseong.</p>' : ''}
      ${seitas}</div>
    <div class="quadro"><h3>Sua geração</h3>${rivais}</div>
    ${m.noticias.length ? `<div class="quadro"><h3>Notícias</h3>${m.noticias.slice(0, 5).map((n) => `<p><span class="etiqueta">Ano ${n.ano}</span>${esc(n.texto)}</p>`).join('')}</div>` : ''}`;
}

function diario(ctx: Ctx): string {
  const s = ctx.estado!;
  return `<div class="quadro"><h3>Diário de ${esc(s.nome)}</h3>${s.diario.length ? `<ol class="diario">${s.diario
          .map((d) => {
            const i = d.indexOf(' — ');
            return i > 0 ? `<li><small>${esc(d.slice(0, i))}</small>${esc(d.slice(i + 3))}</li>` : `<li>${esc(d)}</li>`;
          })
          .join('')}</ol>` : '<p class="dica">Nada aconteceu ainda.</p>'}</div>
    <div class="quadro"><h3>Marcas da vida</h3><p class="dica">${s.vitorias} vitórias em combate · ${s.eventosVistos.length} acontecimentos vividos</p>${eixosConduta(s)}</div>`;
}

export function telaJogo(ctx: Ctx, app: HTMLElement, irTitulo: () => void): void {
  const s = ctx.estado!;
  ctx.palco?.definirModo(ctx.aba === 'cultivo' ? 'cultivo' : 'jogo');
  ctx.palco?.definirRegiao(REGIOES[s.regiao], estacao(s));
  ctx.palco?.definirJogador(trilhaDe(s), s.reino, TRILHAS[trilhaDe(s)].cor, faseDoJogador(s));
  som.musica(s.regiao);
  const conteudo = { jornada, cultivo, lacos, diario }[ctx.aba](ctx);
  const podeRomperAgora = !podeRomper(s);
  app.innerHTML = `
    <div class="com-abas tem-janela${ctx.aba === 'jornada' ? ' fixa' : ''}">
      <header class="hud">
        <div class="linha"><span class="nome">${esc(s.nome)}</span><span class="reino">${esc(REINOS[s.reino].nome)}</span><button class="menu" data-acao="menu">Menu</button></div>
        <div class="sub"><span>${idade(s)} anos · ${s.prata} de prata${s.seita ? ` · ${esc(seitaDe(s.seita)!.nome)}` : ''}</span><span class="data est-${ESTACAO_CLASSE[estacao(s)] ?? ''}">${esc(dataTexto(s))}</span></div>
        <div class="barras">${barra('Saúde', s.saude, s.saudeMax, '')}${barra('Qi', s.qi, qiMax(s), 'qi', 'hud-qi')}${barra('Corr.', s.corrupcao, 100, 'corr')}</div>
      </header>
      ${janela3d(REGIOES[s.regiao].nome)}
      ${ctx.aba === 'jornada' ? conteudo : `<div class="rolavel"><section class="tela desliza">${conteudo}</section></div>`}
      <nav class="abas">${(Object.keys(NOME_ABA) as Ctx['aba'][])
        .map((a) => `<button class="aba ${a === ctx.aba ? 'ativa' : ''}" data-aba="${a}">${ICONES[a]}${NOME_ABA[a]}${a === 'cultivo' && podeRomperAgora && ctx.aba !== 'cultivo' ? '<span class="ponto"></span>' : ''}</button>`)
        .join('')}</nav>
    </div>`;
  const hud = app.querySelector<HTMLElement>('.hud')!;
  document.documentElement.style.setProperty('--hud-h', `${hud.offsetHeight}px`);
  // a janela do personagem fica com toda a altura que o painel da Jornada não usa
  const painel = app.querySelector<HTMLElement>('.painel');
  if (painel) document.documentElement.style.setProperty('--painel-h', `${painel.offsetHeight}px`);

  const alcunhaAntes = s.alcunha;
  const agir = (r: Resultado, cena?: 'treinar' | 'meditar' | 'andar' | 'estudar') => {
    travarToques();
    if (!r.ok) {
      aviso(r.texto, 'ruim');
      return;
    }
    ctx.ultimo = r.texto;
    ctx.noticias = [];
    if (folhaAberta !== 'mercado') folhaAberta = null;
    if (cena) ctx.palco?.encenar(cena);
    if (!s.combate && !s.cena) sortearEvento(s);
    if (s.alcunha !== alcunhaAntes) avisarAlcunha(s);
    for (const id of atualizarCodex(ctx.legado, s)) aviso(`Nova página no codex: ${CODEX.find((c) => c.id === id)!.titulo}`, 'bom');
    ctx.salvarLegado();
    ctx.salvar();
    ctx.render();
  };
  const ir = (d: RegiaoId) => {
    const antes = s.mundo.visitas[d] ?? s.anoInicial;
    const r = viajar(s, d);
    agir(r, 'andar');
    if (r.ok && s.regiao === d) {
      ctx.noticias = noticiasDesde(s.mundo, d, antes).map((n) => `Ano ${n.ano}: ${n.texto}`);
      if (ctx.noticias.length && !s.eventoPendente && !s.combate) ctx.render();
    }
  };
  app.querySelectorAll<HTMLButtonElement>('[data-aba]').forEach((b) =>
    b.addEventListener('click', () => {
      folhaAberta = null;
      ctx.aba = b.dataset.aba as Ctx['aba'];
      ctx.render();
    }),
  );
  app.querySelector('[data-acao="menu"]')!.addEventListener('click', irTitulo);
  app.querySelectorAll<HTMLButtonElement>('[data-treinar]').forEach((b) =>
    b.addEventListener('click', () => {
      const a = b.dataset.treinar as 'corpo' | 'fluxo' | 'mente';
      agir(treinar(s, a), a === 'corpo' ? 'treinar' : a === 'fluxo' ? 'meditar' : 'estudar');
    }),
  );
  app.querySelectorAll<HTMLButtonElement>('[data-viajar]').forEach((b) => b.addEventListener('click', () => ir(b.dataset.viajar as RegiaoId)));
  app.querySelectorAll<SVGGElement>('[data-ir]').forEach((g) =>
    g.addEventListener('click', () => {
      const d = g.dataset.ir as RegiaoId;
      if (d) ir(d);
    }),
  );
  app.querySelector('[data-acao="trabalhar"]')?.addEventListener('click', () => agir(trabalhar(s), 'andar'));
  app.querySelectorAll<HTMLButtonElement>('[data-folha]').forEach((b) =>
    b.addEventListener('click', () => {
      folhaAberta = b.dataset.folha as Folha;
      ctx.render();
    }),
  );
  app.querySelector('[data-acao="fechar-folha"]')?.addEventListener('click', () => {
    if (folhaAberta === 'tutorial') ctx.legado.tutorialVisto = true;
    folhaAberta = null;
    ctx.salvarLegado();
    ctx.render();
  });
  app.querySelector('[data-acao="tutorial"]')?.addEventListener('click', () => {
    folhaAberta = null;
    ctx.legado.tutorialVisto = true;
    ctx.salvarLegado();
    ctx.render();
  });
  app.querySelector('[data-acao="fundar"]')?.addEventListener('click', () => agir(fundarSeita(s)));
  app.querySelectorAll<HTMLButtonElement>('[data-comprar]').forEach((b) => b.addEventListener('click', () => agir(comprar(s, b.dataset.comprar as 'remedio' | 'pilula' | 'manual'))));
  app.querySelector('[data-acao="doar"]')?.addEventListener('click', () => agir(doarSeita(s)));
  app.querySelector('[data-acao="explorar"]')?.addEventListener('click', () => agir(explorar(s), 'andar'));
  app.querySelector('[data-acao="lacos"]')?.addEventListener('click', () => agir(criarLacos(s)));
  app.querySelector('[data-acao="descansar"]')?.addEventListener('click', () => agir(descansar(s)));
  app.querySelector('[data-acao="seita"]')?.addEventListener('click', () => agir(pedirEntrada(s)));
  app.querySelector('[data-acao="romper"]')?.addEventListener('click', () => agir(acaoRomper(s)));
  app.querySelector('[data-acao="purificar"]')?.addEventListener('click', () => agir(acaoPurificar(s)));
  app.querySelectorAll<SVGGElement>('[data-canal]').forEach((g) =>
    g.addEventListener('click', () => {
      const i = Number(g.dataset.canal);
      if (s.meridianos[i] !== 0) {
        aviso(`${MERIDIANOS[i]}: ${s.meridianos[i] === 1 ? 'aberto' : 'corrompido (purifique na Lamparina Fria)'}.`);
        return;
      }
      const r = acaoAbrirMeridiano(s, i);
      if (r.ok) aviso(r.texto, (s.meridianos[i] as number) === 1 ? 'bom' : 'ruim');
      agir(r, 'meditar');
    }),
  );
}
