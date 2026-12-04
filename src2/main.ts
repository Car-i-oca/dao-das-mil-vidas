import './ui/estilo.css';
import { criarPersonagem, validarEscolhas, type Escolhas, type Estado } from './core/estado';
import { apagar, carregar, salvar, type Armazem } from './core/save';
import { eventoAberto, resolverEvento, sortearEvento } from './core/eventos';
import { seitaDe, SEITAS } from './data/seitas';
import { CAUSA, criarLacos, dataComPreposicao, dataTexto, pedirEntrada, descansar, explorar, idade, semanasViagem, trabalhar, treinar, viajar, type Resultado } from './core/tempo';
import { DEFEITOS, NOME_ATRIBUTO, ORIGENS, TALENTOS, type Atributo } from './data/personagem';
import { REGIOES, type RegiaoId } from './data/regioes';
import type { Palco } from './three/palco';

const app = document.getElementById('app')!;
let palco: Palco | null = null;
let estado: Estado | null = null;
let ultimo: string | null = null;

const memoria = new Map<string, string>();
const armazem: Armazem = (() => {
  try {
    const t = '__teste__';
    localStorage.setItem(t, t);
    localStorage.removeItem(t);
    return localStorage;
  } catch {
    return {
      getItem: (k) => memoria.get(k) ?? null,
      setItem: (k, v) => void memoria.set(k, v),
      removeItem: (k) => void memoria.delete(k),
    };
  }
})();

