import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { Acao, Aparencia, Personagem } from './personagem';
import type { Adulto, Fase } from '../data/aparencia';
import { comTinta, rampaToon } from './materiais';

/**
 * Personagens do pacote KayKit (Kay Lousberg, CC0) — ver docs/licencas.md.
 * Mesma interface do personagem procedural: o resto do jogo não sabe a diferença.
 */
const CAMINHO = `${import.meta.env.BASE_URL}modelos/`;
const carregador = new GLTFLoader();
const cache = new Map<string, Promise<GLTF>>();
function carregar(arquivo: string): Promise<GLTF> {
  let p = cache.get(arquivo);
  if (!p) {
    p = carregador.loadAsync(CAMINHO + arquivo);
    cache.set(arquivo, p);
  }
  return p;
}

interface Receita {
  arquivo: string;
  /** Dimensão normalizada: altura para humanos, maior lado para feras. */
  medida: 'altura' | 'maior';
  alvo: number;
  /** Armas e acessórios do arquivo que não devem aparecer (o GLB traz todas as variantes). */
  esconder: string[];
  clipes: Record<Acao, { nome: string; laco: boolean }>;
  /** Corpo adulto montado por peças (corpo, roupa, cabelo) em vez de um arquivo só. */
  adulto?: boolean;
}

/**
 * Corpos adultos (Quaternius: Universal Base Characters, Modular Character Outfits - Fantasy e
 * Universal Animation Library 1 e 2, todos CC0). Todas as peças usam o mesmo esqueleto: a roupa e o
 * cabelo são religados aos ossos do corpo, e as animações valem para qualquer combinação.
 */
