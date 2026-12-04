# Murim Quest 2.0 (Renascimento)

RPG de cultivação por vidas, em português do Brasil, no Reino de Daeryun e na Fenda. Autor: Andre Barbosa Vieira (aviso de autoria nunca sai do jogo, do `index.html` nem do APK).
A 1.x está preservada na branch `arquivo/v1` e na tag `v1-final` (e `arquivo/v1-dois-modos`). Não mexa nelas.

## Antes de qualquer coisa
Leia `docs/renascimento/roteiro.md`, `arquitetura.md`, `mundo.md` e as 2 últimas entradas de `DEVLOG.md`. Leia trechos com rg; não abra arquivos grandes inteiros.

## Mapa de pastas
- `index.html`, `vite.config.ts`, `tsconfig.json`: entrada e build (saída em `dist/`).
- `src2/core/`: lógica pura (rng, estado, tempo, save, cultivo, combate, eventos, efeitos, mundo, legado). Sem DOM nem Three.
- `src2/data/`: conteúdo escrito à mão (regiões, eventos, seitas, técnicas, inimigos, NPCs).
- `src2/ui/`: telas DOM e CSS. `src2/audio/`: som sintetizado. `src2/three/`: palco 3D.
- `sim2/`: testes (`teste.ts`), bots (`bot.ts`, `estrategico.ts`) e saves para o e2e (`saves-e2e.ts`).
- `tools/e2e2/telas.cjs`: prints nos 4 tamanhos de celular. `docs/renascimento/`: visão, mundo, arquitetura, roteiro, DEVLOG.
- `capacitor.config.json` (appId `app.cultivo.jogo`, nome "Murim Quest", webDir `dist`), `assets/` (ícones do APK), `public/sw.js` (limpa o service worker da 1.x).

## Comandos
- `npm run dev`: servidor local. `npm run build` (ou `build2`): tsc + vite.
- `npm run test2`: testes do núcleo. `npx tsx sim2/estrategico.ts 200`: bot estratégico (vitórias por reino, ritmo, finais).
- `npm run bot2 -- 300`: bot que joga vidas inteiras.
- Prints: `npm run build && npx tsx sim2/saves-e2e.ts dist/e2e-saves.json`, sirva `dist/` e rode `node tools/e2e2/telas.cjs <pasta> <url> dist/e2e-saves.json`.

## Regras permanentes
- Tudo em português do Brasil. Mundo, nomes e histórias seguem `docs/renascimento/mundo.md`; nada do mundo antigo (Jianghu, Pedra Baixa, Clã Gwon, Hwayang, Im Seol, Seo Yun, Baek Mu-jin, Jang Hwa-ryeon).
- Nunca force push, nunca apagar branches, nunca remover o aviso de autoria do Andre.
- Asset de terceiros só com licença livre para uso comercial (preferir CC0), registrado em `docs/licencas.md` com fonte e link da licença.
- Sem IA paga em tempo de jogo: todo texto é escrito durante o desenvolvimento.
- Texto nunca vaza dos quadros nem da tela (320×568, 360×640, 390×844, 430×932).
- Antes de cada commit: `npm run test2`, `npm run build` e `npx tsx sim2/estrategico.ts 200`. Commits pequenos, um por entrega, push logo depois.
- Mudou o formato do save: subir VERSAO_SAVE, migrar a anterior e testar o carregamento de um save antigo.
- Registre cada sessão no DEVLOG (data, feito, faltou, build) e marque o roteiro.
- Um subagente revisor, que não escreveu o texto, barra erro de português, texto genérico ou repetido e promessa que o código não cumpre.
- Fluxo de git: trabalhe em `feat/...` e faça merge no `main` quando o build estiver verde. Push no `main` gera o APK (release `android-latest`).
- Fora do escopo: modo Xianxia.