function esc(t: string): string {
  return t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

// A cena 3D carrega depois da primeira tela, para não atrasar a abertura.
import('./three/palco')
  .then(({ criarPalco }) => {
    palco = criarPalco(document.getElementById('palco')!);
    if (estado) {
      palco.definirFoco('jogo');
      palco.definirRegiao(REGIOES[estado.regiao]);
    }
  })
  .catch(() => {
    document.getElementById('palco')!.style.background = 'linear-gradient(#bcd3d6, #5d7a4a)';
  });

function telaTitulo(): void {
  palco?.definirFoco('titulo');
  palco?.definirRegiao(REGIOES.baixio);
  const save = carregar(armazem);
  app.innerHTML = `
    <section class="tela titulo">
      <div class="logo">
        <h1>MURIM QUEST</h1>
        <div class="selo">2.0 · TESTE</div>
        <p>As Terras da Fenda</p>
      </div>
      <div class="acoes">
      ${save && save.vivo ? `<button class="botao primario" data-acao="continuar">Continuar<small>${esc(save.nome)}, ${idade(save)} anos · ${esc(REGIOES[save.regiao].nome)}</small></button>` : ''}
      <button class="botao ${save && save.vivo ? '' : 'primario'}" data-acao="nova">Nova vida</button>
      <p class="rodape">Versão de teste do Renascimento · © 2026 Andre Barbosa Vieira</p>
      </div>
    </section>`;
  app.querySelector('[data-acao="nova"]')!.addEventListener('click', telaCriacao);
  app.querySelector('[data-acao="continuar"]')?.addEventListener('click', () => {
    estado = save;
    ultimo = null;
    telaJogo();
  });
}

function telaCriacao(): void {
  palco?.definirFoco('titulo');
  const esc_: Escolhas = { nome: '', origem: '', talentos: [], defeito: '', semente: (Date.now() ^ (Math.random() * 1e9)) >>> 0 };
  const opcao = (tipo: string, id: string, nome: string, texto: string) =>
    `<button class="opcao" data-tipo="${tipo}" data-id="${id}"><b>${esc(nome)}</b><span>${esc(texto)}</span></button>`;
  app.innerHTML = `
    <section class="tela">
      <div class="quadro"><h2>Uma nova vida</h2><p>Ano 312 da Fenda. Você tem 15 anos e nada além do que escolher agora.</p></div>
      <div class="quadro"><h3>Nome</h3><input class="campo" maxlength="16" placeholder="Como te chamam?" autocomplete="off" /></div>
      <div class="quadro"><h3>Origem</h3><div class="opcoes">${ORIGENS.map((o) => opcao('origem', o.id, o.nome, o.texto)).join('')}</div></div>
      <div class="quadro"><h3>Talentos <span class="dica">(escolha 2)</span></h3><div class="opcoes">${TALENTOS.map((t) => opcao('talento', t.id, t.nome, t.texto)).join('')}</div></div>
      <div class="quadro"><h3>Defeito <span class="dica">(escolha 1)</span></h3><div class="opcoes">${DEFEITOS.map((d) => opcao('defeito', d.id, d.nome, d.texto)).join('')}</div></div>
      <p class="erro" aria-live="polite"></p>
      <button class="botao primario" data-acao="comecar">Começar a vida</button>
      <button class="botao" data-acao="voltar">Voltar</button>
    </section>`;
  const erro = app.querySelector('.erro')!;
  const nome = app.querySelector<HTMLInputElement>('.campo')!;
  nome.addEventListener('input', () => (esc_.nome = nome.value));
  const marcar = () => {
    app.querySelectorAll<HTMLButtonElement>('.opcao').forEach((b) => {
      const { tipo, id } = b.dataset;
      const on = (tipo === 'origem' && esc_.origem === id) || (tipo === 'talento' && esc_.talentos.includes(id!)) || (tipo === 'defeito' && esc_.defeito === id);
      b.classList.toggle('marcada', on);
      b.classList.toggle('defeito', tipo === 'defeito');
      b.setAttribute('aria-pressed', String(on));
    });
  };
  app.querySelectorAll<HTMLButtonElement>('.opcao').forEach((b) =>
    b.addEventListener('click', () => {
      const { tipo, id } = b.dataset as { tipo: string; id: string };
      if (tipo === 'origem') esc_.origem = id;
      if (tipo === 'defeito') esc_.defeito = id;
      if (tipo === 'talento') {
        if (esc_.talentos.includes(id)) esc_.talentos = esc_.talentos.filter((x) => x !== id);
        else esc_.talentos = [...esc_.talentos, id].slice(-2);
      }
      erro.textContent = '';
      marcar();
    }),
  );
  app.querySelector('[data-acao="voltar"]')!.addEventListener('click', telaTitulo);
  app.querySelector('[data-acao="comecar"]')!.addEventListener('click', () => {
    const problema = validarEscolhas(esc_);
    if (problema) {
      erro.textContent = problema;
      return;
    }
    estado = criarPersonagem(esc_);
    const origem = ORIGENS.find((o) => o.id === esc_.origem)!;
    ultimo = `${estado.nome} começa a vida ${REGIOES[estado.regiao].em}. ${origem.texto}`;
    salvar(armazem, estado);
    app.scrollTop = 0;
    telaJogo();
  });
}

function agir(r: Resultado): void {
  if (!estado) return;
  ultimo = r.texto;
  sortearEvento(estado);
  salvar(armazem, estado);
  telaJogo();
}

function telaJogo(): void {
  const s = estado;
  if (!s) return telaTitulo();
  if (!s.vivo) return telaFim(s);
  palco?.definirFoco('jogo');
  palco?.definirRegiao(REGIOES[s.regiao]);
  const r = REGIOES[s.regiao];
  const pct = (v: number, max: number) => Math.max(0, Math.min(100, (v / max) * 100));
  const atr = (Object.keys(NOME_ATRIBUTO) as Atributo[])
    .map((k) => `<div><b>${Math.floor(s.atributos[k])}</b><span>${NOME_ATRIBUTO[k]}</span></div>`)
    .join('');
  const ev = eventoAberto(s);
  const seitaAqui = SEITAS.find((x) => x.regiao === s.regiao);
  const minhaSeita = seitaDe(s.seita);
  const rotas = (Object.keys(r.rotas) as RegiaoId[])
    .map((d) => `<button class="botao" data-viajar="${d}">${esc(REGIOES[d].nome)}<small>${semanasViagem(s, d)} semana(s) de ${s.regiao === 'cais' || d === 'cais' ? 'barco' : 'estrada'}</small></button>`)
    .join('');
  app.innerHTML = `
    <section class="tela">
      <header class="hud">
        <div class="nome">${esc(s.nome)}</div>
        <button class="menu" data-acao="menu">Menu</button>
        <div class="dica">${idade(s)} anos · ${s.prata} de prata${minhaSeita ? ` · ${esc(minhaSeita.nome)}` : ''}</div>
        <div class="data">${esc(dataTexto(s))}</div>
        <div class="barras">
          <div class="barra"><i style="width:${pct(s.saude, s.saudeMax)}%"></i><span>Saúde ${s.saude}/${s.saudeMax}</span></div>
          <div class="barra corr"><i style="width:${pct(s.corrupcao, 100)}%"></i><span>Corrupção ${s.corrupcao}</span></div>
        </div>
      </header>
      <div class="atributos">${atr}</div>
      <div class="quadro"><h2>${esc(r.nome)}</h2><p>${esc(r.resumo)}</p></div>
      ${ultimo ? `<div class="quadro acontecimento"><p>${esc(ultimo)}</p></div>` : ''}
      ${
        ev
          ? `<div class="quadro evento"><h2>${esc(ev.titulo)}</h2><p>${esc(ev.texto(s))}</p></div>
      <div class="opcoes">${ev.opcoes
        .map((o, i) => {
          const livre = o.disponivel?.(s) ?? true;
          return `<button class="botao" data-opcao="${i}" ${livre ? '' : 'disabled'}>${esc(o.texto)}${!livre && o.exige ? `<small>Exige ${esc(o.exige)}</small>` : ''}</button>`;
        })
        .join('')}</div>`
          : `<div class="grade">
        <button class="botao" data-treinar="corpo">Treinar o corpo<small>1 mês</small></button>
        <button class="botao" data-treinar="fluxo">Meditar<small>1 mês · Fluxo</small></button>
        <button class="botao" data-treinar="mente">Estudar<small>1 mês · Mente</small></button>
        <button class="botao" data-acao="trabalhar">Trabalhar<small>1 mês · prata</small></button>
        <button class="botao" data-acao="explorar">Explorar<small>1 mês · risco ${r.perigo}</small></button>
        <button class="botao" data-acao="lacos">Criar laços<small>2 semanas · reputação ${Math.floor(s.reputacao[s.regiao] ?? 0)}</small></button>
        <button class="botao" data-acao="descansar">Descansar<small>2 semanas</small></button>
        ${seitaAqui && !s.seita ? `<button class="botao" data-acao="seita">Pedir entrada<small>${esc(seitaAqui.nome)} · 1 mês</small></button>` : ''}
      </div>
      <div class="quadro"><h3>Estradas</h3><div class="opcoes">${rotas}</div></div>`
      }
      <details class="quadro"><summary><b>Diário</b></summary><ul class="diario">${s.diario.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></details>
    </section>`;
  app.querySelector('[data-acao="menu"]')!.addEventListener('click', telaTitulo);
  app.querySelectorAll<HTMLButtonElement>('[data-opcao]').forEach((b) =>
    b.addEventListener('click', () => {
      const texto = resolverEvento(s, Number(b.dataset.opcao));
      if (texto === null) return;
      ultimo = texto;
      salvar(armazem, s);
      app.scrollTop = 0;
      telaJogo();
    }),
  );
  if (ev) return;
  app.querySelectorAll<HTMLButtonElement>('[data-treinar]').forEach((b) =>
    b.addEventListener('click', () => agir(treinar(s, b.dataset.treinar as 'corpo' | 'fluxo' | 'mente'))),
  );
  app.querySelectorAll<HTMLButtonElement>('[data-viajar]').forEach((b) => b.addEventListener('click', () => agir(viajar(s, b.dataset.viajar as RegiaoId))));
  app.querySelector('[data-acao="trabalhar"]')!.addEventListener('click', () => agir(trabalhar(s)));
  app.querySelector('[data-acao="explorar"]')!.addEventListener('click', () => agir(explorar(s)));
  app.querySelector('[data-acao="seita"]')?.addEventListener('click', () => agir(pedirEntrada(s)));
  app.querySelector('[data-acao="lacos"]')!.addEventListener('click', () => agir(criarLacos(s)));
  app.querySelector('[data-acao="descansar"]')!.addEventListener('click', () => agir(descansar(s)));
}

function telaFim(s: Estado): void {
  palco?.definirFoco('titulo');
  app.innerHTML = `
    <section class="tela titulo">
      <div class="quadro"><h2>Fim da vida de ${esc(s.nome)}</h2>
        <p>Morreu aos ${idade(s)} anos, ${CAUSA[s.causa ?? 'ferimentos']}, ${esc(REGIOES[s.regiao].em)}, ${esc(dataComPreposicao(s))}.</p>
        <p class="dica">O legado entre vidas chega numa fase futura do Renascimento.</p></div>
      <button class="botao primario" data-acao="nova">Nova vida</button>
    </section>`;
  app.querySelector('[data-acao="nova"]')!.addEventListener('click', () => {
    apagar(armazem);
    estado = null;
    telaCriacao();
  });
}

telaTitulo();