const ANIMACOES_ADULTO = ['adulto/animacoes-1.glb', 'adulto/animacoes-2.glb'];
const mascaras = new Map<string, Promise<number[] | null>>();
function mascaraDaPele(ad: Adulto): Promise<number[] | null> {
  const chave = `${ad.corpo}-${ad.roupa}`;
  let p = mascaras.get(chave);
  if (!p) {
    p = fetch(`${CAMINHO}adulto/mascara-${chave}.json`).then((r) => (r.ok ? r.json() : null)).then((j) => (j ? (j.esconder as number[]) : null)).catch(() => null);
    mascaras.set(chave, p);
  }
  return p;
}
async function montarAdulto(ad: Adulto): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> {
  const nomes = [`adulto/corpo-${ad.corpo}.glb`, `adulto/roupa-${ad.roupa}-${ad.corpo}.glb`, `adulto/cabelo-${ad.cabelo}.glb`];
  if (ad.barba) nomes.push('adulto/barba.glb');
  const [corpo, ...pecas] = await Promise.all(nomes.map(carregar));
  const anims = await Promise.all(ANIMACOES_ADULTO.map(carregar));
  const mascara = await mascaraDaPele(ad);
  const modelo = SkeletonUtils.clone(corpo.scene) as THREE.Group;
  // a pele que fica por baixo da roupa não é desenhada (tools/adultos/mascaras.mjs)
  modelo.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh || !/^MI_Superhero/.test((m.material as THREE.Material).name) || !mascara) return;
    const g = m.geometry.clone();
    const idx = g.getIndex()!;
    const fora = new Set(mascara);
    const novo: number[] = [];
    for (let t = 0; t < idx.count / 3; t++) if (!fora.has(t)) novo.push(idx.getX(t * 3), idx.getX(t * 3 + 1), idx.getX(t * 3 + 2));
    g.setIndex(novo);
    m.geometry = g;
  });
  const ossos = new Map<string, THREE.Bone>();
  let pai: THREE.Object3D = modelo;
  modelo.traverse((o) => {
    if ((o as THREE.Bone).isBone) ossos.set(o.name, o as THREE.Bone);
    if ((o as THREE.SkinnedMesh).isSkinnedMesh) pai = o.parent ?? modelo;
  });
  for (const p of pecas) {
    const copia = SkeletonUtils.clone(p.scene);
    const malhas: THREE.SkinnedMesh[] = [];
    copia.traverse((o) => { if ((o as THREE.SkinnedMesh).isSkinnedMesh) malhas.push(o as THREE.SkinnedMesh); });
    for (const m of malhas) {
      const esqueleto = new THREE.Skeleton(m.skeleton.bones.map((b) => ossos.get(b.name) ?? b), m.skeleton.boneInverses);
      pai.add(m);
      m.bind(esqueleto, m.bindMatrix);
    }
  }
  return { scene: modelo, animations: anims.flatMap((g) => g.animations) };
}
const CLIPES_BASE: Record<Acao, { nome: string; laco: boolean }> = {
  parado: { nome: 'Idle', laco: true },
  andar: { nome: 'Walking_A', laco: true },
  meditar: { nome: 'Sit_Floor_Idle', laco: true },
  golpe: { nome: '1H_Melee_Attack_Slice_Diagonal', laco: false },
  pesado: { nome: '2H_Melee_Attack_Chop', laco: false },
  defesa: { nome: 'Block', laco: false },
  esquiva: { nome: 'Dodge_Backward', laco: false },
  foco: { nome: 'Spellcast_Raise', laco: false },
  dano: { nome: 'Hit_A', laco: false },
  rompimento: { nome: 'Spellcasting', laco: true },
  queda: { nome: 'Death_A', laco: false },
  vitoria: { nome: 'Cheer', laco: false },
};
const c = (nome: string, laco = false) => ({ nome, laco });
const CLIPES_LOBO: Record<Acao, { nome: string; laco: boolean }> = {
  parado: c('Idle', true), andar: c('Walk', true), meditar: c('Idle', true), golpe: c('Attack'), pesado: c('Attack'),
  defesa: c('Idle_2_HeadLow'), esquiva: c('Jump_ToIdle'), foco: c('Idle_2'), dano: c('Idle_HitReact_Left'),
  rompimento: c('Idle_2', true), queda: c('Death'), vitoria: c('Eating'),
};
const CLIPES_COBRA: Record<Acao, { nome: string; laco: boolean }> = {
  parado: c('Snake_Idle', true), andar: c('Snake_Walk', true), meditar: c('Snake_Idle', true), golpe: c('Snake_Attack'), pesado: c('Snake_Attack'),
  defesa: c('Snake_Idle'), esquiva: c('Snake_Jump'), foco: c('Snake_Idle'), dano: c('Snake_Jump'),
  rompimento: c('Snake_Idle', true), queda: c('Snake_Jump'), vitoria: c('Snake_Idle'),
};
const CLIPES_DRAGAO: Record<Acao, { nome: string; laco: boolean }> = {
  parado: c('Dragon_Flying', true), andar: c('Dragon_Flying', true), meditar: c('Dragon_Flying', true), golpe: c('Dragon_Attack'), pesado: c('Dragon_Attack2'),
  defesa: c('Dragon_Flying', true), esquiva: c('Dragon_Hit'), foco: c('Dragon_Flying', true), dano: c('Dragon_Hit'),
  rompimento: c('Dragon_Flying', true), queda: c('Dragon_Death'), vitoria: c('Dragon_Flying', true),
};
const humano = (arquivo: string, esconder: string[], clipes: Record<Acao, { nome: string; laco: boolean }> = CLIPES_BASE): Receita => ({ arquivo, medida: 'altura', alvo: 2.15, esconder, clipes });
const CLIPES_LADINO = { ...CLIPES_BASE, golpe: c('1H_Melee_Attack_Stab'), pesado: c('1H_Melee_Attack_Slice_Horizontal') };
const CLIPES_CAVALEIRO = { ...CLIPES_BASE, pesado: c('1H_Melee_Attack_Chop') };
const CLIPES_BARBARO = { ...CLIPES_BASE, golpe: c('1H_Melee_Attack_Chop'), pesado: c('1H_Melee_Attack_Slice_Horizontal') };
const CLIPES_MAGO = { ...CLIPES_BASE, golpe: c('Spellcast_Shoot'), pesado: c('Spellcast_Long'), foco: c('Spellcast_Raise') };
const ESC_LADINO = ['Knife_Offhand', '1H_Crossbow', '2H_Crossbow', 'Throwable'];
export const RECEITAS: Record<string, Receita> = {
  ladino: humano('Rogue.glb', ESC_LADINO, CLIPES_LADINO),
  encapuzado: humano('Rogue_Hooded.glb', ESC_LADINO, CLIPES_LADINO),
  cavaleiro: humano('Knight.glb', ['1H_Sword_Offhand', 'Badge_Shield', 'Rectangle_Shield', 'Spike_Shield', '2H_Sword'], CLIPES_CAVALEIRO),
  barbaro: humano('Barbarian.glb', ['1H_Axe_Offhand', '2H_Axe', 'Mug'], CLIPES_BARBARO),
  mago: humano('Mage.glb', ['Spellbook', 'Spellbook_open', '1H_Wand'], CLIPES_MAGO),
  lobo: { arquivo: 'Lobo.glb', medida: 'maior', alvo: 2.3, esconder: [], clipes: CLIPES_LOBO },
  cobra: { arquivo: 'Cobra.glb', medida: 'maior', alvo: 2.6, esconder: [], clipes: CLIPES_COBRA },
  dragao: { arquivo: 'Dragao.glb', medida: 'maior', alvo: 3.4, esconder: [], clipes: CLIPES_DRAGAO },
};

