// Uso: node tools/e2e2/antes-depois.cjs <pasta> http://localhost:8765 dist/e2e-saves.json
// Tira o mesmo quadro (luta contra humano) com o visual procedural (?visual=proc) e com o KayKit.
const { chromium } = require('playwright-core');
const fs = require('fs');
const [out, base, arq] = [process.argv[2], process.argv[3] || 'http://localhost:8765', process.argv[4]];
const saves = JSON.parse(fs.readFileSync(arq, 'utf8'));
(async () => {
  const b = await chromium.launch({ channel: process.env.NAVEGADOR || 'msedge', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const quadro of (process.env.QUADROS ? process.env.QUADROS.split(',') : ['lutaInicio', 'lutaLobo', 'lutaCobra', 'luta']))
  for (const [nome, qs] of (process.env.SO_DEPOIS ? [['depois', '']] : [['antes', '?visual=proc'], ['depois', '']])) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    const erros = [];
    p.on('pageerror', (e) => erros.push(e.message));
    p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
    await p.goto(`${base}/index.html${qs}`);
    await p.evaluate((s) => localStorage.setItem('murim-quest-2-save', s), saves[quadro]);
    await p.goto(`${base}/index.html${qs}`);
    await p.waitForSelector('[data-acao="continuar"]', { timeout: 8000 });
    await p.click('[data-acao="continuar"]');
    await p.waitForTimeout(4000);
    await p.screenshot({ path: `${out}/${nome}-${quadro}.png` });
    console.log(quadro, nome, erros.slice(0, 3));
    await ctx.close();
  }
  await b.close();
})();
