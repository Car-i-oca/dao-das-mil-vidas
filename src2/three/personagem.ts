import * as THREE from 'three';
import { comTinta, toon } from './materiais';
import { criarPersonagemGlb } from './personagem-glb';

import type { Aparencia } from '../data/aparencia';
export type { Aparencia, Arma } from '../data/aparencia';
export type Acao = 'parado' | 'andar' | 'meditar' | 'golpe' | 'pesado' | 'defesa' | 'esquiva' | 'foco' | 'dano' | 'rompimento' | 'queda' | 'vitoria';

export interface Personagem {
  grupo: THREE.Group;
  /** Ponto (em coordenadas do grupo) onde os golpes acertam. */
  peito: THREE.Object3D;
  fazer(acao: Acao, duracao?: number): void;
  atualizar(dt: number): void;
  readonly acao: Acao;
  /** Meia-largura aproximada (para a câmera da luta enquadrar feras grandes). */
  readonly raio: number;
}

const DURACAO: Partial<Record<Acao, number>> = { golpe: 0.5, pesado: 0.8, defesa: 0.6, esquiva: 0.5, foco: 0.9, dano: 0.45, rompimento: 3.2, queda: 1, vitoria: 1.2 };

function junta(pai: THREE.Object3D, x: number, y: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  pai.add(g);
  return g;
}

function peca(pai: THREE.Object3D, geo: THREE.BufferGeometry, cor: number, y = 0, esp = 1.07): THREE.Group {
  const m = comTinta(geo, toon(cor), esp);
  m.position.y = y;
  pai.add(m);
  return m;
}

