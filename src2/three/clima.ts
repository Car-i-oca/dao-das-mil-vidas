import * as THREE from 'three';
import type { RegiaoId } from '../data/regioes';

/**
 * O ar de cada região: neve no mosteiro, folhas no bambuzal, brasas nas minas,
 * vaga-lumes no baixio. Poucos pontos (barato no celular), em volta do platô.
 */
type Tipo = 'neve' | 'folhas' | 'outono' | 'poeira' | 'brasas' | 'vagalumes' | 'petalas' | 'fenda' | 'nenhum';

const DA_REGIAO: Record<RegiaoId, Tipo> = {
  baixio: 'vagalumes',
  yeonseong: 'petalas',
  ohak: 'petalas',
  lamparina: 'neve',
  bambuzal: 'folhas',
  estepe: 'poeira',
  margens: 'fenda',
  cais: 'nenhum',
  seoha: 'poeira',
  cheolsan: 'brasas',
  agulhas: 'vagalumes',
};

interface Jeito {
  cor: number;
  tamanho: number;
  brilha: boolean;
  /** velocidade base (x, y, z) e quanto balança */
  vx: number;
  vy: number;
  balanco: number;
  opacidade: number;
}

const JEITO: Record<Exclude<Tipo, 'nenhum'>, Jeito> = {
  neve: { cor: 0xffffff, tamanho: 0.16, brilha: false, vx: 0.15, vy: -0.7, balanco: 0.5, opacidade: 0.9 },
  outono: { cor: 0xd2803a, tamanho: 0.2, brilha: false, vx: 0.7, vy: -0.6, balanco: 1.1, opacidade: 0.9 },
  folhas: { cor: 0x7da653, tamanho: 0.2, brilha: false, vx: 0.6, vy: -0.55, balanco: 1.1, opacidade: 0.9 },
  poeira: { cor: 0xc9ad7a, tamanho: 0.12, brilha: false, vx: 1.6, vy: 0.05, balanco: 0.3, opacidade: 0.55 },
  brasas: { cor: 0xff8a3a, tamanho: 0.14, brilha: true, vx: 0.2, vy: 0.9, balanco: 0.6, opacidade: 0.95 },
  vagalumes: { cor: 0xffe27a, tamanho: 0.16, brilha: true, vx: 0, vy: 0.05, balanco: 0.9, opacidade: 0.9 },
  petalas: { cor: 0xf2a7bb, tamanho: 0.18, brilha: false, vx: 0.5, vy: -0.45, balanco: 1, opacidade: 0.9 },
  fenda: { cor: 0xb38ad9, tamanho: 0.15, brilha: true, vx: 0.1, vy: 0.45, balanco: 0.5, opacidade: 0.85 },
};

let disco: THREE.CanvasTexture | null = null;
function textura(): THREE.CanvasTexture {
  if (disco) return disco;
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(16, 16, 0, 16, 16, 15);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.55, 'rgba(255,255,255,.85)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 32, 32);
  disco = new THREE.CanvasTexture(c);
  return disco;
}

const CX = 6;
const CZ = 6;
const LX = 20;
const LZ = 16;
const ALTO = 9;

export class Clima {
  readonly pontos: THREE.Points;
  private readonly pos: Float32Array;
  private readonly fase: Float32Array;
  private readonly mat: THREE.PointsMaterial;
  private jeito: Jeito | null = null;
  private t = 0;

  constructor(private readonly n = 140) {
    this.pos = new Float32Array(n * 3);
    this.fase = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      this.pos[i * 3] = CX + (Math.random() - 0.5) * LX * 2;
      this.pos[i * 3 + 1] = Math.random() * ALTO;
      this.pos[i * 3 + 2] = CZ + (Math.random() - 0.5) * LZ * 2;
      this.fase[i] = Math.random() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.mat = new THREE.PointsMaterial({ map: textura(), size: 0.16, transparent: true, depthWrite: false, opacity: 0 });
    this.pontos = new THREE.Points(geo, this.mat);
    this.pontos.frustumCulled = false;
    this.pontos.visible = false;
  }

  definir(regiao: RegiaoId, estacao?: string): void {
    let tipo = DA_REGIAO[regiao] ?? 'nenhum';
    // O inverno cobre tudo de neve, menos as brasas das minas e as fagulhas da Fenda; no outono as folhas caem.
    if (estacao === 'Inverno' && tipo !== 'brasas' && tipo !== 'fenda') tipo = 'neve';
    else if (estacao === 'Outono' && (tipo === 'petalas' || tipo === 'folhas' || tipo === 'nenhum')) tipo = 'outono';
    if (tipo === 'nenhum') {
      this.jeito = null;
      this.pontos.visible = false;
      return;
    }
    const j = JEITO[tipo];
    this.jeito = j;
    this.mat.color.setHex(j.cor);
    this.mat.size = j.tamanho;
    this.mat.blending = j.brilha ? THREE.AdditiveBlending : THREE.NormalBlending;
    this.mat.opacity = j.opacidade;
    this.mat.needsUpdate = true;
    this.pontos.visible = true;
  }

  /** Corta pela metade quando o celular está lento. */
  economizar(): void {
    (this.pontos.geometry as THREE.BufferGeometry).setDrawRange(0, Math.floor(this.n / 2));
  }

  atualizar(dt: number): void {
    const j = this.jeito;
    if (!j) return;
    this.t += dt;
    const p = this.pos;
    for (let i = 0; i < this.n; i++) {
      const f = this.fase[i];
      const k = i * 3;
      p[k] += (j.vx + Math.sin(this.t * 0.9 + f) * j.balanco) * dt;
      p[k + 1] += (j.vy + Math.cos(this.t * 1.3 + f * 2) * j.balanco * 0.3) * dt;
      p[k + 2] += Math.cos(this.t * 0.7 + f) * j.balanco * 0.4 * dt;
      if (p[k] > CX + LX) p[k] -= LX * 2;
      if (p[k] < CX - LX) p[k] += LX * 2;
      if (p[k + 1] < 0) p[k + 1] += ALTO;
      if (p[k + 1] > ALTO) p[k + 1] -= ALTO;
    }
    if (j === JEITO.vagalumes) this.mat.opacity = j.opacidade * (0.6 + Math.sin(this.t * 2.1) * 0.4);
    (this.pontos.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }
}
