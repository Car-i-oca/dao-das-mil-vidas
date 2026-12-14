# DEVLOG do Renascimento (Murim Quest 2.0)

## 2026-12-14 (segunda entrada) — Alcunha, traços que mudam as cenas, rostos e ritmo dos reinos
- **Pedido do Andre:** "continue adicionando, seja bem criterioso com meus pedidos, siga à risca e, sempre que possível, seja melhor do que eu pedi". Relidos os pedidos antigos dele: perfil de conduta como alcunha ("bem completo e funcional"), talentos, defeitos e origens com impacto determinante, opções diferentes conforme a trilha, personagens com rostos diferentes, cada reino como uma fase da vida.
- **Alcunha (`data/conduta.ts`, `data/conduta-marcas.ts`, `core/conduta.ts`):** três eixos de conduta (Palavra × Trapaça, Piedade × Crueldade, Disciplina × Fenda) somados das marcas (175 marcas com peso; 38 entraram agora em opções honestas e desonestas que não marcavam nada, para a Palavra cumprida ser tão alcançável quanto os outros sentidos). Em ±4 o mundo dá um nome, em ±9 o nome maior; 30 vitórias dão Cem Combates. 13 alcunhas, cada uma com efeito real (salário, laços, achados, perigo ao explorar, corrupção, rendimento do treino), nome do lugar onde a fama corre ("Mão Aberta do Baixio"), linha no diário, aviso na tela, quadro "Como chamam você" na aba Laços, barras dos três eixos no Diário, frase no epílogo, nome na linhagem e conquista nova (18 no total).
- **104 opções extras (`data/opcoes-*.ts`):** 42 por talento e defeito, 35 por origem e caminho de seita, 27 por alcunha. Aparecem só para quem tem o traço, com o nome dele em cima do botão, no máximo duas por cena.
- **Rostos (`ui/retrato.ts`):** retratos em SVG feitos à mão para os 10 NPCs e os 4 rivais (cabelo, olhos, barba, rugas, cicatriz, véu, adereços e cores próprios), na aba Laços e nas cenas em que a pessoa aparece.
- **Ritmo dos reinos:** o bônus do Lago das Sete Agulhas agora só vale até o Núcleo (reino 3), e o Vazio pede 5 anos na Grande Circulação (save antigo sem a marca não fica preso). A corrupção passou a sortear a fração (3 × 0,85 vira 3 ou 2), para os modificadores pequenos pesarem nas doses pequenas.
- **Save v6:** campo `alcunha`; saves v5 carregam (teste).
- **Revisores separados:** 73 correções nas opções extras (23 promessas e incoerências, 34 textos genéricos ou repetidos, 5 de equilíbrio, 11 de português) e 13 nos textos da alcunha (efeitos escritos conferidos contra os modificadores).
- **Bot estratégico (200 vidas):** reinos 1 a 3 iguais (18,9/28,4/34,1 anos); reino 4 em 53% das vidas aos 38,4 anos; reino 5 em 5% aos 44,2 (antes desta entrada, 7% aos 38,7, um ano depois do reino 4); mesmo reino 70%, um acima 21%.
- **Faltou:** prints nos 4 tamanhos (a nuvem não tem navegador); conferido por teste: opção até 70 caracteres, resultado até 380, selo até 26. O sentido Disciplina da Fenda é agora o mais difícil de levar ao nome maior. Jogar no celular.
- **Build:** `test2` 57 OK · `build` OK · estratégico 200 vidas OK.

