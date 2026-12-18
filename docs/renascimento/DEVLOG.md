# DEVLOG do Renascimento (Murim Quest 2.0)

## 2026-12-18 — F10 (polimento): lote 3 de eventos
- **Feito:** 18 eventos novos em `src2/data/eventos-lote3.ts`, dois por região e duas consequências que voltam anos depois (os doze do dique, 10 anos depois; a menina do poço, 7 anos depois). Total: 48 eventos fixos, contra cerca de 40 na 1.x. Vários mudam com o reino (a greve do Cais termina sem luta no reino 2; a mãe-besta foge de quem está no reino 3; o eco do golpe só é ouvido do reino 3 em diante; as crianças do Baixio só procuram quem está no reino 2), com a seita (Yeom Sa-hyeon trata diferente quem é da Lâmina Serena), com a origem (quem vem da Estepe guia a caravana e fala com o khan na língua dele; mercador segue o contador de histórias) e com talentos (Língua de Seda facilita a negociação da greve). Dois NPCs novos na aba Laços: Yeom Sa-hyeon e Tae Ma-seok. Dois eventos mexem no poder do Culto da Lua Afogada no mundo vivo.
- **Bots:** o bot aleatório e o estratégico travavam no Mosteiro quando a corrupção estava alta e faltava prata para purificar (ação recusada sem passar tempo); corrigido nos dois. Bot (300 vidas): 48,7 eventos por vida (antes 36,4). Estratégico: ritmo de reinos igual ao de antes (reino 4 em ~43% das vidas, reino 5 em ~4%). Ainda sobram 2–3 vidas "vivas" no estratégico por outro laço do bot, que não afeta o jogo.
- **Testes:** 49 (4 novos: todas as opções do lote em todos os reinos, efeito do reino na greve e no ninho, agenda dos doze do dique, a menina do poço que volta e tira corrupção).
- **Prints:** telas novas (evento dos doze, tenda do khan, resultado e aba Laços) nos 4 tamanhos, conferidas por código. **Revisor separado:** 14 correções (regência, ambiguidades, repetições com outros eventos, um parêntese incompleto, uma contradição sobre as lanças grudadas).
- **Push:** esta execução agendada não tem permissão de push no GitHub (o repositório não está autorizado para a tarefa, e o shell do PC também não faz push). O commit ficou num arquivo de patch no PC: `C:\Users\Andre\Projects\dao-das-mil-vidas\renascimento-2026-12-18.patch` (aplicar na branch `renascimento` com `git am`).
- **Consumo:** ~45 chamadas · ~800 linhas (eventos, testes, bots, docs).
- **Build:** `build2` OK · `test2` OK · `build` da 1.x OK.

## 2026-12-04 — F10 (polimento e balanceamento)
- **Bot estratégico** novo (`sim2/estrategico.ts`, 200 vidas): reino 1/2/3/4/5 aos 18,8/26,5/32,3/38,0/35,9 anos (92/92/91/51/5% das vidas); vitórias por diferença de reino: +0 93%, +1 24%, +2 0%; finais alcançados: Terceiro Golpe 20, Fundador 66, Anônimo 16 (Muralha e Rio Devolvido cobertos por testes; o bot escolhe o Terceiro Golpe quando pode).
- **Balanceamento:** custo de meridiano cresce com o quadrado dos canais abertos e com o reino; Qi por meditação menor; primeiro rompimento pede 60% do Qi; inimigos mais fortes (ataque 8+15×reino); um reino abaixo cai sem luta; 5 inimigos de elite.
- **Economia:** mercado (Baixio, Cais, Yeonseong) e doação à seita.
- **Revisão de código independente:** 10 bugs corrigidos, 3 testes novos.
- **Celular:** qualidade 3D adaptativa; vibração nos golpes recebidos.
- **Revisor de texto:** a 5ª rodada (textos dos inimigos de elite e do mercado) não rodou porque o limite de uso do agente foi atingido; revisei esses textos manualmente.
- **Comparação com a 1.x:** a 2.0 tem mais sistemas (cultivo, combate tático, mundo vivo, legado, 3D, áudio) e conteúdo comparável no Murim (30 eventos fixos + rivais, contra cerca de 40 na 1.x). O Xianxia continua só na 1.x. **Pronta para o Andre aprovar a troca; nada foi trocado.**
- **Testes:** 45 · **Prints:** 27 telas × 4 tamanhos, 0 vazamentos, 0 erros · **Build:** `build2` OK, `build` da 1.x OK, TypeScript sem erros (o projeto não tem lint configurado).

