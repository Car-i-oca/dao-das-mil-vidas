# Arquitetura do Murim Quest 2.0

## Princípio
Desde a troca, a 2.0 é o jogo principal do `main`. A 1.x ficou preservada em `arquivo/v1` e na tag `v1-final`. Raiz: `index.html`, `vite.config.ts`, `tsconfig.json`, saída em `dist/`.

## Stack
- **TypeScript + Vite 6** (o mesmo do projeto).
- **Three.js 0.170** (MIT) para cenas 3D, carregado sob demanda (`import('three')`) para a primeira tela aparecer rápido.
- **DOM + CSS** para toda a interface (HUD, painéis, diálogos): texto em DOM quebra linha certo e é fácil testar contra vazamento.
- **Capacitor 8** para o APK de teste (appId `app.cultivo.jogo`, nome "Murim Quest").

## Pastas
```
src2/
  index.html          entrada da 2.0 (raiz do Vite nesta build)
  main.ts             liga interface, cena e estado
  core/               lógica pura, sem DOM nem Three (testável em Node)
    rng.ts            gerador determinístico com semente (mulberry32)
    estado.ts         tipos do estado do jogo e criação de personagem
    tempo.ts          calendário (estações, anos, idade) e ações que gastam tempo
    save.ts           save versionado (chave própria) com migração
    cultivo.ts        meridianos, reinos, rompimento, árvore de técnicas
    combate.ts        combate por turnos (puro, sem DOM)
    eventos.ts        sorteio e resolução de eventos
    efeitos.ts        efeitos usados pelos eventos (afeição, corrupção, testes, memória, finais)
    mundo.ts          simulação anual do mundo (Fenda, seitas, guerras, rivais, notícias)
    legado.ts         linhagem, herança, codex e conquistas (chave murim-quest-2-legado)
    conduta.ts        perfil de conduta (3 eixos somados das marcas) e alcunha
  data/               conteúdo escrito à mão (regiões, origens, talentos, defeitos, eventos, seitas, técnicas, inimigos, NPCs, aparência; conduta e pesos das marcas; opcoes-*.ts: opções que só aparecem para um talento, defeito, origem, caminho ou alcunha)
  ui/                 telas DOM e estilo (criacao, jogo com abas, cenas, combate); retrato.ts: rostos em SVG dos NPCs e rivais
  audio/              som.ts: trilha generativa e efeitos com Web Audio (sem arquivos)
  three/              palco 3D: terreno, cenários por região, personagens animados, arena, partículas
sim2/                 testes e bot do 2.0 (rodam com tsx)
vite.config.2.ts      build da 2.0 → dist/
capacitor.2.json      config do APK de teste (copiada por cima no CI)
```

## Comandos
```
npm run dev2      # servidor local da 2.0
npm run build2    # tsc + vite build da 2.0 (dist/)
npm run test2     # testes do núcleo da 2.0
npm run bot2 -- 300                       # bot que joga vidas inteiras
node tools/e2e2/telas.cjs <pasta> <url> dist/e2e-saves.json   # prints nos 4 tamanhos de celular
```

## Save
- Chave própria: `murim-quest-2-save` (nunca colide com a 1.x).
- Campo `versao` no estado; `carregar()` aceita versões antigas e migra, e recusa dado corrompido sem quebrar o jogo.

## Desempenho no celular
- `renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))`; antialias só em telas de densidade baixa.
- Modelos low-poly gerados por código (sem downloads) ou GLB pequenos (< 300 KB cada) com textura de paleta única.
- Materiais `MeshToonMaterial` com rampa de 3 tons + contorno por casca invertida (efeito de tinta de manhwa).
- Partículas de Qi em um único `Points` com shader simples; no máximo ~600 partículas.
- A cena pausa (`setAnimationLoop(null)`) quando a aba fica oculta ou quando um painel cobre a tela inteira.
- Meta: 60 fps num celular intermediário; mínimo aceitável 30 fps.

## CI
`.github/workflows/android.yml`: em push no `main` roda `test2` e `build`, gera o APK assinado e publica na release `android-latest`. `pages.yml` publica a web no GitHub Pages.