const CLIPES_ADULTO: Record<Acao, { nome: string; laco: boolean }> = {
  parado: c('Idle_Loop', true), andar: c('Walk_Loop', true), meditar: c('Sitting_Idle_Loop', true),
  golpe: c('Punch_Jab'), pesado: c('Punch_Cross'), defesa: c('Sword_Block'), esquiva: c('Roll'),
  foco: c('Spell_Simple_Enter'), dano: c('Hit_Chest'), rompimento: c('Spell_Simple_Idle_Loop', true),
  queda: c('Death01'), vitoria: c('Yes'),
};
RECEITAS.adulto = { arquivo: '', medida: 'altura', alvo: 2.15, esconder: [], clipes: CLIPES_ADULTO, adulto: true };

/**
 * Pernas cruzadas para a meditação dos corpos adultos (os pacotes só trazem "sentado na cadeira"):
 * depois da animação, cada perna é apontada no espaço do mundo, joelho para fora e pé por baixo do
 * outro joelho, e o corpo desce até o quadril quase tocar o chão.
 */
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _qp = new THREE.Quaternion();
function apontar(osso: THREE.Object3D, filho: THREE.Object3D, alvo: THREE.Vector3) {
  osso.updateWorldMatrix(true, true);
  const origem = osso.getWorldPosition(_a);
  const atual = filho.getWorldPosition(_b).sub(origem).normalize();
  const quer = alvo.clone().sub(origem).normalize();
  _q.setFromUnitVectors(atual, quer);
  const mundo = osso.getWorldQuaternion(new THREE.Quaternion()).premultiply(_q);
  osso.parent!.getWorldQuaternion(_qp);
  osso.quaternion.copy(_qp.invert().multiply(mundo));
  osso.updateWorldMatrix(false, true);
}
function cruzarPernas(modelo: THREE.Object3D, raiz: THREE.Object3D, alturaChao: number, altura: number): number {
  const pelvis = modelo.getObjectByName('pelvis');
  if (!pelvis) return 0;
  // desce o modelo até o quadril ficar a ~10% da altura do chão (no espaço do pai do modelo)
  raiz.updateWorldMatrix(true, true);
  const quadril = pelvis.getWorldPosition(new THREE.Vector3());
  const paiInv = raiz.parent ? raiz.parent.matrixWorld.clone().invert() : new THREE.Matrix4();
  const quadrilPai = quadril.clone().applyMatrix4(paiInv);
  const descer = quadrilPai.y - (alturaChao + altura * 0.1);
  raiz.position.y -= descer;
  raiz.updateWorldMatrix(false, true);
  const pai = raiz.parent ?? raiz;
  const ponto = (x: number, y: number, z: number) => new THREE.Vector3(x * altura, alturaChao + y * altura, z * altura).applyMatrix4(pai.matrixWorld);
  const centro = pelvis.getWorldPosition(new THREE.Vector3()).applyMatrix4(paiInv);
  for (const [lado, s] of [['l', 1], ['r', -1]] as const) {
    const coxa = modelo.getObjectByName(`thigh_${lado}`);
    const canela = modelo.getObjectByName(`calf_${lado}`);
    const pe = modelo.getObjectByName(`foot_${lado}`);
    if (!coxa || !canela || !pe) continue;
    // o lado "l" do esqueleto fica em +x no espaço do modelo
    const lx = Math.sign(coxa.getWorldPosition(new THREE.Vector3()).applyMatrix4(paiInv).x - centro.x) || s;
    apontar(coxa, canela, ponto(centro.x / altura + lx * 0.2, 0.035, centro.z / altura + 0.1));
    apontar(canela, pe, ponto(centro.x / altura - lx * 0.07, 0.03, centro.z / altura + 0.13));
  }
  return descer;
}