## 2026-12-04 (madrugada seguinte, a pedido do Andre) — polimento de F1–F5 e F6 a F9
- **Polimento:** encenação 3D das ações, dicas táticas no combate, concordância de gênero (inimigas, rivais, meridianos, seitas), tutorial da primeira vida, confirmação antes de abandonar uma vida.
- **F6:** `core/mundo.ts` (simulação anual: Fenda, poder das seitas, guerra, invasão, quedas, 5 rivais em `data/rivais.ts`), memórias dos NPCs, notícias por região, descrições que mudam, aba Mundo. Save v3 com migração da v2.
- **F7:** agenda de consequências; arcos do Tratado Partido, do Inverno do Sétimo Vento e do Leito Sem Céu; 4 finais escritos + O Anônimo; epílogo (`data/finais.ts`). Total: 30 eventos fixos + encontros com rivais e lutos.
- **F8:** `src2/audio/som.ts`, trilha generativa por região e combate e 12 efeitos, tudo sintetizado com Web Audio (nenhum arquivo de terceiros).
- **F9:** `core/legado.ts` (linhagem, herança, conquistas), `data/codex.ts`, tela de Legado e passo de herança na criação.
- **Testes:** 41 testes; bot com 300 vidas seguidas e legado acumulado: reino médio 3,4; mortes: rompimento 36%, combate 25%, finais 26% (a maioria Fundador, porque o bot funda assim que pode); finais da Fenda são raros (A Muralha e O Rio Devolvido 2 vezes cada; O Terceiro Golpe exige o arco do Tratado inteiro e o bot não completou). Em média 0,3 seita cai por vida.
- **Prints:** 26 telas × 4 tamanhos, 0 vazamentos, 0 erros. **Revisor:** 4ª rodada; corrigidas frases montadas com sujeito trocado, gênero das rivais, plurais e 3 promessas sem efeito.
- **Faltou:** testar o áudio e o 3D num celular de verdade; F10 (polimento e balanceamento com partidas humanas).
- **Build:** `build2` OK · `test2` OK · `build` da 1.x OK.

## 2026-12-04 (noite, a pedido do Andre: "faz até o F5") — F1 a F5
- **F1:** fechada. Lote 2 de 9 eventos (Lamparina Fria, Cais, Margens, rival, um evento por seita), aba Laços com NPCs, mapa tocável, criação em 3 passos.
- **F2:** `core/cultivo.ts` — 12 meridianos, 6 reinos, rompimento (chance visível, falha fere e corrompe, risco de morte nos reinos 4 e 5), velhice adiada 12 anos por reino, árvore de técnicas (`data/tecnicas.ts`: 5 trilhas, 38 técnicas, bifurcações nos reinos 2 e 4), purificação.
- **F3:** `core/combate.ts` — combate por turnos com vida, Qi, postura, aberturas, guardas, quebras, esquivas, foco, veneno, leitura da intenção do inimigo, passivas por trilha e diferença de reino; 11 inimigos + rival (`data/inimigos.ts`). Explorar agora leva a lutas; inimigos dois reinos abaixo caem sem luta.
- **F4:** interface refeita (`src2/ui/`): HUD, abas, corpo com meridianos, cena de rompimento cinematográfica, tela de luta com números de dano e tremor, avisos. Prints automáticos nos 4 tamanhos (`tools/e2e2/telas.cjs` + `sim2/saves-e2e.ts`): 0 vazamentos, 0 erros.
- **F5:** `src2/three/` — personagens e bestas low-poly gerados por código com contorno de tinta, 12 animações procedurais, cenário por região, arena com câmera, faíscas, aura e clarão; Three.js carregado à parte (o jogo abre com 90 KB de JS e o 3D chega depois).
- **Save:** versão 2, com migração da versão 1 (teste).
- **Testes:** 31 testes; bot (300 vidas): idade média 70, reino médio 3,4, reino 5 em 14% das vidas de um bot que só cultiva; mortes: combate 30%, rompimento 30%, velhice 29%. Sangue Frio corta a corrupção média de 42 para 28; Faro para o Perigo sobe a idade média de 70 para 81.
- **Revisor separado:** 3 rodadas; corrigidas promessas de texto que o código não cumpria (Faro, Estrela Torta, Selo da Muralha, passiva do Vento, Sangue Frio agora vale para toda corrupção), concordância de seitas, inimigas e meridianos, e incoerências do mundo.
- **Faltou:** testar a fluidez do 3D num celular real; som (F8).
- **Build:** `build2` OK · `test2` OK · `build` da 1.x OK.

