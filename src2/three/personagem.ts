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

/**
 * Humano no traço de manhwa de murim: corpo alongado (cerca de seis cabeças e meia), olhos finos e
 * afiados, franja em mechas, rabo de cavalo alto com fita, túnica longa de gola cruzada, mangas largas,
 * faixa com pontas soltas e espada reta com borla. Mesmas juntas do humano antigo, então as animações
 * servem para os dois.
 */
function humanoManhwa(a: Aparencia) {
  const raiz = new THREE.Group();
  const pos = (g: THREE.Object3D, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
    g.position.set(x, y, z);
    g.rotation.set(rx, ry, rz);
    return g;
  };
  const quadril = junta(raiz, 0, 0.95, 0);
  const tronco = junta(quadril, 0, 0.04, 0);
  // Tronco: túnica de ombros largos e cintura fina, achatada de frente.
  const peito = peca(tronco, new THREE.CylinderGeometry(0.21, 0.15, 0.52, 14), a.roupa, 0.27, 1.05);
  peito.scale.set(1, 1, 0.72);
  // Gola cruzada: a túnica de baixo, clara, aparece em V no peito.
  for (const lado of [-1, 1]) {
    const gola = peca(tronco, new THREE.BoxGeometry(0.035, 0.3, 0.02), 0xf1ece2, 0, 1.12);
    pos(gola, lado * 0.045, 0.41, 0.135, -0.18, 0, lado * 0.42);
  }
  // Faixa da cintura, com duas pontas soltas do lado.
  const faixa = peca(tronco, new THREE.CylinderGeometry(0.162, 0.162, 0.09, 14), a.faixa, 0.03, 1.05);
  faixa.scale.set(1, 1, 0.78);
  for (const [dx, comp] of [[0.03, 0.34], [0.07, 0.28]] as const) {
    const ponta = peca(tronco, new THREE.BoxGeometry(0.05, comp, 0.015), a.faixa, 0, 1.1);
    pos(ponta, 0.15 + dx * 0.2, -comp / 2, 0.06 + dx, 0, 0, 0.12);
  }
  // Saia longa da túnica até a canela, aberta embaixo.
  const saia = peca(quadril, new THREE.CylinderGeometry(0.16, 0.33, 0.74, 16), a.roupa, -0.36, 1.04);
  saia.scale.set(1, 1, 0.8);
  const pescoco = junta(tronco, 0, 0.55, 0);
  peca(pescoco, new THREE.CylinderGeometry(0.045, 0.05, 0.1, 8), a.pele, 0.03);
  const cabeca = junta(pescoco, 0, 0.17, 0);
  const rosto = peca(cabeca, new THREE.SphereGeometry(0.135, 16, 12), a.pele, 0, 1.05);
  rosto.scale.set(0.92, 1.12, 0.98);
  // Queixo fino: um cone curto deixa o rosto em V, como nos quadrinhos.
  const queixo = peca(cabeca, new THREE.ConeGeometry(0.085, 0.09, 12), a.pele, -0.12, 1.0);
  queixo.rotation.x = Math.PI;
  // Olhos finos e afiados, com um ponto de brilho; sobrancelhas em diagonal.
  const tinta = new THREE.MeshBasicMaterial({ color: 0x15121a });
  const branco = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const lado of [-1, 1]) {
    const olho = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.024, 0.01), tinta);
    pos(olho, lado * 0.05, 0.0, 0.128, 0, 0, lado * -0.18);
    const brilho = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.012), branco);
    pos(brilho, lado * 0.05 + 0.01, 0.004, 0.133);
    const sobrancelha = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.011, 0.01), tinta);
    pos(sobrancelha, lado * 0.052, 0.045, 0.126, 0, 0, lado * -0.32);
    cabeca.add(olho, brilho, sobrancelha);
  }
  // Cabelo: calota, franja em mechas pontudas, duas mechas longas emoldurando o rosto e rabo alto com fita.
  const calota = peca(cabeca, new THREE.SphereGeometry(0.152, 16, 10, 0, Math.PI * 2, 0, Math.PI / 1.75), a.cabelo, 0.025, 1.05);
  calota.scale.set(1, 1.05, 1.04);
  const franja: [number, number, number, number][] = [[-0.09, 0.2, 0.35, 0.16], [-0.04, 0.22, 0.12, 0.18], [0.02, 0.21, -0.1, 0.17], [0.07, 0.19, -0.3, 0.15], [0.11, 0.16, -0.5, 0.13]];
  for (const [x, comp, rz, y] of franja) {
    const m = peca(cabeca, new THREE.ConeGeometry(0.035, comp, 5), a.cabelo, 0, 1.08);
    pos(m, x, y - comp / 2 + 0.02, 0.118, 0.32, 0, rz);
    m.rotation.x = Math.PI + 0.32;
  }
  for (const lado of [-1, 1]) {
    const mecha = peca(cabeca, new THREE.ConeGeometry(0.035, 0.36, 5), a.cabelo, 0, 1.08);
    pos(mecha, lado * 0.125, -0.08, 0.05, Math.PI - 0.08, 0, lado * -0.12);
  }
  const coque = peca(cabeca, new THREE.SphereGeometry(0.06, 10, 8), a.cabelo, 0, 1.08);
  pos(coque, 0, 0.13, -0.09);
  const fita = peca(cabeca, new THREE.TorusGeometry(0.05, 0.016, 6, 12), a.faixa, 0, 1.1);
  pos(fita, 0, 0.12, -0.12, 0.9, 0, 0);
  let rabo: THREE.Object3D = junta(cabeca, 0, 0.13, -0.13);
  rabo.rotation.x = 0.55;
  for (const [r, comp] of [[0.055, 0.26], [0.045, 0.26], [0.032, 0.24]] as const) {
    const seg = peca(rabo, new THREE.ConeGeometry(r, comp, 7), a.cabelo, 0, 1.08);
    seg.rotation.x = Math.PI;
    seg.position.y = -comp / 2;
    const prox = junta(rabo, 0, -comp * 0.92, 0);
    prox.rotation.x = 0.25;
    rabo = prox;
  }
  // Braços com mangas que alargam no punho.
  const membro = (x: number, lado: 1 | -1) => {
    const ombro = junta(tronco, x, 0.47, 0);
    peca(ombro, new THREE.SphereGeometry(0.07, 10, 8), a.roupa, 0, 1.06);
    peca(ombro, new THREE.CylinderGeometry(0.06, 0.055, 0.3, 10), a.roupa, -0.15, 1.06);
    const cotovelo = junta(ombro, 0, -0.3, 0);
    peca(cotovelo, new THREE.CylinderGeometry(0.06, 0.115, 0.3, 12), a.roupa, -0.15, 1.05);
    const mao = junta(cotovelo, 0, -0.33, 0);
    peca(mao, new THREE.SphereGeometry(0.045, 8, 6), a.pele, 0.0, 1.08);
    if (a.arma === 'punho') peca(mao, new THREE.CylinderGeometry(0.05, 0.05, 0.06, 8), 0xf1ece2, 0.05, 1.08);
    ombro.rotation.z = 0.1 * lado;
    return { ombro, cotovelo, mao };
  };
  const bE = membro(-0.25, 1);
  const bD = membro(0.25, -1);
  // Pernas longas, calça escura e botas de cano alto.
  const perna = (x: number) => {
    const coxa = junta(quadril, x, -0.06, 0);
    peca(coxa, new THREE.CylinderGeometry(0.08, 0.065, 0.46, 10), 0x2a2430, -0.23);
    const joelho = junta(coxa, 0, -0.46, 0);
    peca(joelho, new THREE.CylinderGeometry(0.068, 0.058, 0.4, 10), 0x2a2430, -0.2);
    const bota = peca(joelho, new THREE.CylinderGeometry(0.066, 0.07, 0.2, 10), 0x3a2a20, -0.3, 1.06);
    bota.scale.set(1, 1, 1.05);
    const pe = peca(joelho, new THREE.BoxGeometry(0.1, 0.06, 0.2), 0x3a2a20, -0.41);
    pe.position.z = 0.04;
    return { coxa, joelho };
  };
  const pE = perna(-0.09);
  const pD = perna(0.09);
  // Armas: espada reta com borla vermelha, lança, agulhas.
  if (a.arma === 'espada') {
    const lamina = peca(bD.mao, new THREE.BoxGeometry(0.032, 0.92, 0.01), 0xe8eef4, -0.52, 1.1);
    lamina.rotation.x = Math.PI;
    peca(bD.mao, new THREE.BoxGeometry(0.13, 0.025, 0.04), 0xc9a227, -0.04);
    peca(bD.mao, new THREE.CylinderGeometry(0.018, 0.018, 0.16, 6), 0x3a2a20, 0.06);
    const borla = peca(bD.mao, new THREE.ConeGeometry(0.03, 0.14, 6), 0xb3262e, 0.2);
    borla.rotation.x = Math.PI;
  } else if (a.arma === 'lanca') {
    const haste = peca(bD.mao, new THREE.CylinderGeometry(0.02, 0.02, 2.1, 6), 0x6b4a2a, 0, 1.15);
    haste.rotation.x = Math.PI / 2;
    const ponta = peca(bD.mao, new THREE.ConeGeometry(0.05, 0.24, 6), 0xe8eef4, 0, 1.1);
    pos(ponta, 0, 0, 1.15, Math.PI / 2, 0, 0);
    const borla = peca(bD.mao, new THREE.ConeGeometry(0.04, 0.12, 6), 0xb3262e, 0, 1.1);
    pos(borla, 0, -0.06, 0.98, Math.PI, 0, 0);
  } else if (a.arma === 'agulhas') {
    for (let i = 0; i < 3; i++) {
      const ag = peca(bD.mao, new THREE.CylinderGeometry(0.006, 0.006, 0.22, 3), 0xc77dff, 0, 1.3);
      pos(ag, -0.03 + i * 0.03, 0, 0.09, Math.PI / 2, 0, 0);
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
  if (a.modelo && !VISUAL_PROC && a.estilo !== 'manhwa') return criarPersonagemGlb(a.modelo, a);
  return criarPersonagemProcedural(a);
}

function criarPersonagemProcedural(a: Aparencia): Personagem {
  const grupo = new THREE.Group();
  const peito = new THREE.Object3D();
  let acao: Acao = 'parado';
  let t = 0;
  let dur = 0;
  let relogio = 0;
  const h = a.besta ? null : a.estilo === 'manhwa' ? humanoManhwa(a) : humano(a);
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

