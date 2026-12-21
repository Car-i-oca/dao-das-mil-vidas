import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { Acao, Aparencia, Personagem } from './personagem';
import type { Adulto } from '../data/aparencia';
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
async function montarAdulto(ad: Adulto): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> {
  const nomes = [`adulto/corpo-${ad.corpo}.glb`, `adulto/roupa-${ad.roupa}-${ad.corpo}.glb`, `adulto/cabelo-${ad.cabelo}.glb`];
  if (ad.barba) nomes.push('adulto/barba.glb');
  const [corpo, ...pecas] = await Promise.all(nomes.map(carregar));
  const anims = await Promise.all(ANIMACOES_ADULTO.map(carregar));
  const modelo = SkeletonUtils.clone(corpo.scene) as THREE.Group;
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
  peito.position.set(0, receita.medida === 'altura' ? 1.35 * a.escala : 0.8, receita.medida === 'altura' ? 0.1 : 0.5);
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
    else alvo.timeScale = nova === 'andar' ? 1.3 : 1;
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
      if (receita.adulto && /^MI_Hair/.test(velho.name)) cor = new THREE.Color(a.cabelo).offsetHSL(0, 0, 0.12);
      malha.material = new THREE.MeshToonMaterial({ map: velho.map ?? null, color: cor, gradientMap: rampa, vertexColors: !!malha.geometry.attributes.color });
      materiais.push(malha.material as THREE.MeshToonMaterial);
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
    const k = (receita.alvo * (receita.medida === 'altura' ? a.escala : Math.min(1.2, a.escala))) / Math.max(0.1, dim);
    modelo.scale.setScalar(k);
    const dimMax = Math.max(caixa.max.x - caixa.min.x, caixa.max.y - caixa.min.y, caixa.max.z - caixa.min.z);
    for (const { malha, esp } of tintas) {
      malha.geometry.computeBoundingBox();
      const g = malha.geometry.boundingBox!;
      const geo = Math.max(g.max.x - g.min.x, g.max.y - g.min.y, g.max.z - g.min.z, 1e-6);
      esp.value = ((manhwa ? 0.03 : 0.02) * geo) / Math.max(1e-6, dimMax * k);
          }
    modelo.position.y -= caixa.min.y * k;
    modelo.position.x -= ((caixa.min.x + caixa.max.x) / 2) * k;
    modelo.position.z -= ((caixa.min.z + caixa.max.z) / 2) * k;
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
