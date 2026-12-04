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
  /** Nós de arma/acessório a manter visíveis (os outros são escondidos). */
  manter: string[];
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
export const RECEITAS: Record<string, Receita> = {
  ladino: { arquivo: 'Rogue.glb', manter: ['Knife', 'Rogue_Cape'], clipes: CLIPES_BASE },
  esqueleto: { arquivo: 'Skeleton_Warrior.glb', manter: [], clipes: CLIPES_BASE },
};

const DURACAO_PADRAO = 0.6;
const ALTURA_ALVO = 2.15;

/** Contorno de tinta para malhas com esqueleto: infla o casco ao longo da normal. */
function tintaPele(): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ color: 0x15121a, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(objectNormal) * 0.018;');
  };
  return m;
}

export function criarPersonagemGlb(receitaId: string, a: Aparencia): Personagem {
  const receita = RECEITAS[receitaId];
  const grupo = new THREE.Group();
  const peito = new THREE.Object3D();
  peito.position.set(0, 1.35 * a.escala, 0.1);
  grupo.add(peito);

  let acao: Acao = 'parado';
  let pendente: Acao | null = null;
  let voltarEm = 0;
  let mixer: THREE.AnimationMixer | null = null;
  let acoes: Partial<Record<Acao, THREE.AnimationAction>> = {};
  let atual: THREE.AnimationAction | null = null;

  const tocar = (nova: Acao, duracao?: number) => {
    acao = nova;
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
    const tintas: THREE.SkinnedMesh[] = [];
    modelo.traverse((o) => {
      if (receita.manter.length && o.parent && /^(Knife|Knife_Offhand|1H_Crossbow|2H_Crossbow|Throwable)$/.test(o.name) && !receita.manter.includes(o.name)) o.visible = false;
      const malha = o as THREE.SkinnedMesh;
      if (!malha.isMesh) return;
      const velho = malha.material as THREE.MeshStandardMaterial;
      malha.material = new THREE.MeshToonMaterial({ map: velho.map ?? null, color: velho.color, gradientMap: rampa });
      if (malha.isSkinnedMesh && o.visible) {
        const t = new THREE.SkinnedMesh(malha.geometry, tintaPele());
        t.bind(malha.skeleton, malha.bindMatrix);
        t.frustumCulled = false;
        tintas.push(t);
        malha.parent?.add(t);
      }
    });
    // normaliza a altura para a mesma escala do personagem procedural
    const caixa = new THREE.Box3().setFromObject(modelo);
    const k = (ALTURA_ALVO * a.escala) / Math.max(0.1, caixa.max.y - caixa.min.y);
    modelo.scale.setScalar(k);
    modelo.position.y -= caixa.min.y * k;
    grupo.add(modelo);
    mixer = new THREE.AnimationMixer(modelo);
    acoes = {};
    (Object.keys(receita.clipes) as Acao[]).forEach((id) => {
      const clipe = THREE.AnimationClip.findByName(gltf.animations, receita.clipes[id].nome);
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
    fazer(nova, duracao) {
      tocar(nova, duracao);
    },
    atualizar(dt) {
      mixer?.update(dt);
      if (voltarEm > 0) {
        voltarEm -= dt;
        if (voltarEm <= 0) tocar('parado');
      }
    },
  };
}
