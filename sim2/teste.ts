/** Testes do núcleo do Murim Quest 2.0. Rodar: npm run test2 */
import assert from 'node:assert/strict';
import { criarPersonagem, modsDe, validarEscolhas, VERSAO_SAVE, type Escolhas } from '../src2/core/estado';
import { aleatorio, novoRng } from '../src2/core/rng';
import { CHAVE_SAVE, carregar, desserializar, salvar, serializar, type Armazem } from '../src2/core/save';
import { eventoAberto, eventosPossiveis, resolverEvento, sortearEvento } from '../src2/core/eventos';
import { EVENTOS } from '../src2/data/eventos';
import { NPCS } from '../src2/data/npcs';
import { temRosto } from '../src2/ui/retrato';
import { aparenciaDaTrilha, faseDaIdade } from '../src2/data/aparencia';
import { existsSync } from 'node:fs';
import { LOTE3 } from '../src2/data/eventos-lote3';
import { PARES_DE_IRMAS } from '../src2/data/cenas-irmas';
import { EVENTOS_ECOS_5 } from '../src2/data/eventos-ecos-5';
import { abrirMeridiano, custoMeridiano, atualizarTecnicas, escolherTecnica, idadeVelhice, podeRomper, qiMax, romper, REINOS } from '../src2/core/cultivo';
import { concluirCombate, iniciarCombate, turno } from '../src2/core/combate';
import { TECNICAS } from '../src2/data/tecnicas';
import { simularAno } from '../src2/core/mundo';
import { comprar, fundarSeita, podeFundar, passar } from '../src2/core/tempo';
import { faz, marcar } from '../src2/core/efeitos';
import { gastarSementeNascimento, legadoVazio, lerLegado, opcoesHeranca, registrarVida, sementeNascimento } from '../src2/core/legado';
import { FINAIS } from '../src2/data/finais';
import { SEITAS } from '../src2/data/seitas';
import { criarLacos, pedirEntrada, explorar, idade, semanasViagem, trabalhar, treinar, viajar, SEMANAS_ANO } from '../src2/core/tempo';
import { DEFEITOS, ORIGENS, TALENTOS } from '../src2/data/personagem';
import { REGIOES, type RegiaoId } from '../src2/data/regioes';
import { OPCOES_EXTRAS } from '../src2/data/opcoes-extras';
import { eventoPorId as eventoFixo } from '../src2/data/eventos';
import { CONDUTA_DAS_MARCAS } from '../src2/data/conduta-marcas';
import { ALCUNHAS } from '../src2/data/conduta';
import { alcunhaMerecida, atualizarAlcunha, nomeDaAlcunha, perfilConduta } from '../src2/core/conduta';
import { eventoPorId } from '../src2/core/eventos';
import { AFINIDADE, ANULA, PISO, sortearNascimento } from '../src2/core/sorteio';

let n = 0;
function teste(nome: string, f: () => void): void {
  f();
  n++;
  console.log(`ok - ${nome}`);
}

const base: Escolhas = { nome: 'Ga-ram', origem: 'arrozeiro', talentos: ['ossos-ferro', 'passo-leve'], defeito: 'medo-agua', semente: 42 };

teste('RNG é determinístico pela semente', () => {
  const a = novoRng(7), b = novoRng(7);
  for (let i = 0; i < 50; i++) assert.equal(aleatorio(a), aleatorio(b));
});

teste('validação recusa escolhas incompletas', () => {
  assert.ok(validarEscolhas({ ...base, nome: ' ' }));
  assert.ok(validarEscolhas({ ...base, talentos: ['ossos-ferro'] }));
  assert.ok(validarEscolhas({ ...base, talentos: ['ossos-ferro', 'ossos-ferro'] }));
  assert.ok(validarEscolhas({ ...base, defeito: '' }));
  assert.equal(validarEscolhas(base), null);
});

teste('origem define região, prata e atributos', () => {
  const s = criarPersonagem({ ...base, origem: 'mercador' });
  assert.equal(s.regiao, 'yeonseong');
  assert.equal(s.prata, 40);
  assert.equal(s.atributos.presenca, 5);
  assert.equal(s.atributos.corpo, 2);
  assert.equal(criarPersonagem({ ...base, origem: 'estepe' }).regiao, 'estepe');
});

teste('defeito Febre Herdada começa com corrupção', () => {
  assert.equal(criarPersonagem({ ...base, defeito: 'febre-herdada' }).corrupcao, 20);
});

teste('talento e defeito mudam o tempo de viagem de barco', () => {
  const comMedo = criarPersonagem({ ...base, talentos: ['ossos-ferro', 'olhos-garca'] });
  const semMedo = criarPersonagem({ ...base, talentos: ['ossos-ferro', 'olhos-garca'], defeito: 'azarado' });
  assert.equal(semanasViagem(comMedo, 'cais'), 2);
  assert.equal(semanasViagem(semMedo, 'cais'), 1);
  assert.equal(semanasViagem(semMedo, 'ohak'), null);
});

teste('treino com Ossos de Ferro rende mais que com Pulmão Fraco', () => {
  const forte = criarPersonagem({ ...base, talentos: ['ossos-ferro', 'olhos-garca'], defeito: 'azarado' });
  const fraco = criarPersonagem({ ...base, talentos: ['olhos-garca', 'passo-leve'], defeito: 'pulmao-fraco' });
  for (let i = 0; i < 24; i++) {
    treinar(forte, 'corpo');
    treinar(fraco, 'corpo');
  }
  assert.ok(forte.atributos.corpo - fraco.atributos.corpo > 6, `${forte.atributos.corpo} vs ${fraco.atributos.corpo}`);
  assert.equal(forte.saudeMax, 20 + Math.floor(forte.atributos.corpo) * 4);
});

teste('o tempo anda com as ações', () => {
  const s = criarPersonagem(base);
  trabalhar(s);
  assert.equal(s.semana, 4);
  viajar(s, 'yeonseong');
  assert.equal(s.regiao, 'yeonseong');
  assert.ok(s.prata > 5);
  assert.equal(idade(s), 15);
});

teste('save: ida e volta preserva o estado', () => {
  const s = criarPersonagem(base);
  treinar(s, 'fluxo');
  const volta = desserializar(serializar(s));
  assert.deepEqual(volta, s);
});

teste('save: dado corrompido ou de outro jogo vira null', () => {
  assert.equal(desserializar('{quebrado'), null);
  assert.equal(desserializar('null'), null);
  assert.equal(desserializar(JSON.stringify({ versao: 1, nome: 'x', origem: 'inexistente', regiao: 'baixio' })), null);
  assert.equal(desserializar(JSON.stringify({ ...criarPersonagem(base), versao: 99 })), null);
});

teste('save: versão antiga sem campos novos é migrada', () => {
  const antigo = { nome: 'Velho', origem: 'canais', regiao: 'cais', atributos: { corpo: 5 }, prata: 3, saude: 999 };
  const s = desserializar(JSON.stringify(antigo))!;
  assert.equal(s.versao, VERSAO_SAVE);
  assert.equal(s.desgaste, 0);
  assert.equal(s.atributos.fluxo, 3);
  assert.equal(s.saude, s.saudeMax);
});

