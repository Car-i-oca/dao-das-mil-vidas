import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { Acao, Aparencia, Personagem } from './personagem';
import { rampaToon } from './materiais';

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

const DURACAO_PADRAO = 0.6;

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

  carregar(receita.arquivo).then((gltf) => {
    const modelo = SkeletonUtils.clone(gltf.scene) as THREE.Group;
    const rampa = rampaToon();
    const tintas: { malha: THREE.SkinnedMesh; esp: { value: number } }[] = [];
    const nos: THREE.Object3D[] = [];
    modelo.traverse((o) => nos.push(o)); // lista fixa: os contornos criados abaixo não entram na varredura
    nos.forEach((o) => {
      if (receita.esconder.includes(o.name)) o.visible = false;
      const malha = o as THREE.SkinnedMesh;
      if (!malha.isMesh) return;
      const velho = malha.material as THREE.MeshStandardMaterial;
      // as feras ganham a cor do modelo do jogo (lobo roxo, cobra do arrozal...) misturada à cor original
      const cor = receita.medida === 'maior' ? velho.color.clone().lerp(new THREE.Color(a.roupa), 0.6) : velho.color;
      malha.material = new THREE.MeshToonMaterial({ map: velho.map ?? null, color: cor, gradientMap: rampa, vertexColors: !!malha.geometry.attributes.color });
      materiais.push(malha.material as THREE.MeshToonMaterial);
      if (malha.isSkinnedMesh && o.visible) {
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
      esp.value = (0.02 * geo) / Math.max(1e-6, dimMax * k);
          }
    modelo.position.y -= caixa.min.y * k;
    modelo.position.x -= ((caixa.min.x + caixa.max.x) / 2) * k;
    modelo.position.z -= ((caixa.min.z + caixa.max.z) / 2) * k;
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
