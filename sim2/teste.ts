/** Testes do núcleo do Murim Quest 2.0. Rodar: npm run test2 */
import assert from 'node:assert/strict';
import { criarPersonagem, modsDe, validarEscolhas, type Escolhas } from '../src2/core/estado';
import { aleatorio, novoRng } from '../src2/core/rng';
import { CHAVE_SAVE, carregar, desserializar, salvar, serializar, type Armazem } from '../src2/core/save';
import { eventoAberto, eventosPossiveis, resolverEvento, sortearEvento } from '../src2/core/eventos';
import { EVENTOS } from '../src2/data/eventos';
import { SEITAS } from '../src2/data/seitas';
import { criarLacos, pedirEntrada, explorar, idade, semanasViagem, trabalhar, treinar, viajar, SEMANAS_ANO } from '../src2/core/tempo';
import { DEFEITOS, ORIGENS, TALENTOS } from '../src2/data/personagem';
import { REGIOES, type RegiaoId } from '../src2/data/regioes';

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
  assert.equal(s.versao, 1);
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

teste('explorar nas Margens fere quem não treinou', () => {
  const s = criarPersonagem({ ...base, talentos: ['olhos-garca', 'lingua-seda'], defeito: 'azarado' });
  s.regiao = 'margens';
  const antes = s.saude;
  for (let i = 0; i < 6 && s.vivo; i++) explorar(s);
  assert.ok(s.saude < antes);
  assert.ok(s.semana <= 6 * 4 && s.semana < SEMANAS_ANO);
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

console.log(`\n${n} testes passaram.`);
