# Licenças e dependências de terceiros

O jogo em si (código, textos, eventos, personagens, arte e documentação) é **Todos os direitos reservados © 2026 Andre Barbosa Vieira** (ver `LICENSE`).
A seguir, tudo o que vem de terceiros. Nada de terceiros é copiado para o jogo além do código das bibliotecas abaixo.

## Dependências de desenvolvimento (não vão para o jogo, exceto onde indicado)

| Pacote | Uso | Licença |
|---|---|---|
| `vite` | empacotador do site (o resultado é código próprio, minificado) | MIT |
| `typescript` | compilador e checagem de tipos | Apache-2.0 |
| `tsx` | executa os simuladores e validadores | MIT |
| `@types/node` | tipos para os scripts em Node | MIT |
| `playwright-core` | testes de navegador (só desenvolvimento) | Apache-2.0 |
| `@capacitor/core`, `@capacitor/android`, `@capacitor/cli` | empacota o site como APK; o tempo de execução do Capacitor vai dentro do APK | MIT |

As dependências indiretas (listadas em `package-lock.json`) têm licenças permissivas (MIT, ISC, BSD, Apache-2.0); confira com `npx license-checker` antes de qualquer distribuição comercial.

## Murim Quest 2.0 (jogo principal a partir da troca pela 1.x)

| Pacote / asset | Uso | Licença | Fonte |
|---|---|---|---|
| `three` 0.170.0 | motor 3D da 2.0 (vai dentro do jogo) | MIT | https://github.com/mrdoob/three.js |
| `@types/three` 0.170.0 | tipos para o TypeScript (só desenvolvimento) | MIT | DefinitelyTyped |

Cenários e partículas da 2.0 são **gerados por código** em `src2/three/` (originais). A música e os efeitos sonoros da 2.0 são **sintetizados em tempo real** por `src2/audio/som.ts` (originais, nenhum arquivo de áudio). Os personagens e feras em 3D vêm dos pacotes CC0 listados abaixo; texturas, sons e fontes de terceiros: nenhum.

### Modelos 3D (personagens e feras)

| Asset | Uso | Licença | Fonte |
|---|---|---|---|
| `Knight.glb` (KayKit : Adventurers Character Pack 1.0, Kay Lousberg) | trilha da Lâmina; discípulos, cavaleiros e anciões inimigos | CC0 1.0 | https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0 · licença: https://creativecommons.org/publicdomain/zero/1.0/ |
| `Barbarian.glb` (idem) | trilha do Punho; monges e generais inimigos | CC0 1.0 | idem |
| `Mage.glb` (idem) | trilha da Lua; rezadores e sacerdotisas inimigos | CC0 1.0 | idem |
| `Rogue_Hooded.glb` (idem) | trilha do Vento; batedores, capangas e mestres inimigos | CC0 1.0 | idem |
| `Rogue.glb` (idem) | trilha do Andarilho; ladrões e rivais inimigos | CC0 1.0 | idem |
| `Lobo.glb` ("Wolf", Quaternius, baixado do Poly Pizza) | fera: lobo da névoa, besta da Fenda | CC0 1.0 | https://poly.pizza/m/P1gU3Qkr9r · autor: https://quaternius.com · licença: https://creativecommons.org/publicdomain/zero/1.0/ |
| `Cobra.glb` ("Snake", Quaternius, baixado do Poly Pizza) | fera: cobra dos canais, Serpente do Leito | CC0 1.0 | https://poly.pizza/m/x9x0viZs8V · autor: https://quaternius.com · licença: https://creativecommons.org/publicdomain/zero/1.0/ |
| `Dragao.glb` ("Dragon", Quaternius, baixado do Poly Pizza) | fera: Guardião do abismo | CC0 1.0 | https://poly.pizza/m/VBvzjFIYws · autor: https://quaternius.com · licença: https://creativecommons.org/publicdomain/zero/1.0/ |
| `@gltf-transform/core` e `@gltf-transform/functions` | só desenvolvimento: `tools/otimizar-modelos.mjs` tira dos modelos do KayKit as animações que o jogo não usa; `tools/adultos/*.mjs` preparam os corpos adultos | MIT | https://github.com/donmccurdy/glTF-Transform |

### Corpos adultos do jogador (21/12/2026)

Todos de **Quaternius** (https://quaternius.com), versão gratuita "Standard" de cada pacote, sob **CC0 1.0** (https://creativecommons.org/publicdomain/zero/1.0/); a licença foi conferida no `License*.txt` de cada pacote. Os pacotes originais estão na branch `assets/packs-adultos` (pasta `assets/packs/`, com README); o jogo usa só as cópias reduzidas em `public/modelos/adulto/`, feitas por `tools/adultos/preparar.mjs` (texturas de cor em 512 px, sem mapas de relevo) e `tools/adultos/mascaras.mjs` (máscara da pele por baixo da roupa).

| Asset | Uso | Pacote |
|---|---|---|
| `corpo-m.glb`, `corpo-f.glb` | corpo do jogador | Universal Base Characters [Standard] |
| `cabelo-longo.glb`, `cabelo-coques.glb`, `cabelo-repartido.glb`, `cabelo-raspado.glb`, `barba.glb` | cabelos e barba | Universal Base Characters [Standard] |
| `roupa-campones-m/f.glb`, `roupa-patrulheiro-m/f.glb` | roupas | Modular Character Outfits - Fantasy [Standard] |
| `animacoes-1.glb` | parado, andar, sentar, socos, rolar, magia, golpe sofrido, queda | Universal Animation Library [Standard] |
| `animacoes-2.glb` | bloqueio, golpes de espada, "sim" | Universal Animation Library 2 [Standard] |

Os modelos ficam em `public/modelos/`. Atribuição não é obrigatória (a licença é CC0), mas o jogo dá crédito a Kay Lousberg (www.kaylousberg.com) e a Quaternius (quaternius.com) na tela de créditos. A licença de cada modelo do Poly Pizza foi conferida na página dele (campo "Licence": CC0 1.0).

## Android (APK)
O APK inclui o AndroidX e o Capacitor Android (Apache-2.0 e MIT). Nenhum outro componente de terceiros.

## Fontes, imagens e som
- A interface usa fontes de sistema (sem arquivos de fonte de terceiros).
- Ícones do app e telas de abertura: gerados por `scripts/gen-icons.mjs` (originais).
- Cenários e partículas: gerados por código em `src2/three/` (originais). Música e efeitos: sintetizados em `src2/audio/som.ts` (originais).
- Pacotes de arte prontos: nenhum até agora. Quando entrar algum (somente CC0 ou licença livre para uso comercial), ele entra na tabela da 2.0 acima, com fonte e link da licença.

## Mundo antigo
A 1.x (Jianghu), com a faixa `murim-wuxia.ogg` e a arte gerada em `src/ui/art/`, ficou fora da árvore principal; está só na branch `arquivo/v1` e na tag `v1-final`.

## Conteúdo narrativo
Personagens, locais, textos e eventos da 2.0 são originais, escritos para este projeto, e seguem `docs/renascimento/mundo.md`.
