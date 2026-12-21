import * as THREE from 'three';
import { toon } from './materiais';

/**
 * Céu em degradê (topo mais fundo, horizonte da cor da névoa) com o brilho do sol,
 * mais nuvens baixas que andam devagar. As cores seguem a região, como a névoa.
 */
export interface Ceu {
  grupo: THREE.Group;
  atualizar(dt: number, camera: THREE.Camera, horizonte: THREE.Color): void;
}

const VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG = /* glsl */ `
uniform vec3 topo;
uniform vec3 horizonte;
uniform vec3 sol;
uniform vec3 corSol;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y, -0.2, 1.0);
  vec3 cor = mix(horizonte, topo, smoothstep(0.02, 0.32, h));
  cor = mix(cor, horizonte * 0.92, smoothstep(0.0, -0.2, h));
  float s = max(dot(d, normalize(sol)), 0.0);
  cor += corSol * (pow(s, 380.0) * 1.4 + pow(s, 24.0) * 0.28 + pow(s, 4.0) * 0.06);
  gl_FragColor = vec4(cor, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function criarCeu(direcaoSol: THREE.Vector3): Ceu {
  const grupo = new THREE.Group();
  const topo = new THREE.Color();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      topo: { value: topo },
      horizonte: { value: new THREE.Color() },
      sol: { value: direcaoSol.clone().normalize() },
      corSol: { value: new THREE.Color(0xfff0c8) },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), mat);
  cupula.renderOrder = -1;
  cupula.frustumCulled = false;
  grupo.add(cupula);

  // Nuvens: bolas achatadas de tinta clara, em camadas, longe do platô.
  const matNuvem = toon(0xf7f4ee);
  const nuvens: THREE.Group[] = [];
  const bola = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 7; i++) {
    const n = new THREE.Group();
    const partes = 3 + (i % 3);
    for (let k = 0; k < partes; k++) {
      const m = new THREE.Mesh(bola, matNuvem);
      const r = 1.6 + ((i * 7 + k * 3) % 5) * 0.45;
      m.scale.set(r * 1.5, r * 0.62, r);
      m.position.set((k - partes / 2) * 2.1, ((k * 5) % 3) * 0.35, ((k * 3) % 2) * 0.8);
      n.add(m);
    }
    n.position.set(-60 + i * 19, 4.5 + (i % 3) * 1.6, -32 - (i % 4) * 5);
    n.userData.vel = 0.45 + (i % 3) * 0.2;
    grupo.add(n);
    nuvens.push(n);
  }

  const hsl = { h: 0, s: 0, l: 0 };
  return {
    grupo,
    atualizar(dt, camera, horizonte) {
      cupula.position.copy(camera.position);
      (mat.uniforms.horizonte.value as THREE.Color).copy(horizonte);
      horizonte.getHSL(hsl);
      topo.setHSL(hsl.h + 0.02, Math.min(1, hsl.s * 1.25 + 0.08), Math.max(0.12, hsl.l * 0.72));
      for (const n of nuvens) {
        n.position.x += (n.userData.vel as number) * dt;
        if (n.position.x > 75) n.position.x = -75;
      }
    },
  };
}

/** Sombra redonda no chão, embaixo de um personagem: prende o boneco ao terreno. */
let texSombra: THREE.CanvasTexture | null = null;
export function criarSombra(): THREE.Mesh {
  if (!texSombra) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const r = g.createRadialGradient(32, 32, 4, 32, 32, 31);
    r.addColorStop(0, 'rgba(21,18,26,0.62)');
    r.addColorStop(0.6, 'rgba(21,18,26,0.32)');
    r.addColorStop(1, 'rgba(21,18,26,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    texSombra = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 1;
  return m;
}