teste('save: armazém que recusa gravar não derruba o jogo', () => {
  const quebrado: Armazem = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('cheio'); }, removeItem: () => {} };
  assert.equal(salvar(quebrado, criarPersonagem(base)), false);
  assert.equal(carregar(quebrado), null);
  const mem = new Map<string, string>();
  const ok: Armazem = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v), removeItem: (k) => void mem.delete(k) };
  assert.equal(salvar(ok, criarPersonagem(base)), true);
  assert.ok(mem.has(CHAVE_SAVE));
});

teste('rotas são de mão dupla e todas as regiões se alcançam a partir do Baixio', () => {
  for (const r of Object.values(REGIOES)) for (const d of Object.keys(r.rotas) as RegiaoId[]) assert.ok(REGIOES[d].rotas[r.id] !== undefined, `${r.id}->${d}`);
  const vistos = new Set<RegiaoId>(['baixio']);
  const fila: RegiaoId[] = ['baixio'];
  while (fila.length) for (const d of Object.keys(REGIOES[fila.shift()!].rotas) as RegiaoId[]) if (!vistos.has(d)) (vistos.add(d), fila.push(d));
  assert.equal(vistos.size, Object.keys(REGIOES).length);
});

teste('todo talento e defeito muda algo mecânico', () => {
  for (const t of [...TALENTOS, ...DEFEITOS]) assert.ok(t.mods || t.atributos || t.corrupcao, t.id);
  assert.ok(ORIGENS.length >= 5);
  assert.notDeepEqual(modsDe(criarPersonagem(base)), modsDe(criarPersonagem({ ...base, talentos: ['olhos-garca', 'sangue-frio'], defeito: 'azarado' })));
});

teste('Língua de Seda cria laços muito mais rápido que Fama de Ladrão', () => {
  const seda = criarPersonagem({ ...base, talentos: ['lingua-seda', 'passo-leve'], defeito: 'azarado' });
  const ladrao = criarPersonagem({ ...base, talentos: ['ossos-ferro', 'passo-leve'], defeito: 'fama-ladrao' });
  for (let i = 0; i < 10; i++) (criarLacos(seda), criarLacos(ladrao));
  assert.ok(seda.reputacao.baixio! > ladrao.reputacao.baixio! * 2, `${seda.reputacao.baixio} vs ${ladrao.reputacao.baixio}`);
  const p0 = ladrao.prata, p1 = seda.prata;
  for (let i = 0; i < 12; i++) (trabalhar(seda), trabalhar(ladrao));
  assert.ok(seda.prata - p1 > ladrao.prata - p0);
});

teste('corrupção 100 mata pela febre de Qi', () => {
  const s = criarPersonagem(base);
  s.corrupcao = 100;
  trabalhar(s);
  assert.equal(s.vivo, false);
  assert.equal(s.causa, 'febre');
});

teste('explorar nas Margens leva a lutas contra bestas da Fenda', () => {
  const s = criarPersonagem({ ...base, talentos: ['olhos-garca', 'lingua-seda'], defeito: 'azarado' });
  s.regiao = 'margens';
  let lutas = 0;
  for (let i = 0; i < 10 && s.vivo; i++) {
    explorar(s);
    if (s.combate) {
      lutas++;
      assert.ok(['besta-fenda', 'guardiao-abismo'].includes(s.combate.modelo));
      s.combate = null;
    }
  }
  assert.ok(lutas >= 3, String(lutas));
});

teste('a Cheia do Baixio abre na primeira ação no Baixio e cada opção leva a um lugar diferente', () => {
  const marcas = new Set<string>();
  for (let i = 0; i < 3; i++) {
    const s = criarPersonagem({ ...base, semente: 100 + i });
    trabalhar(s);
    assert.equal(sortearEvento(s)?.id, 'cheia-do-baixio');
    assert.ok(resolverEvento(s, i));
    assert.equal(s.eventoPendente, null);
    marcas.add(s.marcas.filter((m) => m !== 'origem-arrozeiro').join(','));
  }
  assert.equal(marcas.size, 3);
});

teste('eventos não repetem e opção travada não resolve', () => {
  const s = criarPersonagem({ ...base, origem: 'mercador' });
  s.semana = 48 * 3;
  s.prata = 0;
  s.eventoPendente = 'torneio-cem-laminas';
  assert.equal(resolverEvento(s, 0), null);
  assert.ok(resolverEvento(s, 1));
  assert.ok(!eventosPossiveis(s).some((e) => e.id === 'torneio-cem-laminas'));
  assert.equal(eventoAberto(s), null);
});

teste('todo evento tem textos de opção únicos e todas as regiões com seita têm eventos', () => {
  const textos = new Set<string>();
  for (const e of EVENTOS) for (const o of e.opcoes) {
    assert.ok(!textos.has(o.texto), o.texto);
    textos.add(o.texto);
  }
  for (const seita of SEITAS) assert.ok(EVENTOS.some((e) => e.regiao === seita.regiao) || seita.regiao === 'lamparina', seita.id);
});

teste('seitas: a carta da velha Gong abre a Lâmina Serena até para quem tem fama de ladrão', () => {
  const s = criarPersonagem({ ...base, defeito: 'fama-ladrao' });
  s.atributos.corpo = 9;
  s.regiao = 'ohak';
  pedirEntrada(s);
  assert.equal(s.seita, null);
  s.marcas.push('carta-gong');
  pedirEntrada(s);
  assert.equal(s.seita, 'lamina-serena');
});

teste('seita: membro treina o atributo da seita mais rápido na sede', () => {
  const a = criarPersonagem(base), b = criarPersonagem(base);
  a.regiao = b.regiao = 'ohak';
  a.seita = 'lamina-serena';
  for (let i = 0; i < 12; i++) (treinar(a, 'corpo'), treinar(b, 'corpo'));
  assert.ok(a.atributos.corpo > b.atributos.corpo + 1.5, `${a.atributos.corpo} vs ${b.atributos.corpo}`);
});

teste('cavalo encurta viagens por terra', () => {
  const s = criarPersonagem({ ...base, origem: 'mercador', talentos: ['ossos-ferro', 'olhos-garca'] });
  const sem = semanasViagem(s, 'estepe')!;
  s.marcas.push('cavalo');
  assert.ok(semanasViagem(s, 'estepe')! < sem);
});

teste('cultivo: abrir meridiano gasta Qi e só abre com Qi suficiente', () => {
  const s = criarPersonagem(base);
  assert.equal(abrirMeridiano(s, 0).ok, false);
  s.qi = 100;
  const custo = custoMeridiano(s);
  abrirMeridiano(s, 0);
  assert.equal(s.qi, 100 - custo);
});

