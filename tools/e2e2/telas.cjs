// Uso: npm run build2 && npx tsx sim2/saves-e2e.ts dist/e2e-saves.json && (cd dist && python3 -m http.server 8765) &
//      node tools/e2e2/telas.cjs <pasta-dos-prints> http://localhost:8765 dist/e2e-saves.json
// Prints e checagem de layout das telas do Murim Quest 2.0 nos 4 tamanhos de celular.
const { chromium } = require('playwright-core');
const fs = require('fs');
const out = process.argv[2];
const base = process.argv[3] || 'http://localhost:8765';
const tamanhos = [[320, 568], [360, 640], [390, 844], [430, 932]];
const verificar = () => {
  const ruins = [];
  const W = window.innerWidth, H = window.innerHeight;
  for (const el of document.querySelectorAll('#app *, .aviso')) {
    if (el.closest('svg') && el.tagName !== 'svg') continue;
    if (el.closest('.cinema') && !el.matches('.letreiro b, .letreiro span')) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right > W + 1 || r.left < -1) ruins.push(`fora da tela: ${el.tagName}.${el.className?.baseVal ?? el.className} ${Math.round(r.left)}-${Math.round(r.right)}`);
    const cs = getComputedStyle(el);
    if (el.scrollWidth > el.clientWidth + 1 && !['auto', 'scroll', 'hidden'].includes(cs.overflowX) && el.tagName !== 'INPUT') ruins.push(`vaza: ${el.tagName}.${el.className} "${(el.textContent || '').slice(0, 30)}"`);
  }
  const topo = document.querySelector('.luta-topo'), baseL = document.querySelector('.luta-base');
  if (topo && baseL) {
    const a = topo.getBoundingClientRect(), b = baseL.getBoundingClientRect();
    if (b.top - a.bottom < 90) ruins.push(`luta: sobra só ${Math.round(b.top - a.bottom)}px para o 3D`);
    if (b.bottom > H + 1) ruins.push('luta: base sai da tela');
  }
  return ruins;
};
(async () => {
  const saves = JSON.parse(fs.readFileSync(process.argv[4], 'utf8'));
  const b = await chromium.launch({ channel: process.env.NAVEGADOR || 'msedge', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let problemas = 0;
  for (const [w, h] of tamanhos) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    const erros = [];
    p.on('pageerror', (e) => erros.push(e.message));
    p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
    const shot = async (nome) => {
      await p.waitForTimeout(350);
      await p.screenshot({ path: `${out}/${w}x${h}-${nome}.png` });
      if (/^(11|15)-/.test(nome)) return; // meio de animação
      const r = await p.evaluate(verificar);
      if (r.length) { problemas += r.length; console.log(w, nome, r.slice(0, 4)); }
    };
    const carregar = async (save) => {
      await p.goto(`${base}/index.html`);
      await p.evaluate((s) => localStorage.setItem('murim-quest-2-save', s), save);
      await p.goto(`${base}/index.html`);
      await p.waitForTimeout(1500);
      await p.waitForSelector('[data-acao="continuar"]', { timeout: 8000 }).catch(async () => { await p.screenshot({ path: `${out}/falha-carregar.png` }); console.log(await p.evaluate(() => document.body.innerText.slice(0, 200))); });
      await p.click('[data-acao="continuar"]');
      await p.waitForTimeout(600);
    };
    // protótipo: telas sem rolagem e personagem no traço de manhwa
    for (const m of ['personagem&fase=crianca', 'personagem&fase=jovem', 'personagem', 'personagem&fase=idoso', 'personagem&trilha=lua&fase=idoso', 'meditar&fase=idoso', 'luta', 'jornada']) {
      await p.goto(`${base}/index.html?mock=${m}`);
      await p.waitForTimeout(m === 'luta' ? 5000 : 4500);
      await shot(`00-mock-${m.replace(/[&=]/g, '-')}`);
      if (m.startsWith('personagem')) console.log('DEPURAR', w, await p.evaluate(() => window.depurar && window.depurar()));
    }
    if ((process.env.GITHUB_REF_NAME || '').includes('prototipo')) { console.log(w, h, 'erros JS:', erros.length ? erros.slice(0, 3) : 'nenhum'); await ctx.close(); continue; } // protótipo: só as telas do mock
    await p.goto(`${base}/index.html`);
    await p.waitForTimeout(2000);
    await shot('01-titulo');
    await p.click('[data-acao="nova"]');
    await p.fill('.campo', 'Wol-ha Bae-seong');
    await shot('02-criacao-sorte');
    await p.click('[data-tipo="modo"][data-id="livre"]');
    await p.click('[data-tipo="origem"][data-id="canais"]');
    await shot('02-criacao-1');
    await p.click('[data-acao="avancar"]');
    await p.click('[data-tipo="talento"][data-id="meridianos-largos"]');
    await p.click('[data-tipo="talento"][data-id="lingua-seda"]');
    await p.click('[data-acao="avancar"]');
    await p.click('[data-tipo="defeito"][data-id="febre-herdada"]');
    await p.evaluate(() => document.querySelector('.rolavel').scrollTop = 9999);
    await shot('03-criacao-3');
    await p.click('[data-acao="avancar"]');
    await shot('04-jornada');
    await p.click('[data-acao="trabalhar"]');
    await shot('05-evento');
    await p.click('[data-opcao="1"]');
    await p.evaluate(() => document.querySelector('.rolavel').scrollTop = 9999);
    await shot('06-jornada-mapa');
    await carregar(saves.cultivo);
    await p.click('[data-aba="cultivo"]');
    await shot('07-cultivo');
    await p.evaluate(() => document.querySelector('.rolavel').scrollTop = 9999);
    await shot('08-cultivo-tecnicas');
    await p.click('[data-aba="lacos"]');
    await shot('09-lacos');
    await p.click('[data-aba="diario"]');
    await shot('10-diario');
    await p.click('[data-aba="cultivo"]');
    await p.click('[data-acao="romper"]');
    await p.waitForTimeout(1500);
    await shot('11-rompimento');
    await p.waitForTimeout(2600);
    await shot('12-rompimento-letreiro');
    await carregar(saves.arvore);
    await shot('13-arvore');
    await carregar(saves.lutaInicio);
    await shot('16-luta-inicio');
    await carregar(saves.luta);
    await shot('14-luta');
    await p.click('[data-tec="lamina-abre"]');
    await p.waitForTimeout(500);
    await shot('15-luta-golpe');
    await p.waitForTimeout(2200);
    await shot('15b-luta-depois');
    await carregar(saves.mundo);
    await p.evaluate(() => document.querySelector('.rolavel').scrollTop = 700);
    await shot('16b-jornada-mercado');
    await p.click('[data-aba="lacos"]');
    await shot('17-mundo');
    await p.evaluate(() => document.querySelector('.rolavel').scrollTop = 9999);
    await shot('18-mundo-fim');
    for (let i = 0; i < 8; i++) {
      await carregar(saves['evento' + i]);
      await shot('30-evento-longo-' + i);
    }
    for (let i = 0; saves['eco' + i]; i++) {
      await carregar(saves['eco' + i]);
      await shot('31-eco-' + i);
      await p.click('[data-opcao]:not([disabled])');
      await p.waitForTimeout(400);
      await shot('31-eco-' + i + '-resultado');
    }
    if (saves.alcunha) {
      await carregar(saves.alcunha);
      await p.click('[data-aba="lacos"]');
      await shot('32-alcunha-lacos');
      await p.evaluate(() => document.querySelector('.rolavel').scrollTop = 9999);
      await shot('32b-lacos-rostos');
      await p.click('[data-aba="diario"]');
      await shot('32c-diario-eixos');
    }
    for (let i = 0; saves['extra' + i]; i++) {
      await carregar(saves['extra' + i]);
      await p.evaluate(() => document.querySelector('.rolavel').scrollTop = 9999);
      await shot('33-opcoes-extras-' + i);
    }
    await carregar(saves.leito);
    await shot('19-leito');
    await p.click('[data-opcao="2"]');
    await p.waitForTimeout(500);
    await shot('20-final');
    await p.evaluate(() => document.querySelector('.rolavel').scrollTop = 9999);
    await shot('21-final-fim');
    await carregar(saves.doze);
    await shot('21b-evento-doze');
    await carregar(saves.khan);
    await shot('21c-evento-khan');
    await p.click('[data-opcao="0"]');
    await p.waitForTimeout(500);
    await shot('21d-evento-khan-resultado');
    await p.click('[data-aba="lacos"]');
    await shot('21e-lacos-yeom-tae');
    await p.evaluate((l) => { localStorage.clear(); localStorage.setItem('murim-quest-2-legado', l); }, saves.legado);
    await p.goto(`${base}/index.html`);
    await p.waitForTimeout(1200);
    await shot('22-titulo-legado');
    await p.click('[data-acao="legado"]');
    await shot('23-linhagem');
    await p.click('[data-aba-l="codex"]');
    await shot('24-codex');
    await p.click('[data-aba-l="conquistas"]');
    await shot('25-conquistas');
    await p.click('[data-acao="voltar"]');
    await p.click('[data-acao="nova"]');
    await p.fill('.campo', 'Herdeiro');
    await p.click('[data-tipo="modo"][data-id="livre"]');
    await p.click('[data-tipo="origem"][data-id="arrozeiro"]');
    await p.click('[data-acao="avancar"]');
    await p.click('[data-tipo="talento"][data-id="ossos-ferro"]');
    await p.click('[data-tipo="talento"][data-id="passo-leve"]');
    await p.click('[data-acao="avancar"]');
    await p.click('[data-tipo="defeito"][data-id="azarado"]');
    await p.click('[data-acao="avancar"]');
    await p.click('[data-tipo="heranca"][data-id="0"]');
    await shot('26-heranca');
    console.log(w, h, 'erros JS:', erros.length ? erros.slice(0, 3) : 'nenhum');
    await ctx.close();
  }
  console.log('problemas de layout:', problemas);
  await b.close();
})();