## 2026-12-14 — Regiões novas e ecos das marcas
- **Pedido do Andre:** escrever os eventos das marcas que nunca voltavam e criar regiões novas, porque havia poucas e, por isso, poucas escolhas. Trabalho na branch `feat/regioes-e-ecos`, sem merge no `main` até o Andre aprovar.
- **Regiões (3 novas, 11 no total):** Seoha, a Cidade Vazia (ruínas da febre; explorar tem 15% de chance de +3 de corrupção), Minas de Cheolsan (salário 7, galerias perigosas) e Lago das Sete Agulhas (+8% de chance de rompimento). Cada uma tem rotas nos dois sentidos, posição no mapa, cenário 3D, clima e trilha, inimigos próprios (6 novos, entre eles o verme das galerias), mercado, página no Codex e uma NPC ou NPC com arco: Ma Jin-sol, Ban Gi-tae e Bok Ye-rin.
- **Eventos:** 76 novos (14 em Seoha, 15 em Cheolsan, 15 no Lago, 15 + 17 ecos em `eventos-ecos-3.ts` e `eventos-ecos-4.ts`). Marcas que ninguém lia: de 52 para 2 (`desceu-a-dezessete` e `lamina-sem-dono`, lidas só pelo contexto).
- **Save v5:** as marcas guardam a semana em que foram feitas (`quando`), para os ecos saberem há quanto tempo algo aconteceu. Saves v4 carregam e as marcas antigas contam como antigas (teste novo).
- **Revisores separados:** cerca de 45 correções (português, imagens repetidas, efeitos escondidos, gênero do jogador, contradições com os eventos de origem); um nome repetido trocado (o cartógrafo virou Yoon Pil-gyeom).
- **Bot estratégico (200 vidas), branch contra main:** reinos 1 a 3 iguais (18,9/28,2/33,6 contra 19,1/28,7/34,2 anos); reino 4 em 54% das vidas (antes 46%) e reino 5 em 7% (antes 2%), por causa do bônus do Lago e dos caminhos novos para o Leito e o segredo do Abade; lutas no mesmo reino 70% (antes 67%), um acima 21%. A agulheira renegada é fácil (95%).
- **Faltou:** prints nos 4 tamanhos (a nuvem desta sessão não tinha navegador). Conferido por script: título até 28 caracteres, texto até 348, opção até 60, resultado até 282, abaixo dos limites dos eventos que já passaram nos prints; o barco dos Ki no Lago tem uma opção sem continuação; jogar no celular.
- **Build:** `test2` 52 OK · `build` OK · estratégico 200 vidas OK.

## 2026-12-11 (execução semanal agendada) — F10: ecos de escolhas antigas
- **Contexto:** a 2.0 já é o `main` desde 04/12. O prompt agendado ainda manda trabalhar em `renascimento` e nunca fazer merge em `main`; o `CLAUDE.md` manda trabalhar em `feat/...` e fazer merge no `main`. Para não arriscar nenhum dos dois, o trabalho ficou na branch `feat/ecos`, sem merge: o Andre decide se entra no `main` (que gera o APK).
- **Feito:** lote 6 de eventos (`src2/data/eventos-ecos.ts`), com 17 "ecos": escolhas que antes só deixavam uma marca no personagem agora voltam de 1 a 5 anos depois, na região certa (a caixa lacrada de Harin, o rapaz do cais que vigia uma barcaça do Culto, a agulha da peregrina reconhecida no Bambuzal, o salvo-conduto no portão fechado de Yeonseong, a febre nas palafitas para quem aprendeu o caldo, o mercador de ossos roubado, os Mok descobrindo o veio de mica, o pedágio nas trilhas vendidas, o sino de gelo desafinado, a fera do ninho poupado que salva você e a mãe do ninho quebrado que caça você, os lobos da névoa e a presa, o desenho mostrado ao Abade, o febril acalmado no ritmo da chama, o irmão do febril abandonado, o cartaz em Yeonseong para quem saqueou a fronteira, e Yoo-seul de volta como sacerdotisa). Cada um é agendado na opção que deixa a marca e confere a marca antes de acontecer; algumas opções tiram a marca (vender a carta, devolver a agulha, queimar o desenho, jogar a presa).
- **Testes:** 49 (novo: cada eco é agendado por alguma opção, não vem cedo e volta na região certa). Marcas que ninguém lia: de 77 para 61.
- **Bot estratégico (200 vidas):** ritmo dos reinos e vitórias iguais ao de antes (mesmo reino 69%, um acima 21%); idade média na morte 65,0 (antes 65,9, dentro do ruído).
- **Prints:** `saves-e2e.ts` inclui os 3 ecos mais longos (com `E2E_ECOS=todos`, os 17), e `telas.cjs` fotografa o evento e o resultado. Rodado com os 17 nos 4 tamanhos: 0 vazamentos, 0 erros de JS.
- **Revisor separado:** corrigidos 1 caso de gênero do jogador, 3 promessas sem efeito (ferimentos não narrados, ameaça de Harin sem consequência), regências, 9 frases de efeito no fim, o recurso "alguém viu e conta a história" repetido 6 vezes, prêmios iguais de 45 de prata.
- **Ambiente:** o `node_modules` do PC é do Windows; testes e build rodaram numa cópia Linux (`npm ci`) e os prints no navegador da nuvem.
- **Faltou:** ainda há 61 marcas sem leitura; jogar no celular de verdade.
- **Build:** `test2` 49 OK · `build` OK · estratégico 200 vidas OK.
- **Consumo:** ~50 chamadas · ~720 linhas novas.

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

