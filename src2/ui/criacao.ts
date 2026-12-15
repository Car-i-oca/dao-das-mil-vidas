import { criarPersonagem, validarEscolhas, type Escolhas } from '../core/estado';
import { atualizarTecnicas } from '../core/cultivo';
import { DEFEITOS, NOME_ATRIBUTO, ORIGENS, TALENTOS, type Atributo } from '../data/personagem';
import { REGIOES } from '../data/regioes';
import { descreverHeranca, gastarSementeNascimento, opcoesHeranca, sementeNascimento } from '../core/legado';
import { sortearNascimento } from '../core/sorteio';
import { esc, type Ctx } from './comum';

/** Criação em três passos: quem você é, no que é bom, o que te atrapalha. */
export function telaCriacao(ctx: Ctx, app: HTMLElement, voltar: () => void): void {
  // A sorte fica presa até a vida começar: sair para o título e voltar não troca o que saiu.
  const jaTinha = typeof ctx.legado.sementeNascimento === 'number';
  const semente = sementeNascimento(ctx.legado, () => Date.now() ^ (Math.random() * 1e9));
  if (!jaTinha) ctx.salvarLegado();
  const e: Escolhas = { nome: '', origem: '', talentos: [], defeito: '', semente };
  let passo = 0;
  const herancas = opcoesHeranca(ctx.legado);
  let escolhaHeranca = -1;
  const ultimo = herancas.length ? 3 : 2;
  // Por sorteio (padrão), a origem e o defeito vêm da sorte e você fica com 2 de 3 talentos; ou escolhe tudo.
  const sorte = sortearNascimento(e.semente, ctx.legado.vidas[0]?.origem);
  let porSorteio = true;
  const aplicarModo = () => {
    if (porSorteio) {
      e.origem = sorte.origem;
      e.defeito = sorte.defeito;
      e.talentos = e.talentos.filter((t) => sorte.talentos.includes(t));
    }
  };
  aplicarModo();
  ctx.palco?.definirModo('titulo');

  const opcao = (tipo: string, id: string, nome: string, texto: string, marcada: boolean) =>
    `<button class="opcao ${marcada ? 'marcada' : ''} ${tipo === 'defeito' ? 'defeito' : ''}" data-tipo="${tipo}" data-id="${id}" aria-pressed="${marcada}"><b>${esc(nome)}</b><span>${esc(texto)}</span></button>`;

  const resumo = () => {
    if (validarEscolhas(e)) return '';
    const s = criarPersonagem(e);
    const at = (Object.keys(NOME_ATRIBUTO) as Atributo[]).map((k) => `<div><b>${Math.floor(s.atributos[k])}</b><span>${NOME_ATRIBUTO[k]}</span></div>`).join('');
    return `<div class="quadro"><h3>Assim você começa</h3><div class="atributos">${at}</div><p class="dica">${s.prata} de prata · começa ${esc(REGIOES[s.regiao].em)} · corrupção ${s.corrupcao}</p></div>`;
  };

  const desenhar = () => {
    const titulos = ['Quem é você?', 'No que você é bom?', 'O que te atrapalha?', 'O que você herda?'];
    let corpo = '';
    if (passo === 0) {
      corpo = `<div class="quadro"><h3>Nome</h3><input class="campo" maxlength="16" placeholder="Como te chamam?" autocomplete="off" value="${esc(e.nome)}" /></div>
        <div class="quadro"><h3>Como você nasce</h3><div class="opcoes">${opcao('modo', 'sorteio', 'Pela sorte', 'A origem e o defeito vêm sorteados, e você escolhe dois entre três talentos.', porSorteio)}${opcao('modo', 'livre', 'Por escolha', 'Você escolhe a origem, os dois talentos e o defeito.', !porSorteio)}</div></div>
        <div class="quadro"><h3>Origem</h3><div class="opcoes">${ORIGENS.filter((o) => !porSorteio || o.id === sorte.origem).map((o) => opcao('origem', o.id, o.nome, o.texto, e.origem === o.id)).join('')}</div></div>`;
    } else if (passo === 1) {
      corpo = `<div class="quadro"><h3>Talentos <span class="dica">(${e.talentos.length} de 2)</span></h3><div class="opcoes">${TALENTOS.filter((t) => !porSorteio || sorte.talentos.includes(t.id)).map((t) => opcao('talento', t.id, t.nome, t.texto, e.talentos.includes(t.id))).join('')}</div></div>`;
    } else if (passo === 3) {
      corpo = `<div class="quadro"><h3>Herança de ${esc(herancas[0].ancestral)}</h3><p class="dica">Escolha uma coisa que a vida anterior deixa para esta.</p><div class="opcoes">${herancas
        .map((h, i) => {
          const d = descreverHeranca(h);
          return opcao('heranca', String(i), d.titulo, d.texto, escolhaHeranca === i);
        })
        .join('')}${opcao('heranca', '-1', 'Nada', 'Começar do zero, sem nada da família.', escolhaHeranca === -1)}</div></div>${resumo()}`;
    } else {
      corpo = `<div class="quadro"><h3>Defeito <span class="dica">${porSorteio ? '(sorteado)' : '(escolha 1)'}</span></h3><div class="opcoes">${DEFEITOS.filter((d) => !porSorteio || d.id === sorte.defeito).map((d) => opcao('defeito', d.id, d.nome, d.texto, e.defeito === d.id)).join('')}</div></div>${resumo()}`;
    }
    app.innerHTML = `
      <div class="rolavel"><section class="tela entra">
        <div class="quadro corte"><h2>${titulos[passo]}</h2><p>Ano 312 da Fenda. Você tem 15 anos e nada além do que escolher agora.</p></div>
        <div class="passos">${Array.from({ length: ultimo + 1 }, (_, i) => i).map((i) => `<i class="${i <= passo ? 'feito' : ''}"></i>`).join('')}</div>
        ${corpo}
        <p class="erro" aria-live="polite"></p>
        <button class="botao primario" data-acao="avancar">${passo < ultimo ? 'Continuar' : 'Começar a vida'}</button>
        <button class="botao" data-acao="voltar">Voltar</button>
      </section></div>`;
    const erro = app.querySelector('.erro')!;
    const nome = app.querySelector<HTMLInputElement>('.campo');
    nome?.addEventListener('input', () => (e.nome = nome.value));
    app.querySelectorAll<HTMLButtonElement>('.opcao').forEach((b) =>
      b.addEventListener('click', () => {
        const { tipo, id } = b.dataset as { tipo: string; id: string };
        if (tipo === 'modo') {
          porSorteio = id === 'sorteio';
          aplicarModo();
        }
        if (tipo === 'origem' && !porSorteio) e.origem = id;
        if (tipo === 'defeito' && !porSorteio) e.defeito = id;
        if (tipo === 'heranca') {
          escolhaHeranca = Number(id);
          e.heranca = escolhaHeranca >= 0 ? herancas[escolhaHeranca] : undefined;
        }
        if (tipo === 'talento') e.talentos = e.talentos.includes(id) ? e.talentos.filter((x) => x !== id) : [...e.talentos, id].slice(-2);
        const topo = app.querySelector('.rolavel')!.scrollTop;
        desenhar();
        app.querySelector('.rolavel')!.scrollTop = topo;
      }),
    );
    app.querySelector('[data-acao="voltar"]')!.addEventListener('click', () => {
      if (passo === 0) voltar();
      else {
        passo -= 1;
        desenhar();
      }
    });
    app.querySelector('[data-acao="avancar"]')!.addEventListener('click', () => {
      const problema =
        passo === 0
          ? !e.nome.trim()
            ? 'Dê um nome ao personagem.'
            : !e.origem
              ? 'Escolha uma origem.'
              : null
          : passo === 1
            ? e.talentos.length !== 2
              ? 'Escolha dois talentos.'
              : null
            : passo === 2
              ? validarEscolhas(e)
              : null;
      if (problema) {
        erro.textContent = problema;
        return;
      }
      if (passo < ultimo) {
        passo += 1;
        desenhar();
        return;
      }
      const s = criarPersonagem(e);
      atualizarTecnicas(s);
      gastarSementeNascimento(ctx.legado);
      ctx.salvarLegado();
      ctx.estado = s;
      const origem = ORIGENS.find((o) => o.id === e.origem)!;
      ctx.ultimo = `${s.nome} começa a vida ${REGIOES[s.regiao].em}. ${origem.texto}`;
      ctx.aba = 'jornada';
      ctx.salvar();
      ctx.render();
    });
  };
  desenhar();
}
