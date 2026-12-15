import * as THREE from 'three';

/**
 * Ondas de choque e coluna de luz: anéis que crescem e somem (golpe pesado, rompimento).
 * Poucas malhas reaproveitadas, mistura aditiva, nada criado durante a luta.
 */
interface Onda {
  malha: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  vida: number;
  total: number;
  de: number;
  ate: number;
  encarar: boolean;
}

export class Ondas {
  readonly grupo = new THREE.Group();
  private ondas: Onda[] = [];
  private proxima = 0;
  private coluna: THREE.Mesh;
  private matColuna: THREE.MeshBasicMaterial;
  private colunaVida = 0;

  constructor(qtd = 6) {
    const geo = new THREE.RingGeometry(0.82, 1, 48);
    for (let i = 0; i < qtd; i++) {
      const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      const malha = new THREE.Mesh(geo, mat);
      malha.visible = false;
      this.grupo.add(malha);
      this.ondas.push({ malha, mat, vida: 0, total: 1, de: 0.2, ate: 2, encarar: true });
    }
    // Coluna de luz do rompimento: cilindro aberto, mais forte embaixo (cor por vértice).
    const cil = new THREE.CylinderGeometry(0.55, 0.9, 14, 24, 6, true);
    const cores: number[] = [];
    const pos = cil.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const k = 1 - (pos.getY(i) + 7) / 14;
      cores.push(k, k, k);
    }
    cil.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
    cil.translate(0, 7, 0);
    this.matColuna = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.coluna = new THREE.Mesh(cil, this.matColuna);
    this.coluna.visible = false;
    this.grupo.add(this.coluna);
  }

  /** Anel que cresce: de frente para a câmera (impacto) ou deitado no chão (rompimento). */
  disparar(p: THREE.Vector3, cor: number, ate = 2, duracao = 0.45, noChao = false): void {
    const o = this.ondas[this.proxima];
    this.proxima = (this.proxima + 1) % this.ondas.length;
    o.malha.position.copy(p);
    o.mat.color.setHex(cor);
    o.vida = o.total = duracao;
    o.de = 0.15;
    o.ate = ate;
    o.encarar = !noChao;
    o.malha.rotation.set(noChao ? -Math.PI / 2 : 0, 0, 0);
    o.malha.visible = true;
  }

  /** Coluna de luz que sobe do ponto e se apaga devagar. */
  pilar(p: THREE.Vector3, cor: number, duracao = 1.6): void {
    this.coluna.position.copy(p);
    this.matColuna.color.setHex(cor);
    this.colunaVida = duracao;
    this.coluna.userData.total = duracao;
    this.coluna.visible = true;
  }

  atualizar(dt: number, camera: THREE.Camera): void {
    for (const o of this.ondas) {
      if (o.vida <= 0) continue;
      o.vida -= dt;
      if (o.vida <= 0) {
        o.malha.visible = false;
        continue;
      }
      const k = 1 - o.vida / o.total; // 0 → 1
      const e = 1 - (1 - k) * (1 - k) * (1 - k); // sai rápido e freia
      o.malha.scale.setScalar(o.de + (o.ate - o.de) * e);
      o.mat.opacity = (1 - k) * 0.9;
      if (o.encarar) o.malha.quaternion.copy(camera.quaternion);
    }
    if (this.colunaVida > 0) {
      this.colunaVida -= dt;
      const total = this.coluna.userData.total as number;
      const k = 1 - Math.max(0, this.colunaVida) / total;
      // acende rápido, segura e apaga; a coluna afina enquanto some
      this.matColuna.opacity = (k < 0.12 ? k / 0.12 : 1 - (k - 0.12) / 0.88) * 0.75;
      const larg = 1 - k * 0.6;
      this.coluna.scale.set(larg, 0.6 + Math.min(1, k * 4) * 0.4, larg);
      this.coluna.rotation.y += dt * 1.5;
      if (this.colunaVida <= 0) this.coluna.visible = false;
    }
  }
}
