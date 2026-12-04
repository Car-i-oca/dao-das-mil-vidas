# Roteiro do Renascimento (Murim Quest 2.0)

Legenda: [x] feito · [~] em andamento · [ ] a fazer

## F0 — Visão, mundo, arquitetura e esqueleto
- [x] `visao.md`, `mundo.md`, `arquitetura.md`, `roteiro.md`, `DEVLOG.md`
- [x] Branch `renascimento`, `src2/` com entrada e build próprios
- [x] Tela inicial com cena 3D (Three.js): montanhas low-poly, a Fenda brilhando, partículas de Qi
- [x] Núcleo testável: RNG com semente, estado, save versionado com migração
- [x] Workflow do APK de teste (appId e nome próprios)

## F1 — Loop novo (feito)
- [x] Criação de personagem em 3 passos: nome e origem, 2 talentos, 1 defeito (todos com efeito mecânico medido pelo bot)
- [x] Mapa de Daeryun (SVG tocável) com rotas; viajar gasta tempo; cavalo e barco mudam o tempo
- [x] Calendário: ações gastam semanas/meses; estações, idade e velhice
- [x] Ações: treinar corpo, meditar (Fluxo e Qi), estudar, trabalhar, explorar (com lutas), criar laços, descansar
- [x] 4 seitas com exigências próprias e bônus de treino na sede; reputação por região
- [x] NPCs nomeados com afeição (aba Laços)
- [x] 19 eventos escritos à mão, incluindo eventos ligados à seita do jogador, ao rival e ao Tratado Partido
- [x] Bot que joga vidas inteiras e mede o efeito de cada origem, talento, defeito e trilha

## F2 — Cultivo (feito)
- [x] 12 meridianos (fechado, aberto, corrompido), abertos com Qi e risco
- [x] 6 reinos (Corpo Mortal → Retorno ao Vazio); rompimento com chance, falha que fere e corrompe, e risco de morte nos dois últimos
- [x] Cada reino muda o jogo: +atributos, +saúde, +12 anos de vida, inimigos dois reinos abaixo caem sem luta, dano escala com a diferença de reino
- [x] Reino 4 exige corrupção baixa; reino 5 exige um segredo do mundo (Abade, Leito ou Tratado)
- [x] Árvore de técnicas por trilha (5 trilhas × 5 reinos, bifurcações nos reinos 2 e 4)
- [x] Purificação no Mosteiro da Lamparina Fria
- [x] Cena de rompimento: barras de cinema, linhas de velocidade, espiral de Qi em 3D, letreiro carimbado

## F3 — Combate tático por turnos (feito)
- [x] Vida, Qi e postura; quebrar a postura atordoa
- [x] Tipos que se combinam: abertura → golpe/finalizador em dobro; guarda segura golpes e é quebrada por quebras; esquiva evita tudo menos quebra; foco recupera Qi e fortalece o próximo golpe; veneno
- [x] Leitura do oponente: chance de ver a intenção do inimigo (Mente; Andarilho lê melhor; Olho da Rua revela)
- [x] Cada trilha tem passiva própria; diferença de reino multiplica o dano
- [x] Derrota: bestas da Fenda matam (com chance de resgate); humanos ferem e roubam; fuga possível
- [x] 11 inimigos por região + o rival Cha Eun-ho, que fica mais forte com os anos

## F4 — Interface nova estilo manhwa (feito)
- [x] HUD fixo com barras, 4 abas (Jornada, Cultivo, Laços, Diário), corpo com meridianos tocáveis, mapa
- [x] Eventos em balão, escolha de técnica, tela de luta com números de dano, tremor de tela, avisos que somem
- [x] Transições de tela e animações de UI
- [x] Testado em 320×568, 360×640, 390×844 e 430×932 (`tools/e2e2/telas.cjs`): 0 vazamentos, 0 erros de JS

## F5 — 3D e animação (feito, primeira versão)
- [x] Personagens low-poly com cara de anime gerados por código (cabeça grande, olhos com brilho, mechas, túnica e faixa da trilha, arma por trilha) e bestas quadrúpedes
- [x] Animações procedurais: parado, andar, meditar, golpe, golpe pesado, defesa, esquiva, foco, dano, queda, vitória, rompimento
- [x] Cenário 3D por região (palafitas, muralhas, pinheiros, mosteiro com lanternas, bambuzal, tendas, ponte de corda, barcos)
- [x] Arena de combate com câmera própria, faíscas, aura de Qi, clarão e tremor; partículas num único sistema (700)
- [ ] Testar fluidez num celular intermediário de verdade (só foi testado no navegador do PC)
- [ ] Trocar personagens gerados por modelos CC0 com esqueleto, se ficarem melhores

## F6 — Mundo vivo
- [ ] Rivais que cultivam em paralelo; seitas que sobem e caem; NPCs com memória

## F7 — História
- [ ] Arcos 1–5 ramificados, diálogos com memória, finais

## F8 — Áudio
- [ ] Trilha por região e por luta; efeitos sonoros

## F9 — Legado entre vidas
- [ ] Linhagem, herança, codex, conquistas

## F10 — Polimento e balanceamento
- [ ] Quando a 2.0 superar a 1.x: avisar o Andre para aprovar a troca (não trocar sozinho)