/** O que cada fase da vida muda no corpo adulto: altura, cabeça, postura e passo. */
const FASES: Record<Fase, { altura: number; cabeca: number; curva: number; passo: number }> = {
  crianca: { altura: 0.6, cabeca: 1.32, curva: 0, passo: 1.4 },
  jovem: { altura: 0.93, cabeca: 1.05, curva: 0, passo: 1.3 },
  adulto: { altura: 1, cabeca: 1, curva: 0, passo: 1.3 },
  idoso: { altura: 0.97, cabeca: 1, curva: 0.32, passo: 0.9 },
};
const _eixo = new THREE.Vector3();
/** Curva um osso para a frente (eixo x do modelo), depois da animação: costas do idoso. */
function curvar(modelo: THREE.Object3D, osso: THREE.Object3D | undefined, angulo: number) {
  if (!osso || !angulo) return;
  modelo.updateWorldMatrix(true, false);
  _eixo.set(1, 0, 0).applyQuaternion(modelo.getWorldQuaternion(_q));
  const giro = new THREE.Quaternion().setFromAxisAngle(_eixo, angulo);
  osso.updateWorldMatrix(true, false);
  const mundo = osso.getWorldQuaternion(new THREE.Quaternion()).premultiply(giro);
  osso.parent!.getWorldQuaternion(_qp);
  osso.quaternion.copy(_qp.invert().multiply(mundo));
  osso.updateWorldMatrix(false, true);
}

const DURACAO_PADRAO = 0.6;

