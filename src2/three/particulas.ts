import * as THREE from 'three';

/**
 * Um único sistema de partículas para tudo (golpes, aura, rompimento):
 * um Points com cor por vértice, mistura aditiva e capacidade fixa (barato no celular).
 */
let texBrilho: THREE.CanvasTexture | null = null;
function brilho(): THREE.CanvasTexture {
  if (texBrilho) return texBrilho;
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.2, 'rgba(255,255,255,.9)');
  r.addColorStop(0.45, 'rgba(255,255,255,.35)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 32, 32);
  texBrilho = new THREE.CanvasTexture(c);
  return texBrilho;
}

export class Particulas {
  readonly pontos: THREE.Points;
  private pos: Float32Array;
  private cor: Float32Array;
  private vel: Float32Array;
  private vida: Float32Array;
  private espiral: Float32Array; // >0: partícula gira em torno de um eixo
  private centro: Float32Array;
  private livre = 0;
  private readonly n: number;

  constructor(capacidade: number) {
    this.n = capacidade;
    this.pos = new Float32Array(capacidade * 3).fill(9999);
    this.cor = new Float32Array(capacidade * 3);
    this.vel = new Float32Array(capacidade * 3);
    this.vida = new Float32Array(capacidade);
    this.espiral = new Float32Array(capacidade);
    this.centro = new Float32Array(capacidade * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.cor, 3));
    // Brilho redondo (miolo quente e halo suave) no lugar do ponto quadrado padrão.
    const mat = new THREE.PointsMaterial({ size: 0.24, map: brilho(), vertexColors: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    this.pontos = new THREE.Points(geo, mat);
    this.pontos.frustumCulled = false;
  }

  private emitir(x: number, y: number, z: number, vx: number, vy: number, vz: number, c: THREE.Color, vida: number, espiral = 0): void {
    const i = this.livre;
    this.livre = (this.livre + 1) % this.n;
    this.pos.set([x, y, z], i * 3);
    this.vel.set([vx, vy, vz], i * 3);
    this.cor.set([c.r, c.g, c.b], i * 3);
    this.vida[i] = vida;
    this.espiral[i] = espiral;
    this.centro.set([x, y, z], i * 3);
  }

  /** Estouro de golpe: faíscas em todas as direções. */
  estouro(p: THREE.Vector3, cor: number, qtd = 40, forca = 4): void {
    const c = new THREE.Color(cor);
    for (let k = 0; k < qtd; k++) {
      const a = Math.random() * Math.PI * 2;
      const b = Math.random() * Math.PI - Math.PI / 2;
      const v = forca * (0.4 + Math.random());
      this.emitir(p.x, p.y, p.z, Math.cos(a) * Math.cos(b) * v, Math.sin(b) * v + 1, Math.sin(a) * Math.cos(b) * v, c, 0.4 + Math.random() * 0.4);
    }
  }

  /** Aura subindo em volta de um ponto (foco, técnica forte, reino alto). */
  aura(p: THREE.Vector3, cor: number, qtd = 6, raio = 0.6): void {
    const c = new THREE.Color(cor);
    for (let k = 0; k < qtd; k++) {
      const a = Math.random() * Math.PI * 2;
      this.emitir(p.x + Math.cos(a) * raio, p.y - 0.8 + Math.random() * 0.4, p.z + Math.sin(a) * raio, 0, 1.2 + Math.random(), 0, c, 0.8 + Math.random() * 0.5);
    }
  }

  /** Espiral de rompimento: partículas giram e sobem em volta de um eixo. */
  espiralar(p: THREE.Vector3, cor: number, qtd = 30): void {
    const c = new THREE.Color(cor);
    for (let k = 0; k < qtd; k++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.6 + Math.random() * 1.6;
      const i = this.livre;
      this.emitir(p.x, p.y + Math.random() * 0.5, p.z, a, 1.5 + Math.random() * 2.5, r, c, 1.6 + Math.random(), 1);
      this.centro.set([p.x, p.y, p.z], i * 3);
    }
  }

  atualizar(dt: number): void {
    for (let i = 0; i < this.n; i++) {
      if (this.vida[i] <= 0) continue;
      this.vida[i] -= dt;
      const j = i * 3;
      if (this.vida[i] <= 0) {
        this.pos[j + 1] = 9999;
        continue;
      }
      if (this.espiral[i] > 0) {
        // vel = (ângulo, subida, raio)
        this.vel[j] += dt * 4;
        this.pos[j] = this.centro[j] + Math.cos(this.vel[j]) * this.vel[j + 2];
        this.pos[j + 2] = this.centro[j + 2] + Math.sin(this.vel[j]) * this.vel[j + 2];
        this.pos[j + 1] += this.vel[j + 1] * dt;
        this.vel[j + 2] *= 1 - dt * 0.6;
      } else {
        this.pos[j] += this.vel[j] * dt;
        this.pos[j + 1] += this.vel[j + 1] * dt;
        this.pos[j + 2] += this.vel[j + 2] * dt;
        this.vel[j + 1] -= dt * 3;
        this.vel[j] *= 1 - dt * 2;
        this.vel[j + 2] *= 1 - dt * 2;
      }
    }
    this.pontos.geometry.attributes.position.needsUpdate = true;
    this.pontos.geometry.attributes.color.needsUpdate = true;
  }
}