/** Humano estilizado: cabeça grande, olhos de anime, túnica e faixa da trilha. */
function humano(a: Aparencia) {
  const raiz = new THREE.Group();
  const quadril = junta(raiz, 0, 0.95, 0);
  const tronco = junta(quadril, 0, 0.05, 0);
  peca(tronco, new THREE.CylinderGeometry(0.26, 0.3, 0.62, 7), a.roupa, 0.32);
  peca(tronco, new THREE.CylinderGeometry(0.31, 0.31, 0.1, 7), a.faixa, 0.05, 1.04);
  peca(quadril, new THREE.CylinderGeometry(0.3, 0.46, 0.55, 8), a.roupa, -0.22); // saia da túnica
  const pescoco = junta(tronco, 0, 0.66, 0);
  const cabeca = junta(pescoco, 0, 0.26, 0);
  peca(cabeca, new THREE.IcosahedronGeometry(0.27, 1), a.pele);
  // Cabelo: calota + mechas pontudas de mangá + coque.
  peca(cabeca, new THREE.SphereGeometry(0.29, 9, 6, 0, Math.PI * 2, 0, Math.PI / 1.9), a.cabelo, 0.04);
  for (let i = 0; i < 5; i++) {
    const mecha = peca(cabeca, new THREE.ConeGeometry(0.07, 0.24, 4), a.cabelo, 0, 1.1);
    mecha.position.set(-0.16 + i * 0.08, 0.12, 0.22);
    mecha.rotation.x = 2.6;
  }
  const coque = peca(cabeca, new THREE.IcosahedronGeometry(0.11, 0), a.cabelo, 0.3);
  coque.position.z = -0.08;
  // Olhos grandes com brilho.
  const olhoGeo = new THREE.BoxGeometry(0.07, 0.11, 0.02);
  const brilhoGeo = new THREE.BoxGeometry(0.025, 0.035, 0.022);
  for (const x of [-0.09, 0.09]) {
    const olho = new THREE.Mesh(olhoGeo, new THREE.MeshBasicMaterial({ color: 0x15121a }));
    olho.position.set(x, -0.01, 0.255);
    const brilho = new THREE.Mesh(brilhoGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
    brilho.position.set(x + 0.015, 0.02, 0.262);
    cabeca.add(olho, brilho);
  }
  const membro = (x: number, lado: 1 | -1) => {
    const ombro = junta(tronco, x, 0.58, 0);
    peca(ombro, new THREE.CylinderGeometry(0.09, 0.08, 0.36, 6), a.roupa, -0.18);
    const cotovelo = junta(ombro, 0, -0.36, 0);
    peca(cotovelo, new THREE.CylinderGeometry(0.075, 0.065, 0.32, 6), a.roupa, -0.16);
    const mao = junta(cotovelo, 0, -0.34, 0);
    peca(mao, new THREE.IcosahedronGeometry(0.07, 0), a.pele);
    ombro.rotation.z = 0.12 * lado;
    return { ombro, cotovelo, mao };
  };
  const bE = membro(-0.36, 1);
  const bD = membro(0.36, -1);
  const perna = (x: number) => {
    const coxa = junta(quadril, x, -0.1, 0);
    peca(coxa, new THREE.CylinderGeometry(0.11, 0.09, 0.42, 6), 0x2a2430, -0.21);
    const joelho = junta(coxa, 0, -0.42, 0);
    peca(joelho, new THREE.CylinderGeometry(0.085, 0.07, 0.4, 6), 0x2a2430, -0.2);
    const pe = peca(joelho, new THREE.BoxGeometry(0.13, 0.08, 0.24), 0x15121a, -0.42);
    pe.position.z = 0.05;
    return { coxa, joelho };
  };
  const pE = perna(-0.14);
  const pD = perna(0.14);
  // Arma na mão direita.
  if (a.arma === 'espada') {
    const lamina = peca(bD.mao, new THREE.BoxGeometry(0.05, 0.95, 0.015), 0xdfe6ee, -0.5, 1.12);
    lamina.rotation.x = Math.PI;
    peca(bD.mao, new THREE.BoxGeometry(0.18, 0.04, 0.05), 0x8a6a2a, 0);
  } else if (a.arma === 'lanca') {
    const haste = peca(bD.mao, new THREE.CylinderGeometry(0.025, 0.025, 2, 5), 0x6b4a2a, 0, 1.15);
    haste.rotation.x = Math.PI / 2;
    const ponta = peca(bD.mao, new THREE.ConeGeometry(0.06, 0.25, 4), 0xdfe6ee, 0, 1.12);
    ponta.position.z = 1.1;
    ponta.rotation.x = Math.PI / 2;
  } else if (a.arma === 'agulhas') {
    for (let i = 0; i < 3; i++) {
      const ag = peca(bD.mao, new THREE.CylinderGeometry(0.008, 0.008, 0.25, 3), 0xc77dff, 0, 1.3);
      ag.position.set(-0.04 + i * 0.04, 0, 0.1);
      ag.rotation.x = Math.PI / 2;
    }
  }
  return { raiz, quadril, tronco, cabeca, bE, bD, pE, pD };
}

/** Besta da Fenda: quadrúpede de escamas com olhos acesos. */
function besta(a: Aparencia) {
  const raiz = new THREE.Group();
  const quadril = junta(raiz, 0, 0.75, 0);
  const tronco = junta(quadril, 0, 0, 0);
  const corpo = peca(tronco, new THREE.IcosahedronGeometry(0.55, 1), a.roupa);
  corpo.scale.set(1, 0.75, 1.5);
  const cabeca = junta(tronco, 0, 0.25, 0.8);
  const cranio = peca(cabeca, new THREE.IcosahedronGeometry(0.32, 0), a.roupa);
  cranio.scale.set(1, 0.8, 1.3);
  for (const x of [-0.18, 0.18]) {
    const chifre = peca(cabeca, new THREE.ConeGeometry(0.06, 0.4, 4), 0xe8dcc8, 0.3, 1.1);
    chifre.position.x = x;
    chifre.rotation.x = -0.6;
    const olho = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshBasicMaterial({ color: a.faixa }));
    olho.position.set(x * 0.7, 0.06, 0.36);
    cabeca.add(olho);
  }
  const pata = (x: number, z: number) => {
    const coxa = junta(quadril, x, -0.15, z);
    peca(coxa, new THREE.CylinderGeometry(0.12, 0.08, 0.6, 5), a.roupa, -0.3);
    const joelho = junta(coxa, 0, -0.6, 0);
    return { coxa, joelho };
  };
  const pE = pata(-0.35, 0.5);
  const pD = pata(0.35, 0.5);
  const tE = pata(-0.35, -0.5);
  const tD = pata(0.35, -0.5);
  const cauda = peca(tronco, new THREE.ConeGeometry(0.12, 0.9, 5), a.roupa, 0.1);
  cauda.position.z = -1;
  cauda.rotation.x = -1.9;
  return { raiz, quadril, tronco, cabeca, pE, pD, tE, tD, cauda };
}

/** Visual novo (KayKit) por padrão; o parâmetro visual=proc na URL volta aos personagens procedurais. */
const VISUAL_PROC = typeof location !== 'undefined' && /[?&]visual=proc/.test(location.search);
export function criarPersonagem(a: Aparencia): Personagem {
  if (a.adulto && !a.besta && !VISUAL_PROC) return criarPersonagemGlb('adulto', a);
  if (a.modelo && !VISUAL_PROC) return criarPersonagemGlb(a.modelo, a);
  return criarPersonagemProcedural(a);
}

