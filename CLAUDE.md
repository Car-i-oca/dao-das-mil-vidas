# Murim Quest 2.0 (Renascimento)

RPG de cultivação por vidas, em português do Brasil, no Reino de Daeryun e na Fenda. Autor: Andre Barbosa Vieira (aviso de autoria nunca sai do jogo, do `index.html` nem do APK).
A 1.x está preservada na branch `arquivo/v1` e na tag `v1-final` (e `arquivo/v1-dois-modos`). Não mexa nelas.

## Antes de qualquer coisa
Leia `docs/renascimento/roteiro.md`, `arquitetura.md`, `mundo.md` e as 2 últimas entradas de `DEVLOG.md`. Leia trechos com rg; não abra arquivos grandes inteiros.

`src2/core/` é lógica pura: sem DOM nem Three.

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
