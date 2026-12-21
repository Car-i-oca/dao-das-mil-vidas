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
- [x] Tarefa 3: 80 eventos fixos (Lamparina Fria e Margens priorizadas, um arco por seita, 20 consequências que voltam anos depois)
- [x] Tarefa 4: visual 3D de pacotes CC0 (KayKit e Quaternius): um personagem por caminho, modelos por inimigo, feras com contorno de tinta, câmera de luta enquadrada, crédito na tela de título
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

## Polimento de F1–F5 (feito)
- [x] O personagem 3D encena as ações da Jornada (treino, meditação com aura, caminhada)
- [x] Dicas táticas no combate (destaca a técnica que faz sentido no turno) e concordância de gênero nas frases
- [x] Tutorial curto na primeira vida; confirmação antes de abandonar uma vida; tela de fim com epílogo

## F6 — Mundo vivo (feito)
- [x] O mundo simula um ano a cada ano de jogo (`core/mundo.ts`): a Fenda alarga, seitas ganham e perdem poder, guerra entre a Lâmina e a Lua, invasão do Sétimo Vento, seitas que caem
- [x] 5 rivais da geração do jogador cultivam em paralelo, mudam de região, morrem em guerras ou de velhice; encontros e duelos com placar
- [x] NPCs guardam memórias do que o jogador fez e as citam
- [x] Voltar a uma região mostra o que mudou ("Enquanto você esteve fora") e a descrição muda com o estado do mundo
- [x] Aba Mundo: Fenda, poder das seitas, guerra, sua geração, notícias

## F7 — História (feito)
- [x] Consequências que voltam anos depois (família Ok, a volta da velha Gong, cinco invernos depois)
- [x] Arco do Tratado Partido (fragmento, pista, mergulho, cofre dos Mok, Tratado reunido)
- [x] Arco do Inverno do Sétimo Vento (defender, saquear, negociar a paz, ficar longe)
- [x] Arco do Leito Sem Céu com 3 finais (A Muralha, O Rio Devolvido, O Terceiro Golpe) + O Fundador + O Anônimo
- [x] Epílogo que conta o destino de quem cruzou a vida do jogador

## F8 — Áudio (feito)
- [x] Trilha generativa por região e para o combate, sintetizada na hora (cítara, flauta, bordão, tambores); sem arquivos de terceiros
- [x] Efeitos: golpes, defesa, esquiva, foco, evento (gongo), rompimento, falha, vitória, derrota, cliques
- [x] Música e efeitos liga/desliga na tela inicial (guardado no legado)

## F9 — Legado entre vidas (feito)
- [x] Linhagem com todas as vidas passadas
- [x] Herança: a próxima vida escolhe uma técnica, o manual da família, a bolsa ou o nome da família
- [x] Codex com 23 páginas (regiões, seitas, pessoas, bestas, mistérios)
- [x] 17 conquistas (18 desde 2026-12-14, com "O nome que fica")