/** Sombra de dois tons, dura, como a retícula chapada dos manhwa de murim. */
let rampa2: THREE.DataTexture | null = null;
function rampaManhwa(): THREE.DataTexture {
  if (rampa2) return rampa2;
  rampa2 = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 255, 255, 255, 255]), 2, 1, THREE.RGBAFormat);
  rampa2.minFilter = THREE.NearestFilter;
  rampa2.magFilter = THREE.NearestFilter;
  rampa2.needsUpdate = true;
  return rampa2;
}
/** Sombra de três tons e mais clara para os corpos adultos: rosto com relevo não fica manchado. */
let rampa3: THREE.DataTexture | null = null;
function rampaPele(): THREE.DataTexture {
  if (rampa3) return rampa3;
  rampa3 = new THREE.DataTexture(new Uint8Array([168, 168, 168, 255, 214, 214, 214, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
  rampa3.minFilter = THREE.NearestFilter;
  rampa3.magFilter = THREE.NearestFilter;
  rampa3.needsUpdate = true;
  return rampa3;
}
/** Quanto a cabeça encolhe no traço de manhwa (menos cabeção, mais proporção de gente). */
const CABECA_MANHWA = 0.66;

/**
 * Cabelo de cultivador por cima da cabeça do modelo: calota, coque alto com fita e rabo de cavalo
 * em três gomos que balança. Montado no mundo e preso ao osso da cabeça, para seguir as animações.
 */
function cabeloManhwa(cabecaMalha: THREE.Mesh, osso: THREE.Object3D, cor: number, fita: number): THREE.Object3D[] {
  const g = cabecaMalha.geometry;
  g.computeBoundingBox();
  const caixa = g.boundingBox!.clone().applyMatrix4(cabecaMalha.matrixWorld);
  const centro = caixa.getCenter(new THREE.Vector3());
  const tam = caixa.getSize(new THREE.Vector3());
  const r = Math.max(tam.x, tam.z) * 0.53;
  const mat = new THREE.MeshToonMaterial({ color: cor, gradientMap: rampaManhwa() });
  const matFita = new THREE.MeshToonMaterial({ color: fita, gradientMap: rampaManhwa() });
  const pecas: THREE.Object3D[] = [];
  const add = (o: THREE.Object3D) => { pecas.push(o); return o; };
  // calota: cobre o topo e a nuca, deixando a testa e os olhos livres
  const calota = add(comTinta(new THREE.SphereGeometry(r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.2), mat, 1.04));
  calota.position.set(centro.x, centro.y + tam.y * 0.08, centro.z - tam.z * 0.04);
  calota.scale.set(1, 1.05, 1.06);
  const topo = centro.y + tam.y * 0.08 + r * 1.02;
  const coque = add(comTinta(new THREE.SphereGeometry(r * 0.34, 12, 10), mat, 1.06));
  coque.position.set(centro.x, topo, centro.z - r * 0.35);
  const anel = add(comTinta(new THREE.TorusGeometry(r * 0.3, r * 0.09, 8, 16), matFita, 1.08));
  anel.position.set(centro.x, topo - r * 0.15, centro.z - r * 0.45);
  anel.rotation.x = 1.1;
  // rabo de cavalo: três gomos encadeados, do coque até as costas
  const rabo = new THREE.Group();
  rabo.position.set(centro.x, topo - r * 0.1, centro.z - r * 0.55);
  rabo.rotation.x = 0.5;
  add(rabo);
  let elo: THREE.Object3D = rabo;
  for (const [raio, comp] of [[0.3, 1.0], [0.24, 0.95], [0.16, 0.9]] as const) {
    const gomo = comTinta(new THREE.ConeGeometry(r * raio, r * comp, 10), mat, 1.05);
    gomo.rotation.x = Math.PI;
    gomo.position.y = -r * comp * 0.5;
    elo.add(gomo);
    const prox = new THREE.Group();
    prox.position.y = -r * comp * 0.9;
    prox.rotation.x = 0.18;
    prox.name = 'rabo-elo';
    elo.add(prox);
    elo = prox;
  }
  for (const p of pecas) osso.attach(p);
  return [rabo];
}


/** Contorno de tinta para malhas com esqueleto: infla o casco ao longo da normal. */
function tintaPele(esp: { value: number }): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ color: 0x15121a, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    // uniforme (e não um número escrito no código): o three reaproveita o mesmo programa para todos os contornos
    sh.uniforms.espTinta = esp;
    sh.vertexShader = 'uniform float espTinta;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(objectNormal) * espTinta;');
  };
  return m;
}