function criarPersonagemProcedural(a: Aparencia): Personagem {
  const grupo = new THREE.Group();
  const peito = new THREE.Object3D();
  let acao: Acao = 'parado';
  let t = 0;
  let dur = 0;
  let relogio = 0;
  const h = a.besta ? null : humano(a);
  const b = a.besta ? besta(a) : null;
  const raiz = (h ?? b)!.raiz;
  grupo.add(raiz);
  grupo.scale.setScalar(a.escala);
  peito.position.set(0, a.besta ? 0.8 : 1.35, a.besta ? 0.6 : 0.1);
  grupo.add(peito);

  const ease = (x: number) => Math.sin(Math.min(1, Math.max(0, x)) * Math.PI);

  function poseHumano(): void {
    if (!h) return;
    const p = dur > 0 ? t / dur : 0;
    const resp = Math.sin(relogio * 2.2) * 0.03;
    // pose base
    raiz.position.set(0, 0, 0);
    raiz.rotation.set(0, 0, 0);
    h.quadril.position.y = 0.95 + resp * 0.5;
    h.tronco.rotation.set(resp, 0, 0);
    h.cabeca.rotation.set(-resp, 0, 0);
    h.bE.ombro.rotation.set(0.1, 0, 0.15);
    h.bD.ombro.rotation.set(0.1, 0, -0.15);
    h.bE.cotovelo.rotation.set(-0.3, 0, 0);
    h.bD.cotovelo.rotation.set(-0.5, 0, 0);
    h.pE.coxa.rotation.set(0, 0, 0.05);
    h.pD.coxa.rotation.set(0, 0, -0.05);
    h.pE.joelho.rotation.set(0, 0, 0);
    h.pD.joelho.rotation.set(0, 0, 0);
    switch (acao) {
      case 'andar': {
        const s = Math.sin(relogio * 8);
        h.pE.coxa.rotation.x = s * 0.6;
        h.pD.coxa.rotation.x = -s * 0.6;
        h.pE.joelho.rotation.x = Math.max(0, -s) * 0.8;
        h.pD.joelho.rotation.x = Math.max(0, s) * 0.8;
        h.bE.ombro.rotation.x = -s * 0.5;
        h.bD.ombro.rotation.x = s * 0.5;
        h.quadril.position.y = 0.95 + Math.abs(s) * 0.05;
        break;
      }
      case 'meditar':
        h.quadril.position.y = 0.42 + resp * 0.5;
        h.pE.coxa.rotation.set(-1.45, 0, 0.7);
        h.pD.coxa.rotation.set(-1.45, 0, -0.7);
        h.pE.joelho.rotation.set(1.9, 0, 0);
        h.pD.joelho.rotation.set(1.9, 0, 0);
        h.bE.ombro.rotation.set(-0.5, 0, 0.35);
        h.bD.ombro.rotation.set(-0.5, 0, -0.35);
        h.bE.cotovelo.rotation.set(-1.2, 0, 0);
        h.bD.cotovelo.rotation.set(-1.2, 0, 0);
        break;
      case 'golpe':
      case 'pesado': {
        const e = ease(p);
        raiz.position.z = e * (acao === 'pesado' ? 1.1 : 0.7);
        h.tronco.rotation.y = -e * 0.6;
        h.tronco.rotation.x = e * 0.25;
        h.bD.ombro.rotation.set(-1.5 * e, 0, -0.2);
        h.bD.cotovelo.rotation.x = -0.1;
        h.bE.ombro.rotation.set(0.6 * e, 0, 0.4);
        h.pE.coxa.rotation.x = -0.7 * e;
        h.pE.joelho.rotation.x = 0.6 * e;
        h.pD.coxa.rotation.x = 0.4 * e;
        if (acao === 'pesado') raiz.position.y = Math.sin(p * Math.PI) * 0.5;
        break;
      }
      case 'defesa': {
        const e = ease(p) * 0.5 + 0.5;
        h.bE.ombro.rotation.set(-1.3 * e, 0, -0.5 * e);
        h.bD.ombro.rotation.set(-1.3 * e, 0, 0.5 * e);
        h.bE.cotovelo.rotation.x = -1.4 * e;
        h.bD.cotovelo.rotation.x = -1.4 * e;
        h.quadril.position.y = 0.85;
        h.pE.coxa.rotation.x = -0.3;
        h.pE.joelho.rotation.x = 0.5;
        break;
      }
      case 'esquiva': {
        const e = ease(p);
        raiz.position.x = e * 0.9;
        raiz.rotation.z = -e * 0.4;
        h.quadril.position.y = 0.95 + e * 0.3;
        break;
      }
      case 'foco': {
        const e = ease(p);
        h.bE.ombro.rotation.set(-0.4 - e * 1.2, 0, 0.6);
        h.bD.ombro.rotation.set(-0.4 - e * 1.2, 0, -0.6);
        h.cabeca.rotation.x = -0.3 * e;
        break;
      }
      case 'dano': {
        const e = ease(p);
        raiz.position.z = -e * 0.5;
        h.tronco.rotation.x = -e * 0.5;
        h.cabeca.rotation.x = -e * 0.4;
        break;
      }
      case 'rompimento': {
        const e = Math.min(1, p * 1.6);
        raiz.position.y = Math.sin(e * Math.PI * 0.5) * 1.6 + Math.sin(relogio * 3) * 0.05;
        raiz.rotation.y = p * Math.PI * 4;
        h.bE.ombro.rotation.set(0, 0, 0.3 + e * 1.4);
        h.bD.ombro.rotation.set(0, 0, -0.3 - e * 1.4);
        h.cabeca.rotation.x = -0.5 * e;
        h.pE.coxa.rotation.x = 0.3;
        h.pD.coxa.rotation.x = -0.2;
        break;
      }
      case 'queda': {
        const e = Math.min(1, p * 1.5);
        raiz.rotation.x = -e * 1.45;
        raiz.position.y = e * 0.2;
        raiz.position.z = -e * 0.6;
        break;
      }
      case 'vitoria': {
        const e = ease(Math.min(1, p * 1.5));
        h.bD.ombro.rotation.set(-2.6 * e, 0, -0.2);
        h.cabeca.rotation.x = -0.2 * e;
        break;
      }
    }
  }

  function poseBesta(): void {
    if (!b) return;
    const p = dur > 0 ? t / dur : 0;
    const resp = Math.sin(relogio * 3) * 0.04;
    raiz.position.set(0, 0, 0);
    raiz.rotation.set(0, 0, 0);
    b.quadril.position.y = 0.75 + resp;
    b.cabeca.rotation.set(Math.sin(relogio * 1.3) * 0.1, Math.sin(relogio * 0.9) * 0.2, 0);
    b.cauda.rotation.y = Math.sin(relogio * 2) * 0.4;
    for (const pt of [b.pE, b.pD, b.tE, b.tD]) pt.coxa.rotation.set(0, 0, 0);
    if (acao === 'andar') {
      const s = Math.sin(relogio * 7);
      b.pE.coxa.rotation.x = s * 0.5;
      b.tD.coxa.rotation.x = s * 0.5;
      b.pD.coxa.rotation.x = -s * 0.5;
      b.tE.coxa.rotation.x = -s * 0.5;
    }
    if (acao === 'golpe' || acao === 'pesado') {
      const e = ease(p);
      raiz.position.z = e * 1.2;
      raiz.position.y = e * 0.4;
      b.cabeca.rotation.x = -e * 0.6;
      b.pE.coxa.rotation.x = -e;
      b.pD.coxa.rotation.x = -e;
    }
    if (acao === 'defesa') b.quadril.position.y = 0.55;
    if (acao === 'esquiva') raiz.position.x = ease(p) * 1;
    if (acao === 'dano') {
      raiz.position.z = -ease(p) * 0.6;
      b.cabeca.rotation.x = 0.5 * ease(p);
    }
    if (acao === 'foco') b.cabeca.rotation.x = -0.7 * ease(p);
    if (acao === 'queda') {
      const e = Math.min(1, p * 1.5);
      raiz.rotation.z = e * 1.5;
      raiz.position.y = -e * 0.3;
    }
  }

  return {
    grupo,
    peito,
    get acao() {
      return acao;
    },
    raio: a.besta ? 1.4 * a.escala : 0.9,
    fazer(nova, duracao) {
      acao = nova;
      t = 0;
      dur = duracao ?? DURACAO[nova] ?? 0;
    },
    atualizar(dt) {
      relogio += dt;
      t += dt;
      if (dur > 0 && t >= dur && acao !== 'queda' && acao !== 'meditar') {
        acao = acao === 'rompimento' ? 'meditar' : 'parado';
        dur = 0;
        t = 0;
      }
      if (h) poseHumano();
      else poseBesta();
    },
  };
}