teste('cultivo: rompimento exige meridianos e Qi; ao romper, o reino muda o jogo', () => {
  const s = criarPersonagem({ ...base, semente: 7 });
  assert.ok(podeRomper(s));
  s.meridianos = [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  s.qi = qiMax(s);
  let tentativas = 0;
  while (s.reino === 0 && tentativas++ < 20) {
    s.qi = qiMax(s);
    s.saude = s.saudeMax;
    romper(s);
  }
  assert.equal(s.reino, 1);
  assert.equal(s.cena?.tipo, 'rompimento');
  assert.ok(s.saudeMax >= 20 + Math.floor(s.atributos.corpo) * 4 + 15);
  assert.equal(idadeVelhice(s), 67);
  assert.ok(s.tecnicas.length >= 3);
  assert.equal(REINOS.length, 6);
});

teste('árvore: a bifurcação do reino 2 pede escolha e grava só uma', () => {
  const s = criarPersonagem(base);
  s.seita = 'lamina-serena';
  s.reino = 2;
  s.escolhaTecnica = null;
  atualizarTecnicas(s);
  assert.deepEqual(s.escolhaTecnica, ['muralha-espadas', 'mil-degraus']);
  assert.ok(escolherTecnica(s, 'mil-degraus'));
  assert.ok(s.tecnicas.includes('mil-degraus') && !s.tecnicas.includes('muralha-espadas'));
  assert.ok(s.tecnicas.includes('corte-reto') && s.tecnicas.includes('lamina-abre'));
});

teste('toda trilha tem técnicas do reino 0 ao 4 e bifurcações em pares', () => {
  for (const tr of ['lamina', 'punho', 'lua', 'vento', 'andarilho']) {
    for (let r = 0; r <= 4; r++) assert.ok(TECNICAS.some((t) => t.trilha === tr && t.reino === r), `${tr} ${r}`);
    for (const g of new Set(TECNICAS.filter((t) => t.trilha === tr && t.grupo).map((t) => t.grupo))) assert.equal(TECNICAS.filter((t) => t.grupo === g).length, 2);
  }
});

teste('combate: abertura seguida de finalizador causa muito mais que o finalizador sozinho', () => {
  const dano = (abrir: boolean) => {
    const s = criarPersonagem({ ...base, semente: 3 });
    s.reino = 4; s.qi = 200; s.seita = 'lamina-serena';
    s.tecnicas.push('lamina-abre', 'golpe-sem-retorno');
    const c = iniciarCombate(s, 'guardiao-abismo', 4);
    c.inimigo.tecnicas = ['respirar']; c.intencao = 'respirar';
    c.jogador.qi = 200;
    if (abrir) { turno(s, 'lamina-abre'); c.intencao = 'respirar'; }
    const antes = c.inimigo.vida;
    turno(s, 'golpe-sem-retorno');
    return antes - c.inimigo.vida;
  };
  assert.ok(dano(true) > dano(false) * 3, `${dano(true)} vs ${dano(false)}`);
});

teste('combate: guarda reduz o dano e esquiva evita o golpe', () => {
  const recebido = (defesa: string) => {
    const s = criarPersonagem({ ...base, semente: 5 });
    s.tecnicas.push('passo-de-garca'); s.qi = 50;
    const c = iniciarCombate(s, 'ladrao-dique');
    c.intencao = 'golpe-direto';
    c.intencaoVista = true; // intenção lida: o inimigo não troca de movimento
    c.jogador.qi = 50;
    const antes = c.jogador.vida;
    turno(s, defesa);
    return antes - c.jogador.vida;
  };
  assert.ok(recebido('guarda') < recebido('respirar'));
  assert.equal(recebido('passo-de-garca'), 0);
});

teste('combate: derrota para besta da Fenda mata; para ladrão só fere e rouba', () => {
  const s = criarPersonagem(base);
  s.prata = 20;
  const c = iniciarCombate(s, 'ladrao-dique');
  c.jogador.vida = 1; c.inimigo.ataque = 999; c.intencao = 'golpe-direto';
  turno(s, 'respirar');
  assert.equal(c.fim, 'derrota');
  assert.ok(s.vivo && s.saude === 1 && s.prata === 10);
  concluirCombate(s);
  const c2 = iniciarCombate(s, 'besta-fenda');
  c2.jogador.vida = 1; c2.inimigo.ataque = 999; c2.intencao = 'golpe-direto';
  turno(s, 'respirar');
  assert.equal(s.vivo, false);
  assert.equal(s.causa, 'combate');
});

teste('reino alto: inimigos dois reinos abaixo caem sem luta ao explorar', () => {
  const s = criarPersonagem({ ...base, talentos: ['ossos-ferro', 'olhos-garca'], defeito: 'azarado' });
  s.reino = 3;
  let lutas = 0;
  for (let i = 0; i < 40 && s.vivo; i++) {
    explorar(s);
    if (s.combate) { lutas++; s.combate = null; }
  }
  assert.equal(lutas, 0);
});

teste('save: um save da versão 1 ganha cultivo vazio ao carregar', () => {
  const v1 = { versao: 1, nome: 'Antigo', origem: 'canais', regiao: 'baixio', atributos: { corpo: 4 }, saude: 30 };
  const s = desserializar(JSON.stringify(v1))!;
  assert.equal(s.versao, VERSAO_SAVE);
  assert.equal(s.reino, 0);
  assert.equal(s.meridianos.length, 12);
  assert.ok(s.tecnicas.includes('guarda'));
  assert.equal(s.combate, null);
});

teste('mundo vivo: em 30 anos os rivais cultivam, a Fenda alarga e há notícias', () => {
  const s = criarPersonagem(base);
  const fenda = s.mundo.fenda;
  for (let a = 1; a <= 30; a++) simularAno(s, 312 + a);
  assert.ok(s.mundo.fenda > fenda + 15);
  assert.ok(s.mundo.rivais.some((r) => r.reino >= 2));
  assert.ok(s.mundo.noticias.length > 0);
});

teste('mundo vivo: o tempo passado pelas ações move o mundo', () => {
  const s = criarPersonagem(base);
  passar(s, 48 * 5);
  assert.equal(s.mundo.anoSimulado, 317);
});

teste('mundo vivo: se a seita do jogador cai, ele fica sem seita e mantém as técnicas', () => {
  const s = criarPersonagem(base);
  s.seita = 'lua-afogada';
  s.tecnicas.push('mordida-lua');
  s.mundo.seitas['lua-afogada'].poder = 2;
  s.mundo.seitas['lamina-serena'].poder = 10;
  simularAno(s, 313);
  if (!s.mundo.seitas['lua-afogada'].destruida) { s.mundo.seitas['lua-afogada'].poder = 0; simularAno(s, 314); }
  assert.ok(s.mundo.seitas['lua-afogada'].destruida);
  assert.equal(s.seita, null);
  assert.ok(s.tecnicas.includes('mordida-lua'));
});

teste('consequência agendada: denunciar a velha Gong traz ela de volta seis anos depois', () => {
  const s = criarPersonagem({ ...base, origem: 'boticario' });
  s.eventoPendente = 'assoalho-da-gong';
  resolverEvento(s, 1);
  assert.ok(s.agenda.some((a) => a.id === 'gong-volta'));
  s.semana += 48 * 6;
  assert.equal(sortearEvento(s)?.id, 'gong-volta');
});

teste('ecos: cada marca que agenda um eco traz o eco de volta anos depois, na região certa', () => {
  const ecos = EVENTOS.filter((e) => e.id.startsWith('eco-') && e.soAgenda);
  assert.ok(ecos.length >= 17);
  for (const eco of ecos) {
    let achou = false;
    for (const ev of EVENTOS) {
      ev.opcoes.forEach((o, i) => { for (let k = 0; k < 12; k++) {
        if (achou) return;
        const s = criarPersonagem({ ...base, semente: 7 + i + 100 * k });
        s.reino = 2; s.prata = 200; s.saude = s.saudeMax; s.atributos = { corpo: 8, fluxo: 8, mente: 8, presenca: 8 };
        s.marcas.push('cavalo', 'fragmento-tratado', 'pista-tratado');
        o.efeito(s);
        if (!s.agenda.some((a) => a.id === eco.id)) continue;
        achou = true;
        s.combate = null; s.eventoPendente = null; s.vivo = true;
        s.agenda = s.agenda.filter((a) => a.id === eco.id);
        s.regiao = eco.regiao === 'qualquer' ? 'baixio' : eco.regiao;
        assert.notEqual(sortearEvento(s)?.id, eco.id, `${eco.id} veio cedo demais`);
        s.eventoPendente = null;
        s.semana += 48 * 6;
        assert.equal(sortearEvento(s)?.id, eco.id, `${eco.id} não voltou`);
      } });
    }
    assert.ok(achou, `${eco.id} nunca é agendado`);
  }
});

teste('ecos: o febril só volta uma vez por vida (irmão ou filha, não os dois)', () => {
  const irmao = EVENTOS.find((e) => e.id === 'eco-o-irmao-do-febril')!;
  const filha = EVENTOS.find((e) => e.id === 'eco-margens-a-filha-do-febril')!;
  const s = criarPersonagem(base);
  s.marcas.push('deixou-o-febril');
  s.semana = 200;
  assert.ok(irmao.condicao!(s) && filha.condicao!(s));
  filha.opcoes[0].efeito(s);
  assert.ok(!irmao.condicao!(s) && !filha.condicao!(s), 'depois de um, o outro fecha');
  const t = criarPersonagem(base);
  t.marcas.push('deixou-o-febril');
  t.semana = 200;
  irmao.opcoes[0].efeito(t);
  assert.ok(!filha.condicao!(t), 'o irmão fecha a filha');
});

teste('história: o Tratado reunido leva ao Leito Sem Céu e a um final', () => {
  const s = criarPersonagem(base);
  s.marcas.push('metade-ryu', 'metade-bok');
  assert.ok(eventosPossiveis(s).some((e) => e.id === 'tratado-reunido'));
  s.eventoPendente = 'tratado-reunido';
  resolverEvento(s, 0);
  assert.ok(s.marcas.includes('tratado-completo'));
  s.reino = 4;
  s.regiao = 'margens';
  s.semana += 48 * 2;
  const ev = sortearEvento(s);
  assert.equal(ev?.id, 'chamado-do-leito');
  resolverEvento(s, 2);
  assert.equal(s.final, 'terceiro-golpe');
  assert.equal(s.vivo, false);
  assert.ok(FINAIS.some((f) => f.id === s.final));
});

teste('história: "subir e pensar mais" no Leito deixa voltar depois', () => {
  const s = criarPersonagem(base);
  s.marcas.push('tratado-completo');
  s.reino = 4;
  s.regiao = 'margens';
  s.eventoPendente = 'chamado-do-leito';
  resolverEvento(s, 3);
  assert.ok(s.vivo && !s.eventosVistos.includes('chamado-do-leito'));
  assert.ok(s.agenda.some((a) => a.id === 'chamado-do-leito'));
});

teste('final do Fundador exige reino, prata e reputação', () => {
  const s = criarPersonagem(base);
  assert.ok(podeFundar(s));
  s.reino = 4; s.prata = 200; s.reputacao.baixio = 30;
  assert.equal(podeFundar(s), null);
  fundarSeita(s);
  assert.equal(s.final, 'fundador');
});

teste('legado: a vida entra na linhagem, destrava conquistas e deixa herança', () => {
  const l = legadoVazio();
  const s = criarPersonagem(base);
  s.tecnicas.push('corte-reto');
  s.vivo = false;
  const novas = registrarVida(l, s);
  assert.equal(l.vidas.length, 1);
  assert.ok(novas.includes('anonimo'));
  assert.deepEqual(registrarVida(l, s), []);
  const ops = opcoesHeranca(l);
  const tec = ops.find((o) => o.tipo === 'tecnica')!;
  assert.equal(tec.tecnica, 'corte-reto');
  const filho = criarPersonagem({ ...base, heranca: tec });
  assert.ok(filho.tecnicas.includes('corte-reto'));
  const manual = criarPersonagem({ ...base, heranca: { tipo: 'manual', ancestral: 'X' } });
  assert.equal(manual.atributos.fluxo, criarPersonagem(base).atributos.fluxo + 1.5);
});

teste('rival: o duelo fica registrado e ele lembra', () => {
  const s = criarPersonagem(base);
  const c = iniciarCombate(s, 'rival:eun-ho');
  c.inimigo.vida = 1; c.intencao = 'respirar';
  turno(s, 'golpe-direto');
  assert.equal(c.fim, 'vitoria');
  assert.equal(s.mundo.rivais.find((r) => r.id === 'eun-ho')!.derrotas, 1);
  assert.ok(s.memorias['eun-ho'][0].includes('duelo'));
  assert.ok(s.marcas.includes('venceu:rival:eun-ho'));
});

teste('save: versão 2 ganha um mundo ao carregar', () => {
  const v2 = { versao: 2, nome: 'Antigo', origem: 'canais', regiao: 'baixio', semana: 96 };
  const s = desserializar(JSON.stringify(v2))!;
  assert.equal(s.mundo.anoSimulado, 314);
  assert.equal(s.mundo.rivais.length, 5);
  assert.deepEqual(s.agenda, []);
});

teste('mercado: remédio cura, pílula dá Qi e corrompe, manual só um por ano', () => {
  const s = criarPersonagem({ ...base, origem: 'mercador' });
  s.prata = 500;
  s.saude = 1;
  assert.ok(comprar(s, 'remedio').ok);
  assert.ok(s.saude > 1);
  const c = s.corrupcao;
  assert.ok(comprar(s, 'pilula').ok);
  assert.ok(s.qi > 0 && s.corrupcao > c);
  assert.ok(comprar(s, 'manual').ok);
  assert.equal(comprar(s, 'manual').ok, false);
  s.regiao = 'ohak';
  assert.equal(comprar(s, 'remedio').ok, false);
});

teste('combate: inimigo sem Qi depois de Apagar a Chama não trava o jogo', () => {
  const s = criarPersonagem(base);
  s.reino = 4; s.seita = 'lamparina-fria'; s.tecnicas.push('apagar-chama'); s.qi = 300;
  const c = iniciarCombate(s, 'gong-bi-ryeo', 3);
  c.jogador.qi = 300; c.inimigo.aberto = 2; c.intencao = 'mil-degraus'; c.inimigo.qi = 8;
  turno(s, 'apagar-chama');
  assert.ok(c.inimigo.qi >= 0);
  if (!c.fim) assert.equal(turno(s, 'guarda'), null);
});

teste('seita que caiu não aceita discípulos nem doações', () => {
  const s = criarPersonagem(base);
  s.regiao = 'lamparina'; s.atributos.fluxo = 20;
  s.mundo.seitas['lamparina-fria'].destruida = true;
  assert.equal(pedirEntrada(s).ok, false);
  assert.equal(s.seita, null);
});

teste('explorar não abre luta com o personagem já morto', () => {
  for (let i = 0; i < 20; i++) {
    const s = criarPersonagem({ ...base, semente: 300 + i });
    s.regiao = 'margens'; s.corrupcao = 99;
    explorar(s);
    assert.ok(s.vivo || s.combate === null);
  }
});

teste('combate: a besta junta força, o golpe pesado vem no turno seguinte e uma quebra o desfaz', () => {
  const s = criarPersonagem(base);
  s.tecnicas.push('palma-que-detem');
  const c = iniciarCombate(s, 'besta-fenda');
  c.jogador.qi = 50;
  c.inimigo.vida = c.inimigo.vidaMax = 9999;
  c.jogador.vida = c.jogador.vidaMax = 9999;
  c.inimigo.carga = true;
  c.inimigo.foco = true;
  c.intencao = 'investida-brutal';
  turno(s, 'palma-que-detem');
  assert.equal(c.inimigo.carga, false, 'a quebra desfaz o preparo');
  assert.ok(c.log.some((l) => l.includes('perde o preparo')));
  // sem interrupção, o golpe pesado sai e o preparo acaba
  const c2 = iniciarCombate(s, 'besta-fenda');
  c2.inimigo.vida = c2.inimigo.vidaMax = 9999;
  c2.jogador.vida = c2.jogador.vidaMax = 9999;
  c2.inimigo.carga = true;
  c2.inimigo.foco = true;
  c2.intencao = 'investida-brutal';
  turno(s, 'respirar');
  assert.ok(c2.golpes.some((g) => g.lado === 'inimigo' && g.tecnica === 'investida-brutal' && g.dano > 0));
  assert.equal(c2.inimigo.carga, false);
});

teste('combate: save antigo (versão 3) com luta em andamento carrega com os campos novos', () => {
  const s = criarPersonagem(base);
  iniciarCombate(s, 'lobo-nevoa');
  const velho = JSON.parse(serializar(s));
  velho.versao = 3;
  for (const k of ['perfil', 'ultimaTipo', 'repete', 'semPesado', 'furia']) delete velho.combate[k];
  delete velho.combate.jogador.carga;
  delete velho.combate.inimigo.carga;
  const r = desserializar(JSON.stringify(velho))!;
  assert.equal(r.versao, VERSAO_SAVE);
  assert.equal(r.combate!.perfil, 'fera');
  assert.equal(r.combate!.inimigo.carga, false);
  assert.equal(turno(r, 'guarda'), null);
});

teste('save: versão 4 (sem data das marcas) carrega, e marcas antigas contam como antigas', () => {
  const s = criarPersonagem(base);
  marcar(s, 'serviu-pyo');
  const velho = JSON.parse(serializar(s));
  velho.versao = 4;
  delete velho.quando;
  const r = desserializar(JSON.stringify(velho))!;
  assert.equal(r.versao, VERSAO_SAVE);
  assert.deepEqual(r.quando, {});
  assert.ok(faz(r, 'serviu-pyo', 3));
  const novo = criarPersonagem(base);
  marcar(novo, 'serviu-pyo');
  assert.ok(!faz(novo, 'serviu-pyo', 1));
  passar(novo, 48);
  assert.ok(faz(novo, 'serviu-pyo', 1));
});

teste('regiões novas: ligadas nos dois sentidos, com inimigos, mercado e codex', () => {
  for (const id of ['seoha', 'cheolsan', 'agulhas'] as RegiaoId[]) {
    assert.ok(Object.keys(REGIOES[id].rotas).length >= 2, id);
    assert.ok(EVENTOS.filter((e) => e.regiao === id).length >= 6, `${id} tem poucos eventos`);
  }
  const s = criarPersonagem({ ...base, semente: 9 });
  s.regiao = 'seoha';
  s.prata = 200;
  assert.ok(comprar(s, 'manual').ok);
  assert.ok(semanasViagem(s, 'margens') !== null);
  for (let i = 0; i < 30 && s.vivo; i++) { s.combate = null; s.saude = s.saudeMax; explorar(s); }
});

teste('toda opção de todo evento tem consequência própria (muda o estado) e não trava', () => {
  const foto = (s: ReturnType<typeof criarPersonagem>) => JSON.stringify([s.marcas, s.atributos, s.prata, s.saude, s.qi, s.corrupcao, s.reputacao, s.npcs, s.agenda, s.semana, s.seita, s.final, !!s.combate, s.vivo, s.meridianos, s.tecnicas]);
  for (const e of EVENTOS) {
    e.opcoes.forEach((o, i) => {
      const s = criarPersonagem({ ...base, semente: 40 + i });
      s.reino = 3; s.saude = s.saudeMax; s.prata = 200; s.qi = 20; s.regiao = e.regiao === 'qualquer' ? 'baixio' : e.regiao;
      s.marcas.push('fragmento-tratado', 'pista-tratado', 'metade-ryu', 'metade-bok', 'tratado-completo', 'cavalo');
      const antes = foto(s);
      const txt = o.efeito(s);
      assert.ok(typeof txt === 'string' && txt.length > 20, `${e.id} #${i} sem texto`);
      assert.notEqual(foto(s), antes, `${e.id} #${i} (${o.texto}) não muda nada`);
      e.texto(s);
    });
  }
});

teste('opções extras: evento existe, texto cabe e cada uma muda o estado', () => {
  const foto = (s: ReturnType<typeof criarPersonagem>) => JSON.stringify([s.marcas, s.atributos, s.prata, s.saude, s.qi, s.corrupcao, s.reputacao, s.npcs, s.agenda, s.semana, s.seita, s.final, !!s.combate, s.vivo, s.meridianos, s.tecnicas]);
  assert.ok(OPCOES_EXTRAS.length >= 100, `só ${OPCOES_EXTRAS.length} extras`);
  OPCOES_EXTRAS.forEach((x, i) => {
    const ev = eventoFixo(x.evento);
    assert.ok(ev, `extra #${i} aponta para evento inexistente ${x.evento}`);
    assert.ok(x.opcao.texto.length <= 70, `${x.evento}: opção longa demais (${x.opcao.texto.length})`);
    assert.ok(x.selo.length > 2 && x.selo.length <= 26, `${x.evento}: selo ${x.selo}`);
    const s = criarPersonagem({ ...base, semente: 70 + i });
    s.reino = 3; s.saude = s.saudeMax; s.prata = 200; s.qi = 20;
    s.regiao = ev!.regiao === 'qualquer' ? 'baixio' : ev!.regiao;
    const antes = foto(s);
    const txt = x.opcao.efeito(s);
    assert.ok(typeof txt === 'string' && txt.length > 20 && txt.length <= 380, `${x.evento} (${x.selo}): resultado com ${txt.length} caracteres`);
    assert.notEqual(foto(s), antes, `${x.evento} (${x.selo}) não muda nada`);
  });
});

teste('opções extras só aparecem para quem tem o traço, e no máximo duas por evento', () => {
  const s = criarPersonagem({ ...base, semente: 5 });
  const semSaida = (e: { opcoes: { texto: string }[] }) => e.opcoes.filter((o) => o.texto !== 'Deixar para outra vez');
  for (const ev of EVENTOS) {
    const com = { ...eventoPorId(ev.id, s)!, opcoes: semSaida(eventoPorId(ev.id, s)!) };
    assert.ok(com.opcoes.length - ev.opcoes.length <= 2, ev.id);
    for (const o of com.opcoes.slice(ev.opcoes.length)) {
      const x = OPCOES_EXTRAS.find((e) => e.evento === ev.id && e.opcao.texto === o.texto)!;
      assert.ok(x.quando(s), `${ev.id}: extra apareceu sem o traço`);
    }
  }
  // Com todas as alcunhas e caminhos possíveis, nenhum evento passa de duas extras.
  for (const a of ALCUNHAS) {
    for (const seita of [null, ...SEITAS.map((x) => x.id)]) {
      const t = criarPersonagem({ ...base, semente: 6 });
      t.alcunha = a.id; t.seita = seita as typeof t.seita;
      for (const ev of EVENTOS) assert.ok(semSaida(eventoPorId(ev.id, t)!).length - ev.opcoes.length <= 2, `${ev.id} com ${a.id}`);
    }
  }
  const raposa = OPCOES_EXTRAS.find((x) => x.selo.startsWith('Palavra Firme'))!;
  const sem = criarPersonagem({ ...base, semente: 7 });
  assert.ok(!eventoPorId(raposa.evento, sem)!.opcoes.some((o) => o.texto === raposa.opcao.texto));
  sem.alcunha = 'palavra-firme';
  assert.ok(eventoPorId(raposa.evento, sem)!.opcoes.some((o) => o.texto === raposa.opcao.texto && o.selo));
});

teste('perfil de conduta vira alcunha nos limiares, com efeito e nome do lugar', () => {
  for (const m of Object.keys(CONDUTA_DAS_MARCAS)) assert.ok(/^[a-z0-9-]+$/.test(m), m);
  const s = criarPersonagem({ ...base, semente: 8 });
  assert.equal(alcunhaMerecida(s), null);
  const piedosas = Object.entries(CONDUTA_DAS_MARCAS).filter(([, p]) => (p.piedade ?? 0) > 0 && !p.palavra && !p.caminho).map(([m]) => m);
  let soma = 0;
  for (const m of piedosas) { if (soma >= 4) break; marcar(s, m); soma += CONDUTA_DAS_MARCAS[m].piedade!; }
  assert.ok(perfilConduta(s).piedade >= 4);
  const frase = atualizarAlcunha(s);
  assert.equal(s.alcunha, 'mao-aberta');
  assert.ok(frase && s.diario.some((d) => d.includes('Mão Aberta')), 'diário não registrou a alcunha');
  assert.ok(nomeDaAlcunha(s)!.startsWith('Mão Aberta '));
  assert.ok(modsDe(s).lacos >= 1.2 - 1e-9);
  for (const m of piedosas) { if (soma >= 9) break; if (s.marcas.includes(m)) continue; marcar(s, m); soma += CONDUTA_DAS_MARCAS[m].piedade!; }
  atualizarAlcunha(s);
  assert.equal(s.alcunha, 'lanterna-dos-pobres');
  const lutador = criarPersonagem({ ...base, semente: 9 });
  lutador.vitorias = 30;
  assert.equal(alcunhaMerecida(lutador)!.id, 'cem-combates');
});

teste('save v5 (sem alcunha) carrega como v6, e alcunha inválida vira nula', () => {
  const s = criarPersonagem(base);
  const o = JSON.parse(serializar(s));
  o.versao = 5; delete o.alcunha;
  const r = desserializar(JSON.stringify(o))!;
  assert.equal(r.versao, VERSAO_SAVE);
  assert.equal(r.alcunha, null);
  o.alcunha = 'nao-existe';
  assert.equal(desserializar(JSON.stringify(o))!.alcunha, null);
  o.alcunha = 'mao-pesada';
  assert.equal(desserializar(JSON.stringify(o))!.alcunha, 'mao-pesada');
});

teste('o Vazio pede anos na Grande Circulação; save antigo sem a marca não fica preso', () => {
  const s = criarPersonagem({ ...base, semente: 11 });
  s.reino = 4; s.meridianos = s.meridianos.map(() => 1); s.marcas.push('segredo-abade'); s.qi = qiMax(s);
  marcar(s, 'chegou-reino-4');
  assert.match(podeRomper(s) ?? '', /Faltam 5 anos/);
  s.semana += 4 * SEMANAS_ANO;
  assert.match(podeRomper(s) ?? '', /Falta 1 ano|Faltam 1 ano/);
  s.semana += SEMANAS_ANO;
  assert.equal(podeRomper(s), null);
  const antigo = criarPersonagem({ ...base, semente: 12 });
  antigo.reino = 4; antigo.meridianos = antigo.meridianos.map(() => 1); antigo.marcas.push('segredo-abade'); antigo.qi = qiMax(antigo);
  assert.equal(podeRomper(antigo), null);
});

teste('nenhuma cena prende o jogador: sem opção ao alcance, aparece a saída e a cena volta depois', () => {
  const s = criarPersonagem({ ...base, semente: 21 });
  s.regiao = 'cais'; s.reino = 0; s.prata = 0; s.marcas.push('pista-tratado');
  s.eventoPendente = 'mergulho-do-tratado';
  const ev = eventoAberto(s)!;
  const livres = ev.opcoes.map((o, i) => ((o.disponivel?.(s) ?? true) ? i : -1)).filter((i) => i >= 0);
  assert.equal(livres.length, 1);
  assert.ok(resolverEvento(s, livres[0]));
  assert.ok(!s.eventosVistos.includes('mergulho-do-tratado'));
  assert.ok(eventosPossiveis(s).some((e) => e.id === 'mergulho-do-tratado'));
  // Varredura: em 300 estados sorteados, toda cena possível tem pelo menos uma opção ao alcance.
  for (let k = 0; k < 300; k++) {
    const t = criarPersonagem({ ...base, semente: 100 + k });
    const regioes = Object.keys(REGIOES) as RegiaoId[];
    t.regiao = regioes[k % regioes.length]; t.prata = k % 3 ? 0 : 200; t.reino = k % 6; t.saude = 1 + (k % 40);
    for (const e of EVENTOS) {
      if (e.regiao !== t.regiao && e.regiao !== 'qualquer') continue;
      const c = eventoPorId(e.id, t)!;
      assert.ok(c.opcoes.some((o) => o.disponivel?.(t) ?? true), `${e.id} sem saída`);
    }
  }
});

teste('quem morre dentro de uma cena não abre luta; alcunha não muda depois da morte', () => {
  for (let k = 0; k < 40; k++) {
    const s = criarPersonagem({ ...base, semente: 300 + k });
    s.regiao = 'cheolsan'; s.saude = 1; s.eventoPendente = 'cheolsan-a-ultima-lamina';
    const ev = eventoAberto(s);
    if (!ev) continue;
    ev.opcoes.forEach((o, i) => {
      const t = desserializar(serializar(s))!;
      t.saude = 1; t.eventoPendente = 'cheolsan-a-ultima-lamina';
      if (!(o.disponivel?.(t) ?? true)) return;
      const antes = t.alcunha;
      resolverEvento(t, i);
      if (!t.vivo) { assert.equal(t.combate, null); assert.equal(t.alcunha, antes); }
    });
  }
});

teste('a alcunha não troca por um passo em falso, mas troca quando outro eixo passa à frente', () => {
  const s = criarPersonagem({ ...base, semente: 31 });
  const peso = (eixo: 'palavra' | 'piedade' | 'caminho', sinal: number) =>
    Object.entries(CONDUTA_DAS_MARCAS).filter(([, v]) => Math.sign(v[eixo] ?? 0) === sinal && Object.keys(v).length === 1).map(([k]) => k);
  const piedosas = peso('piedade', 1);
  for (const m of piedosas) { if (alcunhaMerecida(s)) break; s.marcas.push(m); }
  atualizarAlcunha(s);
  const primeira = s.alcunha;
  assert.ok(primeira, 'devia ter ganho um nome de piedade');
  // tira uma marca: o eixo cai um pouco abaixo do limiar e o nome fica
  const p0 = perfilConduta(s).piedade;
  const tirada = s.marcas.filter((m) => piedosas.includes(m)).pop()!;
  s.marcas = s.marcas.filter((m) => m !== tirada);
  if (perfilConduta(s).piedade >= p0 - 2) { atualizarAlcunha(s); assert.equal(s.alcunha, primeira); }
  // outro eixo bem à frente: troca
  for (const m of peso('palavra', 1)) { s.marcas.push(m); if (perfilConduta(s).palavra >= perfilConduta(s).piedade + 3) break; }
  atualizarAlcunha(s);
  if (perfilConduta(s).palavra >= perfilConduta(s).piedade + 2) assert.notEqual(s.alcunha, primeira);
});

teste('save v5 com marcas ganha a alcunha merecida em silêncio', () => {
  const s = criarPersonagem({ ...base, semente: 41 });
  for (const [m, v] of Object.entries(CONDUTA_DAS_MARCAS)) if ((v.piedade ?? 0) > 0) s.marcas.push(m);
  const o = JSON.parse(serializar(s));
  o.versao = 5; delete o.alcunha;
  const r = desserializar(JSON.stringify(o))!;
  assert.ok(r.alcunha, 'devia carregar com nome');
  assert.equal(r.diario.length, s.diario.length);
});

teste('a vigília da muralha não chama discípulo da Lâmina que ainda está no reino 0', () => {
  const s = criarPersonagem({ ...base, semente: 51 });
  s.seita = 'lamina-serena';
  s.regiao = 'ohak';
  const vigilia = eventoFixo('vigilia-da-muralha')!;
  s.reino = 0;
  assert.equal(vigilia.condicao!(s), false);
  s.reino = 1;
  assert.equal(vigilia.condicao!(s), true);
});

teste('lutas de evento acompanham o reino de quem chega', () => {
  const s = criarPersonagem({ ...base, semente: 52 });
  s.reino = 3;
  s.prata = 0;
  s.regiao = 'agulhas';
  const ev = eventoFixo('agulhas-a-agulha-renegada') ?? EVENTOS.find((e) => e.opcoes.some((o) => String(o.efeito).includes('agulheira-renegada')))!;
  const i = ev.opcoes.findIndex((o) => String(o.efeito).includes('agulheira-renegada'));
  ev.opcoes[i].efeito(s);
  assert.ok(s.combate, 'devia abrir a luta');
  assert.equal(s.combate!.inimigo.reino, 3);
});

teste('ecos de escolhas raras continuam alcançáveis', () => {
  const s = criarPersonagem({ ...base, semente: 53 });
  const opcao = (id: string, trecho: string) => eventoFixo(id)!.opcoes.find((o) => o.texto.includes(trecho))!;
  opcao('caixa-do-pyo', 'beber').efeito(s);
  const lote = eventoFixo('seoha-eco-o-lote-do-armazem-sete')!;
  assert.equal(lote.condicao!(s), false, 'o eco do frasco não devia vir no mesmo ano');
  s.semana += 2 * 48;
  assert.equal(lote.condicao!(s), true);
  s.marcas.push('metade-ryu', 'metade-bok');
  opcao('tratado-reunido', 'Queimar').efeito(s);
  s.semana = Math.max(s.semana, 96);
  assert.equal(eventoFixo('eco-lamparina-cinzas-do-tratado')!.condicao!(s), true);
  opcao(EVENTOS.find((e) => e.opcoes.some((o) => o.texto === 'Denunciar Gong à Lâmina Serena'))!.id, 'Denunciar').efeito(s);
  assert.ok(s.agenda.some((a) => a.id === 'gong-volta'), 'denunciar Gong devia agendar a volta dela');
  assert.ok(eventoFixo('gong-volta'));
});

teste('cena da agenda adiada por falta de opção volta no ano seguinte', () => {
  const s = criarPersonagem({ ...base, semente: 54 });
  const ev = EVENTOS.find((e) => e.soAgenda)!;
  const originais = ev.opcoes;
  ev.opcoes = originais.map((o) => ({ ...o, disponivel: () => false }));
  try {
    s.eventoPendente = ev.id;
    const aberto = eventoAberto(s)!;
    const adiar = aberto.opcoes[aberto.opcoes.length - 1];
    assert.equal(adiar.texto, 'Deixar para outra vez');
    adiar.efeito(s);
    assert.ok(s.agenda.some((a) => a.id === ev.id), 'a cena devia voltar para a agenda');
  } finally {
    ev.opcoes = originais;
  }
});

teste('nascer por sorteio segue as três regras', () => {
  const vezes: Record<string, number> = {};
  for (let i = 0; i < 2000; i++) {
    const anterior = ORIGENS[i % ORIGENS.length].id;
    const t = sortearNascimento(i * 7919, anterior);
    assert.notEqual(t.origem, anterior, 'a origem não pode repetir a da vida anterior');
    assert.equal(new Set(t.talentos).size, 3, 'três talentos diferentes');
    for (const id of t.talentos) assert.ok(!(ANULA[t.defeito] ?? []).includes(id), `${id} anula ${t.defeito}`);
    if (PISO[t.defeito]) assert.ok(t.talentos.includes(PISO[t.defeito]), `${t.defeito} sem o talento do piso`);
    assert.equal(validarEscolhas({ nome: 'A', origem: t.origem, talentos: t.talentos.slice(0, 2), defeito: t.defeito, semente: i }), null);
    if (t.origem === 'boticario') for (const id of t.talentos) vezes[id] = (vezes[id] ?? 0) + 1;
  }
  const favorito = Object.keys(AFINIDADE.boticario)[0];
  const comum = (vezes['passo-leve'] ?? 0) + 1;
  assert.ok((vezes[favorito] ?? 0) > comum * 1.8, `a origem devia puxar ${favorito}`);
  assert.deepEqual(sortearNascimento(99), sortearNascimento(99), 'mesma semente, mesmo nascimento');
});

teste('a vida registrada guarda a origem para o próximo sorteio', () => {
  const l = legadoVazio();
  const s = criarPersonagem({ ...base, origem: 'mercador' });
  registrarVida(l, s);
  assert.equal(l.vidas[0].origem, 'mercador');
  for (let i = 0; i < 50; i++) assert.notEqual(sortearNascimento(i, l.vidas[0].origem).origem, 'mercador');
});

teste('a sorte do nascimento fica presa até a vida começar', () => {
  const l = legadoVazio();
  let chamadas = 0;
  const nova = () => (chamadas += 1, 1000 + chamadas);
  const a = sementeNascimento(l, nova);
  const b = sementeNascimento(lerLegado(JSON.stringify(l)), nova);
  assert.equal(a, b);
  assert.equal(sementeNascimento(l, nova), a);
  gastarSementeNascimento(l);
  assert.notEqual(sementeNascimento(l, nova), a);
  assert.equal(lerLegado(JSON.stringify({ sementeNascimento: 'x' })).sementeNascimento, undefined);
});

teste('lote 3: ids únicos e todas as opções resolvem em qualquer reino', () => {
  const ids = new Set<string>();
  for (const e of EVENTOS) { assert.ok(!ids.has(e.id), e.id); ids.add(e.id); }
  for (const e of LOTE3) for (let reino = 0; reino <= 5; reino++) for (let i = 0; i < e.opcoes.length; i++) {
    const s = criarPersonagem({ ...base, semente: 900 + reino * 7 + i });
    s.reino = reino; s.semana = 48 * 12; s.prata = 100; s.qi = 0;
    s.marcas.push('mestre-do-baixio', 'salvou-do-poco');
    s.eventoPendente = e.id;
    const op = e.opcoes[i];
    if (!(op.disponivel?.(s) ?? true)) { assert.equal(resolverEvento(s, i), null); continue; }
    const texto = resolverEvento(s, i);
    assert.ok(texto && texto.length > 20, `${e.id}/${i}`);
    assert.ok(!/undefined|NaN/.test(texto!), `${e.id}/${i}: ${texto}`);
  }
});

teste('lote 3: o reino muda a greve do Cais e o ninho da ponte', () => {
  const fraco = criarPersonagem(base);
  fraco.semana = 48 * 3; fraco.eventoPendente = 'greve-dos-remadores';
  resolverEvento(fraco, 0);
  assert.ok(fraco.combate, 'no Corpo Mortal a barricada vira luta');
  const forte = criarPersonagem(base);
  forte.semana = 48 * 10; forte.reino = 2; forte.eventoPendente = 'greve-dos-remadores';
  resolverEvento(forte, 0);
  assert.equal(forte.combate, null);
  assert.equal(forte.reputacao.cais, 8);
  const mestre = criarPersonagem(base);
  mestre.reino = 3; mestre.eventoPendente = 'ninho-na-ponte';
  const prata = mestre.prata;
  resolverEvento(mestre, 0);
  assert.equal(mestre.combate, null);
  assert.equal(mestre.prata, prata + 45);
});

teste('lote 3: crianças do dique voltam dez anos depois; eventos de agenda não sorteiam sozinhos', () => {
  const s = criarPersonagem(base);
  s.reino = 2; s.eventoPendente = 'mestre-de-barro';
  resolverEvento(s, 0);
  const ag = s.agenda.find((a) => a.id === 'discipulos-de-barro');
  assert.ok(ag);
  assert.ok(!eventosPossiveis(s).some((e) => e.soAgenda));
  passar(s, 48 * 10);
  s.eventoPendente = null; s.combate = null;
  assert.equal(sortearEvento(s)?.id, 'discipulos-de-barro');
});

teste('lote 3: a menina do poço volta e tira corrupção', () => {
  const s = criarPersonagem(base);
  s.semana = 48 * 4; s.prata = 40; s.regiao = 'bambuzal'; s.eventoPendente = 'menina-do-poco';
  resolverEvento(s, 1);
  assert.equal(s.prata, 10);
  assert.ok(s.agenda.some((a) => a.id === 'menina-do-poco-volta'));
  s.corrupcao = 25; s.eventoPendente = 'menina-do-poco-volta';
  resolverEvento(s, 0);
  assert.equal(s.corrupcao, 15);
});

teste('cenas irmãs: cada vida vê só uma das duas versões da mesma cena', () => {
  for (const [a, b] of PARES_DE_IRMAS) {
    for (const [vista, outra] of [[a, b], [b, a]]) {
      const ev = EVENTOS.find((e) => e.id === outra)!;
      assert.ok(ev, outra);
      const s = criarPersonagem(base);
      s.reino = 3; s.semana = 48 * 15;
      s.regiao = ev.regiao === 'qualquer' ? 'baixio' : ev.regiao;
      s.eventosVistos.push(vista);
      assert.ok(!eventosPossiveis(s).some((e) => e.id === outra), `${outra} depois de ${vista}`);
    }
  }
});

teste('ecos do lote 3: só aparecem anos depois da escolha que os chama', () => {
  const marcaDe: Record<string, string> = {
    'eco5-cais-o-favor-de-pyo': 'pyo-deve', 'eco5-cais-os-frascos-vendidos': 'roubou-mok',
    'eco5-yeonseong-a-bolinha-de-cera': 'ladrao-do-leilao', 'eco5-bambuzal-o-bosque-que-volta': 'queimou-o-bambu',
    'eco5-estepe-o-cavalo-do-khan': 'verdade-ao-khan', 'eco5-estepe-a-mentira-descoberta': 'enganou-khan',
    'eco5-yeonseong-a-seda-da-caravana': 'saqueou-caravana', 'eco5-lamparina-a-cancao-de-gyeol': 'cancao-do-gyeol',
    'eco5-lamparina-o-sino-afinado': 'sino-afinado', 'eco5-bambuzal-as-lanternas-do-poco': 'deixou-no-poco',
  };
  assert.equal(EVENTOS_ECOS_5.length, Object.keys(marcaDe).length);
  for (const e of EVENTOS_ECOS_5) {
    const s = criarPersonagem(base);
    s.regiao = e.regiao === 'qualquer' ? 'baixio' : e.regiao;
    const aqui = () => eventosPossiveis(s).some((x) => x.id === e.id);
    assert.ok(!aqui(), `${e.id} sem a marca`);
    marcar(s, marcaDe[e.id]);
    assert.ok(!aqui(), `${e.id} logo depois da escolha`);
    passar(s, 48 * 3);
    assert.ok(aqui(), `${e.id} três anos depois`);
  }
});

teste('toda pessoa da aba Laços tem rosto próprio', () => {
  for (const n of NPCS) assert.ok(temRosto(n.id), `${n.id} sem rosto`);
});

teste('corpo adulto: toda trilha tem as peças e a máscara da pele no pacote do jogo', () => {
  for (const t of ['lamina', 'punho', 'lua', 'vento', 'andarilho', 'qualquer']) {
    const ad = aparenciaDaTrilha(t).adulto!;
    const pecas = [`corpo-${ad.corpo}.glb`, `roupa-${ad.roupa}-${ad.corpo}.glb`, `cabelo-${ad.cabelo}.glb`, `mascara-${ad.corpo}-${ad.roupa}.json`, 'animacoes-1.glb', 'animacoes-2.glb'];
    if (ad.barba) pecas.push('barba.glb');
    for (const p of pecas) assert.ok(existsSync(`public/modelos/adulto/${p}`), `${t}: falta ${p}`);
  }
});

teste('fase do corpo pela idade: criança, jovem, adulto e idoso (velhice mais tarde para quem cultiva)', () => {
  assert.equal(faseDaIdade(10, 55), 'crianca');
  assert.equal(faseDaIdade(15, 55), 'jovem');
  assert.equal(faseDaIdade(30, 55), 'adulto');
  assert.equal(faseDaIdade(50, 55), 'idoso');
  assert.equal(faseDaIdade(50, 55 + 3 * 12), 'adulto');
  const s = criarPersonagem(base);
  assert.equal(faseDaIdade(15, idadeVelhice(s)), 'jovem');
});

console.log(`\n${n} testes passaram.`);