## 2026-12-04 — Tarefa 1: a 2.0 vira o jogo principal
- **Feito:** criadas `arquivo/v1` (main anterior), `arquivo/v1-dois-modos` (feat/dois-modos) e a tag `v1-final`, todas enviadas ao GitHub. Na branch `feat/troca-2-0`: removidos `src/`, `sim/`, `tools/e2e`, `tools/registro.mjs`, arte e áudio da 1.x e docs soltos; `index.html`, `vite.config.ts` e `tsconfig.json` da raiz agora são os da 2.0 (saída em `dist/`); `capacitor.config.json` mantém appId `app.cultivo.jogo` e nome "Murim Quest" (cor de fundo da 2.0), para o APK instalar por cima; `android.yml` roda `test2` + `build` e mantém assinatura, release `android-latest` e metadados de autoria (versionName 2.0.N); `pages.yml` também; `android-renascimento.yml` removido; `public/sw.js` virou um service worker de limpeza para quem tinha a 1.x instalada na web. `CLAUDE.md` (novo), `README.md`, `licencas.md` e `arquitetura.md` reescritos. `playwright-core` voltou às dependências (usado nos prints).
- **Base para a Tarefa 2 (bot estratégico, 200 vidas):** mesmo reino 92%, um reino acima 27%, dois acima 0%; reino 4 aos 37,8 anos (45% das vidas); prata média 179.
- **Build:** `test2` 45 OK · `build` OK · bot estratégico rodou.