## F10 — Polimento e balanceamento (feito)
- [x] Bot estratégico (`sim2/estrategico.ts`) que joga como gente: mede ritmo dos reinos, lutas por diferença de reino e alcance dos finais
- [x] Ritmo do cultivo: reino 1 aos ~19 anos, 2 aos ~27, 3 aos ~32, 4 aos ~38 (metade das vidas), 5 em ~5%
- [x] Lutas: mesmo reino ~93% de vitória para quem joga bem, um reino acima ~24%, dois acima ~0%; inimigos um reino abaixo caem sem luta
- [x] 5 inimigos de elite (reinos 3 a 5) que só aparecem quando o jogador está perto do nível deles
- [x] Economia: mercado (remédio, pílula de Qi, manual raro) e doação à seita; a prata média no fim da vida caiu de ~1.300 para ~150
- [x] Revisão de código independente: 10 bugs corrigidos (travamento com Qi negativo, botão de concluir durante animação, vida morta fora do legado, luta aberta com personagem morto, seita caída aceitando discípulos, guerra com seita destruída, causa de morte trocada, turno não salvo, toque duplo, saúde máxima defasada)
- [x] Celular: qualidade 3D adaptativa (baixa resolução e partículas abaixo de ~38 fps) e vibração nos golpes recebidos
- [x] Lote 3 de eventos (18/12): 18 eventos, 48 no total; reino, seita, origem e talentos mudam o desfecho
- [ ] Testar num celular de verdade e jogar partidas humanas (críticas do Andre)
- [x] Combate mais difícil (Tarefa 2, 2026-12-04): perfis de IA, golpe pesado com preparo, 5 técnicas novas, mesmo reino ~70% / um reino acima ~21%
- [x] **A 2.0 está pronta para o Andre avaliar e aprovar a troca pela 1.x.** Nada foi trocado.
- [x] Troca pela 1.x feita em 2026-12-04 (Tarefa 1): a 2.0 é o `main`; a 1.x está em `arquivo/v1` e na tag `v1-final`
- [x] Ecos (2026-12-11, branch `feat/ecos`): 17 escolhas que só deixavam marca agora voltam anos depois; faltam ~61 marcas sem leitura
- [x] Regiões novas e ecos (2026-12-14, branch `feat/regioes-e-ecos`): Seoha, Minas de Cheolsan e Lago das Sete Agulhas (11 regiões), 76 eventos novos; marcas sem leitura caíram de 52 para 2
- [x] Alcunha pelo perfil de conduta (2026-12-14, mesma branch): 3 eixos, 13 alcunhas com efeito, aviso, quadro, epílogo e linhagem; save v6
- [x] Talentos, defeitos, origens, caminhos e alcunhas abrem opções próprias nas cenas: 104 opções extras
- [x] Rostos diferentes para os NPCs e os rivais (SVG)
- [x] Reino 4 como fase da vida: 5 anos antes do Vazio; bônus do Lago só até o reino 3
- [x] Prints da alcunha, dos rostos e das opções extras nos 4 tamanhos (2026-12-15, pelo GitHub Actions: 0 problemas, 0 erros)
- [x] Cenas para quem é de fora (2026-12-15, branch `feat/melhorias-15-12`): 48 cenas e voltas em 11 regiões, mais 2 para os discípulos da Lâmina Serena em Ohak e 2 para os monges da Lamparina Fria, mais 2 em Ohak, 2 na Lamparina e 1 na Estepe para quem é de fora no fim do dia, 31 opções extras por origem, talento e defeito; nenhuma região abaixo de 7 cenas livres para quem é de fora
- [x] Gênero do jogador: varredura do jogo inteiro, 45 frases neutras
- [ ] Equilibrar as seitas: no bot, Lamparina Fria chega ao reino 4 em cerca de 62% das vidas, a Lâmina Serena em 33%, o Sétimo Vento entre 5% e 19% e a Lua Afogada em 3% a 4%, com morte perto dos 48, presa no reino 3 pelos meridianos podres e morta nas Margens (`TRACOS=1`)
- [x] Nascer pela sorte (2026-12-15): origem e defeito sorteados, 2 de 3 talentos, com afinidade por origem, sem anulação e com piso para a Febre Herdada; escolha livre continua
- [x] Voltar ao título mantém a mesma sorte (2026-12-15, pedido do Andre): a semente fica no legado até a vida começar
- [x] Rodada visual (2026-12-15): céu, nuvens, sombras, clima por região, impacto nos golpes, barras e avisos animados, ícones, diário e codex
- [ ] Jogar o APK no celular para sentir o peso do 3D novo (clima, céu e sombras) num aparelho fraco
- [ ] Decidir se os defeitos devem pesar mais na cultivação: no bot, Meridiano Torto, Fama de Ladrão e Estrela Torta ficam perto da média, e a Febre Herdada derruba o reino 4 para 25% a 33%
- [ ] Decidir nomes de origem e títulos com gênero ("Filho dos arrozais", "Órfão dos canais", "O Fundador", "O Anônimo", "Caçador do abismo")
- [x] Versão única 2.1.0 (2026-12-20, branch `feat/versao-unica`): main, PR #2, PR #3 e o lote 3 de 18/12 juntos; auditoria com cenas irmãs, gênero, conduta e rosto do Yeom; 10 ecos para as escolhas do lote 3
- [x] Personagem 3D numa janela fixa, sem texto por cima (2026-12-20, pedido do Andre)
- [x] Corpos adultos com cara de manhwa (Quaternius, CC0), meditação de pernas cruzadas e corpo que muda com a idade (2026-12-21, pedido do Andre)
- [x] Jornada e eventos sem rolagem: ações em grade, folhas por cima e texto em páginas (2026-12-21, pedido do Andre)
- [ ] Mundo em volta combinar com os corpos novos (o Andre achou estranho; pacotes de natureza e vila na branch `assets/packs-adultos`)
- [ ] Arma na mão dos corpos adultos e inimigos humanos com corpo adulto
- [ ] Abas Cultivo, Mundo e Diário sem rolagem
