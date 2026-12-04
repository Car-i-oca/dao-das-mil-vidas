# Murim Quest 2.0 — Renascimento

RPG de cultivação em português do Brasil. Você vive várias vidas no Reino de Daeryun, à beira da Fenda: treina o corpo, abre meridianos, entra numa seita, luta por turnos, rompe reinos e deixa um legado para a vida seguinte. Cenas em 3D, interface estilo manhwa, trilha e efeitos sintetizados na hora.

© 2026 Andre Barbosa Vieira. Todos os direitos reservados (ver `LICENSE`).

## Jogar
- Web: <https://car-i-oca.github.io/dao-das-mil-vidas/>
- Android: baixe o APK na release **android-latest** (gerado a cada push no `main`). Instala por cima da versão anterior (mesmo appId `app.cultivo.jogo`).

## Desenvolver
```bash
npm ci
npm run dev        # servidor local
npm run build      # tsc + vite (dist/)
npm run test2      # testes do núcleo
npx tsx sim2/estrategico.ts 200   # bot estratégico: vitórias por reino, ritmo, finais
npm run bot2 -- 300               # bot que joga vidas inteiras
```
Mapa de pastas, regras e fluxo de trabalho: `CLAUDE.md`. Visão, mundo e roteiro: `docs/renascimento/`.

## Versões antigas
A 1.x (Jianghu) está preservada na branch `arquivo/v1` e na tag `v1-final`.