## 2026-12-04 — Tarefa 2: combate mais difícil
- **Medido antes (bot estratégico, 300 vidas):** mesmo reino 92%, um reino acima 26%, dois acima 0%; idade média na morte 72,4 anos; saúde média ao vencer 65%.
- **IA dos inimigos (`combate.ts`, `data/inimigos.ts`):** cada inimigo tem um perfil. A *fera* (cobra, lobo, besta da Fenda) e o *colosso* (Guardião do abismo, Serpente do Leito) gastam um turno juntando força, e no seguinte sai um golpe pesado, sempre visível na tela; uma quebra no meio do preparo o desfaz e deixa o inimigo aberto, guarda segura e esquiva evita. O *lutador* e o *cavaleiro* olham o seu turno anterior (foco → guarda, guarda ou esquiva → golpe de ruptura, mesmo tipo repetido → contra-ataque) e às vezes percebem o que você vai fazer e trocam de movimento (o registro avisa). O *mestre* (anciãos, sacerdotisa, generais, rivais) faz tudo isso com mais frequência. Colossos e mestres se enfurecem abaixo de metade da vida (+20% de dano, o registro avisa).
- **Revisão independente (subagente):** apontou 1 promessa falsa (Faro de Bicho dizia 3 turnos mas dava 2; agora dura 3 de verdade), a dica de guarda/esquiva imprecisa, frases repetidas (agora há variantes para perceber a intenção e frase própria do golpe pesado), e que o inimigo trocava de movimento mesmo quando você já tinha lido a intenção (agora só troca quando a intenção estava escondida). Todos corrigidos.
- **Números:** inimigos ganham vida e ataque por reino (reino 0 ×1,15; reino 1 ×1,3 de vida e ×1,4 de ataque; reino 2+ ×1,75 de vida e ×1,9 de ataque); a vantagem por diferença de reino caiu de 1,4 para 1,25 por reino; Guardião ×2,3, Serpente ×1,8, besta da Fenda ×1,6, ancião ×1,3, rival ×1,4.
- **Técnicas novas (uma por caminho):** Palma que Detém (punho, reino 1, quebra), Parede de Vento (vento, reino 1, guarda), Corte Cruzado (lâmina, reino 3, quebra), Véu da Maré (lua, reino 3, esquiva que cura), Faro de Bicho (andarilho, reino 3, mostra a intenção por 3 turnos).
- **Save:** `VERSAO_SAVE` 3 → 4. Luta em andamento de save antigo ganha os campos novos; saves antigos recebem as técnicas novas que o reino já permite. Dois testes novos (golpe pesado e quebra; carregar save da versão 3 em plena luta).
- **Medido depois (800 vidas):** mesmo reino 70%, um reino acima 21%, dois acima ~1%; idade média na morte 70,2 anos (era 72,4); saúde média ao vencer 63%; ritmo dos reinos igual (reino 4 aos ~38 anos, 46% das vidas). Guardião do abismo 50% e Serpente do Leito 43% de vitória entre as lutas que o bot não abandonou.
- **Ferramentas:** `tools/e2e2/telas.cjs` agora usa `playwright-core` com o Edge; o save de luta dos prints mostra o Guardião juntando força.
- **Faltou:** o bot foge de lutas letais abaixo de 25% de vida, então a taxa dos chefes ignora as fugas; testar a dificuldade numa partida humana.
- **Build:** `test2` 47 OK · `build` OK.

## 2026-12-04 — Tarefa 3: mais conteúdo (80 eventos)
- **Feito:** a lista de eventos fixos passou de 30 para 80, escrita em 5 lotes de ~10 e separada por arquivo (`eventos-lamparina.ts`, `eventos-margens.ts`, `eventos-lamina-lua.ts`, `eventos-vento-cidade.ts`, `eventos-voltas.ts`). Prioridade cumprida: Mosteiro da Lamparina Fria (arco "A Lamparina que Não Apaga" + 6 eventos soltos) e Margens da Fenda (10 eventos). Um arco curto de 3–4 eventos por seita: Lâmina Serena (a Muralha de Espadas), Bambuzal da Lua (a noite da tigela) e Cavaleiros do Sétimo Vento (a última vitória do khan). Mais Cais dos Remadores e Yeonseong.
- **Consequências que voltam:** 20 eventos só acontecem por agenda, anos depois de uma escolha (a ninhada da cobra, o menino do cais já rapaz, o guarda que virou capitão, a carta de Yoo-seul, Mok Ha-rin cobrando, o escriturário solto, etc.). Cada um respeita as marcas da escolha que o agendou.
- **Cada opção tem consequência própria:** novo teste percorre todas as opções de todos os eventos e exige que cada uma mude o estado (atributo, prata, saúde, marca, agenda, relação...) e devolva um texto de resultado. Opções com custo usam `disponivel`/`exige`.
- **Revisão independente (subagente, 5 lotes):** apontou e foi corrigido: tempo no texto que não batia com `passar` (semanas), textos que prometiam efeito que o código não dava (favor em aberto, salvo-conduto "por um ano", Muralha que "diminuía a vida" sem alterar nada, prata que não saía), arcos que assumiam uma escolha que só existia em uma das rotas (agora ramificados por marcas), a traição ao khan sem custo (agora perde a seita, ganha 50 de prata e -20 de afeição do khan), estação errada nas descidas do khan, fechos morais e frases de efeito repetidas, ids e termos do mundo antigo (nenhum encontrado).
- **Telas:** `sim2/saves-e2e.ts` gera saves com os 8 eventos de texto mais longo, e `tools/e2e2/telas.cjs` os confere nos 4 tamanhos.
- **Medido (bot estratégico, 200 vidas):** ritmo dos reinos e vitórias iguais ao da Tarefa 2 (os eventos novos não mexem no combate).
- **Faltou:** várias marcas (`favor-de-harin`, `contratou-o-rapaz`, `agulha-da-peregrina`...) são só memória do personagem por enquanto, sem evento que as leia; retornos extras de Yeonseong e da Estepe; tela dedicada para ver o que o personagem já viveu.
- **Build:** `test2` 48 OK · `build` OK.