/** Casco do contorno com normais suaves: em malhas de faces chapadas a normal por face abriria buracos. */
function geometriaSuave(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const c = g.clone();
  c.deleteAttribute('normal');
  c.computeVertexNormals();
  const pos = c.getAttribute('position');
  const nor = c.getAttribute('normal');
  g.computeBoundingBox();
  const tam = Math.max(g.boundingBox!.max.x - g.boundingBox!.min.x, g.boundingBox!.max.y - g.boundingBox!.min.y, g.boundingBox!.max.z - g.boundingBox!.min.z, 1e-9);
  const passo = tam / 5000;
  const soma = new Map<string, THREE.Vector3>();
  const chave = (i: number) => `${Math.round(pos.getX(i) / passo)},${Math.round(pos.getY(i) / passo)},${Math.round(pos.getZ(i) / passo)}`;
  for (let i = 0; i < pos.count; i++) {
    const k = chave(i);
    const v = soma.get(k) ?? new THREE.Vector3();
    v.add(new THREE.Vector3(nor.getX(i), nor.getY(i), nor.getZ(i)));
    soma.set(k, v);
  }
  for (let i = 0; i < pos.count; i++) {
    const v = soma.get(chave(i))!.clone().normalize();
    nor.setXYZ(i, v.x, v.y, v.z);
  }
  return c;
}

