# Arquitetura do Murim Quest 2.0

## Princípio
A 2.0 vive **separada** da 1.x no mesmo repositório. A 1.x (`src/`, `index.html`, `vite.config.ts`, `capacitor.config.json`) não é tocada. A 2.0 tem raiz, build, save, appId e APK próprios.

## Stack
- **TypeScript + Vite 6** (o mesmo do projeto).
- **Three.js 0.170** (MIT) para cenas 3D, carregado sob demanda (`import('three')`) para a primeira tela aparecer rápido.
- **DOM + CSS** para toda a interface (HUD, painéis, diálogos): texto em DOM quebra linha certo e é fácil testar contra vazamento.
- **Capacitor 8** para o APK de teste (appId `app.cultivo.jogo.renascimento`, nome "Murim Quest 2.0 (teste)").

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
  data/               conteúdo escrito à mão (regiões, origens, talentos, defeitos, eventos, seitas, técnicas, inimigos, NPCs, aparência)
  ui/                 telas DOM e estilo (criacao, jogo com abas, cenas, combate)
  audio/              som.ts: trilha generativa e efeitos com Web Audio (sem arquivos)
  three/              palco 3D: terreno, cenários por região, personagens animados, arena, partículas
sim2/                 testes e bot do 2.0 (rodam com tsx)
vite.config.2.ts      build da 2.0 → dist2/
capacitor.2.json      config do APK de teste (copiada por cima no CI)
```

## Comandos
```
npm run dev2      # servidor local da 2.0
npm run build2    # tsc + vite build da 2.0 (dist2/)
npm run test2     # testes do núcleo da 2.0
npm run bot2 -- 300                       # bot que joga vidas inteiras
node tools/e2e2/telas.cjs <pasta> <url> dist2/e2e-saves.json   # prints nos 4 tamanhos de celular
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
`.github/workflows/android-renascimento.yml`: em push na branch `renascimento`, roda `test2`, `build2`, troca o `capacitor.config.json` pelo `capacitor.2.json`, aponta `webDir` para `dist2` e publica o APK de teste numa release `renascimento-latest` (pré-lançamento). O workflow da 1.x continua igual.