## 2026-12-04 — Tarefa 4: visual 3D de pacotes CC0 em todo o jogo
- **Pacotes:** KayKit Adventurers (Kay Lousberg, CC0) para os humanos e Quaternius (CC0, via Poly Pizza) para as feras. Fontes e links da licença em `docs/licencas.md`; crédito na tela de título.
- **Jogador por caminho:** Lâmina = Cavaleiro, Punho = Bárbaro, Lua = Mago, Vento = Ladino encapuzado, Andarilho = Ladino. Cada um com a arma do caminho (armas e escudos extras escondidos) e animações próprias (ataque, bloqueio, esquiva, feitiço, dano, morte, comemorar, sentar para meditar).
- **Inimigos:** humanos usam o modelo pelo id (ladrão = ladino, capanga/batedor/mestre das agulhas = encapuzado, discípulo/cavaleiro/ancião = cavaleiro, monge/general = bárbaro, rezador/sacerdotisa = mago); feras: lobo, cobra, dragão. Tudo com material toon e contorno de tinta (nas feras o contorno usa normais suavizadas e espessura por uniform).
- **Câmera de luta:** enquadra o inimigo na faixa visível entre os painéis de cima e de baixo (`setViewOffset`), então feras grandes não saem da tela.
- **Peso:** `tools/otimizar-modelos.mjs` (devDependency `@gltf-transform`) tira as animações que o jogo não usa: cada humano caiu de ~3,6 para ~2,5 MB.
- **Correção real achada nos prints:** ao retomar o jogo no meio de uma luta, o modelo do jogador não era trocado para o do caminho (ficava o ladino); agora `telaCombate` chama `definirJogador` antes de abrir a arena. Também silenciado o 404 do favicon.
- **Fallback:** o visual procedural continua no código (`?visual=proc`).
- **Prints:** `docs/renascimento/visual/` (antes/depois) e `visual/classes/` (as cinco classes).
- **Limites:** o cavaleiro inimigo e o jogador da Lâmina usam o mesmo modelo (espelho); o jogo ficou maior (~7 MB de modelos no APK); o crédito é só uma linha no rodapé da tela de título.
- **Build:** `test2` 48 OK · `build` OK · telas nos 4 tamanhos sem problema de layout · estratégico 200 vidas OK.

## 2026-12-11 (turno da noite) — Ecos: marcas órfãs ganham evento
- **Feito:** das 78 marcas que o jogo gravava e nenhum evento lia, 9 agora são lidas por eventos novos em `src2/data/eventos-ecos.ts` (Muralha jurada e recusada, a grande tigela e a traição ao Culto, a velha da feira, o arroz do inverno saqueado, a revanche de Eun-ho, o que Pyo vendeu, as cinzas do Tratado). Cada opção muda o estado e o teste que percorre todas as opções cobre os novos. **Texto novo para o Andre revisar.**
- **Faltou:** ~65 marcas ainda sem leitura (lista em `PLANO.md`).
- **Build:** `test2` 48 OK · `build` OK · estratégico 200 vidas OK (ritmo e combate iguais).