export function criarPersonagemGlb(receitaId: string, a: Aparencia): Personagem {
  const receita = RECEITAS[receitaId];
  const grupo = new THREE.Group();
  const peito = new THREE.Object3D();
  peito.position.set(0, receita.medida === 'altura' ? 1.35 * a.escala * (receita.adulto ? FASES[a.adulto?.fase ?? 'adulto'].altura : 1) : 0.8, receita.medida === 'altura' ? 0.1 : 0.5);
  grupo.add(peito);

  let acao: Acao = 'parado';
  let pendente: Acao | null = null;
  let voltarEm = 0;
  let mixer: THREE.AnimationMixer | null = null;
  let acoes: Partial<Record<Acao, THREE.AnimationAction>> = {};
  let atual: THREE.AnimationAction | null = null;
  // Clarão branco no corpo ao levar golpe (os materiais são só deste personagem, então piscar não afeta os outros).
  const materiais: THREE.MeshToonMaterial[] = [];
  let clarao = 0;
  const CLARAO = 0.22;
  const manhwa = a.estilo === 'manhwa' && receita.medida === 'altura';
  let ossoCabeca: THREE.Object3D | null = null;
  let rabo: THREE.Object3D | null = null;
  let tempo = 0;
  let modeloAdulto: THREE.Object3D | null = null;
  let baseY = 0;
  const fase = FASES[(receita.adulto && a.adulto?.fase) || 'adulto'];
  let ossosFase: { cabeca?: THREE.Object3D; costas?: THREE.Object3D; pescoco?: THREE.Object3D } = {};

  const tocar = (nova: Acao, duracao?: number) => {
    acao = nova;
    if (nova === 'dano') clarao = CLARAO;
    if (!mixer) {
      pendente = nova;
      return;
    }
    const alvo = acoes[nova];
    if (!alvo) return;
    const antes = atual;
    alvo.reset();
    const info = receita.clipes[nova];
    alvo.setLoop(info.laco ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    alvo.clampWhenFinished = !info.laco;
    if (!info.laco && duracao) alvo.timeScale = alvo.getClip().duration / duracao;
    else if (!info.laco) alvo.timeScale = Math.max(1, alvo.getClip().duration / (nova === 'golpe' ? 0.5 : DURACAO_PADRAO + 0.2));
    else alvo.timeScale = nova === 'andar' ? (receita.adulto ? fase.passo : 1.3) : 1;
    alvo.play();
    if (antes && antes !== alvo) antes.crossFadeTo(alvo, 0.12, false);
    atual = alvo;
    const duraReal = info.laco ? 0 : alvo.getClip().duration / alvo.timeScale;
    voltarEm = nova === 'queda' || info.laco ? 0 : duraReal + 0.05;
  };

  const fonte = receita.adulto && a.adulto ? montarAdulto(a.adulto) : carregar(receita.arquivo).then((g) => ({ scene: SkeletonUtils.clone(g.scene) as THREE.Group, animations: g.animations }));
  fonte.then((gltf) => {
    const modelo = gltf.scene;
    const rampa = manhwa ? rampaManhwa() : rampaToon();
    const tintas: { malha: THREE.SkinnedMesh; esp: { value: number } }[] = [];
    const nos: THREE.Object3D[] = [];
    modelo.traverse((o) => nos.push(o)); // lista fixa: os contornos criados abaixo não entram na varredura
    nos.forEach((o) => {
      if (receita.esconder.includes(o.name)) o.visible = false;
      if (manhwa && /_(Helmet|Hat)$|_Head_Hood$/.test(o.name)) o.visible = false;
      const malha = o as THREE.SkinnedMesh;
      if (!malha.isMesh) return;
      const velho = malha.material as THREE.MeshStandardMaterial;
      // as feras ganham a cor do modelo do jogo (lobo roxo, cobra do arrozal...) misturada à cor original
      let cor = receita.medida === 'maior' ? velho.color.clone().lerp(new THREE.Color(a.roupa), 0.6) : velho.color;
      // cabelo dos corpos adultos: a textura dá os fios, a cor vem da aparência
      if (receita.adulto && /^MI_Hair/.test(velho.name)) cor = fase.curva ? new THREE.Color(0xcfcac4) : new THREE.Color(a.cabelo).offsetHSL(0, 0, 0.12);
      // roupa dos corpos adultos puxa para a cor do caminho (e não se confunde com a pele)
      if (receita.adulto && /^MI_(Peasant|Ranger)/.test(velho.name)) cor = new THREE.Color(0xffffff).lerp(new THREE.Color(a.roupa), 0.5);
      malha.material = new THREE.MeshToonMaterial({ map: velho.map ?? null, color: cor, gradientMap: receita.adulto ? rampaPele() : rampa, vertexColors: !!malha.geometry.attributes.color });
      if (receita.adulto && velho.name === 'MI_Eyes') malha.material = new THREE.MeshBasicMaterial({ map: velho.map ?? null }) as unknown as THREE.MeshToonMaterial;
      // roupa e cabelo por cima da pele: o corpo inteiro fica por baixo e não pode vazar nas dobras
      if (receita.adulto && !/^MI_(Superhero|Eyes)/.test(velho.name)) {
        malha.material.polygonOffset = true;
        malha.material.polygonOffsetFactor = -2;
        malha.material.polygonOffsetUnits = -6;
      }
      if ((malha.material as THREE.MeshToonMaterial).isMeshToonMaterial) materiais.push(malha.material as THREE.MeshToonMaterial);
      const miudo = receita.adulto && /^MI_(Eyes|Hair_1)$/.test(velho.name); // olhos e sobrancelhas: sem contorno
      if (malha.isSkinnedMesh && o.visible && !miudo) {
        const esp = { value: 0.018 };
        const t = new THREE.SkinnedMesh(geometriaSuave(malha.geometry), tintaPele(esp));
        t.position.copy(malha.position);
        t.quaternion.copy(malha.quaternion);
        t.scale.copy(malha.scale);
        t.bind(malha.skeleton, malha.bindMatrix);
        t.frustumCulled = false;
        tintas.push({ malha, esp });
        malha.parent?.add(t);
      }
    });
    // normaliza a altura para a mesma escala do personagem procedural
    modelo.updateMatrixWorld(true);
    const caixa = new THREE.Box3().setFromObject(modelo);
    const dim = receita.medida === 'altura' ? caixa.max.y - caixa.min.y : Math.max(caixa.max.x - caixa.min.x, caixa.max.y - caixa.min.y, caixa.max.z - caixa.min.z);
    const k = (receita.alvo * (receita.adulto ? fase.altura : 1) * (receita.medida === 'altura' ? a.escala : Math.min(1.2, a.escala))) / Math.max(0.1, dim);
    modelo.scale.setScalar(k);
    const dimMax = Math.max(caixa.max.x - caixa.min.x, caixa.max.y - caixa.min.y, caixa.max.z - caixa.min.z);
    for (const { malha, esp } of tintas) {
      malha.geometry.computeBoundingBox();
      const g = malha.geometry.boundingBox!;
      const geo = Math.max(g.max.x - g.min.x, g.max.y - g.min.y, g.max.z - g.min.z, 1e-6);
      esp.value = ((receita.adulto ? 0.008 : manhwa ? 0.03 : 0.02) * geo) / Math.max(1e-6, dimMax * k);
          }
    modelo.position.y -= caixa.min.y * k;
    modelo.position.x -= ((caixa.min.x + caixa.max.x) / 2) * k;
    modelo.position.z -= ((caixa.min.z + caixa.max.z) / 2) * k;
    if (receita.adulto) {
      modeloAdulto = modelo;
      baseY = modelo.position.y;
      ossosFase = { cabeca: modelo.getObjectByName('Head'), costas: modelo.getObjectByName('spine_02'), pescoco: modelo.getObjectByName('neck_01') };
    }
    if (manhwa && !receita.adulto) {
      ossoCabeca = modelo.getObjectByName('head') ?? null;
      let cabecaMalha: THREE.Mesh | null = null;
      modelo.traverse((o) => { if (!cabecaMalha && (o as THREE.Mesh).isMesh && /_Head$/.test(o.name)) cabecaMalha = o as THREE.Mesh; });
      if (ossoCabeca && cabecaMalha) {
        modelo.updateWorldMatrix(false, true); // ainda fora do grupo: o mundo aqui é o espaço do modelo, de frente para +z
        rabo = cabeloManhwa(cabecaMalha, ossoCabeca, a.cabelo, a.faixa)[0];
      }
    }
    grupo.add(modelo);
    mixer = new THREE.AnimationMixer(modelo);
    acoes = {};
    (Object.keys(receita.clipes) as Acao[]).forEach((id) => {
      const nome = receita.clipes[id].nome;
      const clipe = gltf.animations.find((x) => x.name === nome) ?? gltf.animations.find((x) => x.name.endsWith('|' + nome));
      if (clipe) acoes[id] = mixer!.clipAction(clipe);
    });
    tocar(pendente ?? acao);
  });

  return {
    grupo,
    peito,
    get acao() {
      return acao;
    },
    raio: receita.medida === 'altura' ? 0.9 : (receita.alvo * Math.min(1.2, a.escala)) / 2,
    fazer(nova, duracao) {
      tocar(nova, duracao);
    },
    atualizar(dt) {
      mixer?.update(dt);
      tempo += dt;
      if (modeloAdulto) {
        modeloAdulto.position.y = baseY;
        if (acao === 'meditar' && atual?.getClip().name.includes('Sitting')) cruzarPernas(modeloAdulto, modeloAdulto, 0, receita.alvo * a.escala * fase.altura);
        if (fase.cabeca !== 1) ossosFase.cabeca?.scale.setScalar(fase.cabeca);
        if (fase.curva) {
          curvar(modeloAdulto, ossosFase.costas, fase.curva);
          curvar(modeloAdulto, ossosFase.pescoco, -fase.curva * 0.6); // olha para a frente, não para o chão
        }
      }
      if (ossoCabeca) ossoCabeca.scale.setScalar(CABECA_MANHWA);
      if (rabo) rabo.rotation.z = Math.sin(tempo * 1.7) * 0.08;
      if (clarao > 0) {
        clarao = Math.max(0, clarao - dt);
        const k = (clarao / CLARAO) * 0.85;
        for (const m of materiais) m.emissive.setRGB(k, k, k * 0.9);
      }
      if (voltarEm > 0) {
        voltarEm -= dt;
        if (voltarEm <= 0) tocar('parado');
      }
    },
  };
}