## 2026-12-04 (tarde, com o Andre presente) — F1: eventos e seitas
- **Push:** o commit da F0 (352bb1d) foi enviado pelo Git GUI no PC do Andre (o shell do Cowork não tem permissão de push).
- **Feito:** motor de eventos (`src2/core/eventos.ts`): depois de cada ação, 35% de chance de abrir um evento da região; a Cheia do Baixio é garantida na primeira ação no Baixio. Primeiro lote de 10 eventos escritos à mão, com consequências que ficam: marcas lidas depois (carta da velha Gong abre a Lâmina Serena; cavalo encurta viagens; quem fugiu da Cheia perde a confiança de Eun-ho), afeição de NPCs, reputação, corrupção. 4 seitas com regras de entrada diferentes (Lâmina Serena: Corpo 8 e reputação em Ohak ou carta; Lamparina Fria: Fluxo 7; Lua Afogada: precisa de Qi selvagem no corpo; Sétimo Vento: cavalo e Corpo 9, ou sangue da estepe) e bônus de 40% no treino do atributo da seita na sede. Save carrega os campos novos (npcs, seita, eventos vistos, evento aberto).
- **Testes:** 22 testes; bot: 9,4 eventos por vida, 99% entram em alguma seita (o bot sorteia ações; a Lua Afogada é a mais comum porque ele explora muito as Margens).
- **Prints:** tela de evento nos 4 tamanhos, 0 vazamentos, 0 erros de JS. Revisor separado: corrigidos tempo que não passava em eventos longos, marca com nome errado e 4 ajustes de português.
- **Faltou:** tela de laços com os NPCs, segundo lote de eventos, bot com metas de impacto por escolha.
- **Build:** `build2` OK · `test2` OK.

## 2026-12-04 — F0 completa, F1 começada
- **Contexto:** a execução agendada da madrugada não conseguiu trabalhar (o PC ficou offline por mais de 4 horas). O Andre liberou a exclusão de arquivos para o git e pediu para seguir à tarde.
- **Feito (F0):** branch `renascimento` criada a partir de `main`. `visao.md`, `mundo.md` (Reino de Daeryun e a Fenda: 8 regiões, 6 facções, 8 personagens, mistérios, 5 arcos, 5 finais), `arquitetura.md` e `roteiro.md`. App 2.0 separado em `src2/` (entrada, `vite.config.2.ts` → `dist2/`, `tsconfig.2.json`), cena 3D Three.js carregada sob demanda (terreno low-poly toon partido pela Fenda brilhante, montanhas com contorno de tinta, cultivador meditando, Qi subindo em partículas, cores que mudam por região, pausa com a aba oculta). Workflow `android-renascimento.yml`: push em `renascimento` gera um APK "Murim Quest 2.0 (teste)" com o appId `app.cultivo.jogo.renascimento` e publica na pré-release `renascimento-latest`. O workflow e a release da 1.x não mudaram.
- **Feito (F1, parte):** criação de personagem (nome, 5 origens, 8 talentos à escolha de 2, 6 defeitos à escolha de 1, todos com efeito mecânico), calendário (48 semanas/ano, estações, Ano 312 da Fenda), ações treinar corpo/meditar/estudar/trabalhar/explorar/criar laços/descansar/viajar, reputação por região, morte por velhice (depois dos 55), por ferimentos ou pela febre de Qi (corrupção 100), save próprio `murim-quest-2-save` com versão, migração e recusa de dado corrompido.
- **Testes:** `npm run test2` (16 testes do núcleo) e `npm run bot2 -- 400` (bot joga vidas inteiras). O bot achou que o treino do corpo deixava viver até os 147 anos; corrigido com velhice probabilística e rendimento decrescente (idade média final agora ~67).
- **Prints:** Playwright em 320×568, 360×640, 390×844 e 430×932 (título, criação, jogo): 0 vazamentos, 0 erros de JS. Corrigidos: o botão Menu esticava o HUD, o texto das barras cortava, o logo cobria o personagem 3D.
- **Faltou (F1):** eventos escritos por região, laços com NPCs nomeados, pedir entrada em seitas, o bot medir impacto por escolha com metas.
- **Build:** `build2` OK · `test2` OK · `build` da 1.x OK (conferido antes do commit).
- **Consumo:** ~45 chamadas · ~1.900 linhas novas (docs + código + testes).
- **Próximo:** terminar a F1 (eventos do Baixio e da Cidade Murada, seitas, NPCs com afeição) e começar a F2 (meridianos e reinos).
