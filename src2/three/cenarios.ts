import * as THREE from 'three';
import type { RegiaoId } from '../data/regioes';
import { comTinta, relogio, toon, toonBalanca } from './materiais';

type Altura = (x: number, z: number) => number;

/** Gerador pseudoaleatório fixo para o cenário não mudar a cada visita. */
function sorte(semente: number) {
  let s = semente;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Sorteia pontos fora do caminho da câmera, longe da Fenda e do personagem. */
function lugares(n: number, semente: number, altura: Altura): THREE.Vector3[] {
  const r = sorte(semente);
  const out: THREE.Vector3[] = [];
  let tent = 0;
  while (out.length < n && tent++ < n * 20) {
    const x = (r() - 0.5) * 60;
    const z = -28 + r() * 40;
    if (Math.abs(x) < 5) continue; // Fenda
    if (x > 2 && x < 14 && z > -2 && z < 12) continue; // área do personagem e da arena
    out.push(new THREE.Vector3(x, altura(x, z), z));
  }
  return out;
}

function instanciar(geo: THREE.BufferGeometry, cor: number, pts: THREE.Vector3[], escala: (i: number) => THREE.Vector3, balanco = 0): THREE.InstancedMesh {
  const m = new THREE.InstancedMesh(geo, balanco ? toonBalanca(cor, balanco) : toon(cor), pts.length);
  const mat = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  pts.forEach((p, i) => {
    const s = escala(i);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * 1.7);
    mat.compose(new THREE.Vector3(p.x, p.y + s.y / 2, p.z), q, s);
    m.setMatrixAt(i, mat);
  });
  return m;
}

function casa(cor: number, telhado: number, palafita = false): THREE.Group {
  const g = new THREE.Group();
  const base = comTinta(new THREE.BoxGeometry(2.2, 1.4, 1.8), toon(cor), 1.04);
  base.position.y = palafita ? 1.9 : 0.7;
  const teto = comTinta(new THREE.ConeGeometry(1.9, 1, 4), toon(telhado), 1.05);
  teto.position.y = (palafita ? 1.9 : 0.7) + 1.15;
  teto.rotation.y = Math.PI / 4;
  g.add(base, teto);
  if (palafita) {
    for (const [x, z] of [[-0.9, -0.7], [0.9, -0.7], [-0.9, 0.7], [0.9, 0.7]]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4, 5), toon(0x5a4630));
      p.position.set(x, 0.6, z);
      g.add(p);
    }
  }
  return g;
}

/** Relógio da água (o mesmo das plantas); o palco avança a cada quadro. */
export const tempoAgua = relogio;

/**
 * Água com faixas de luz que andam devagar (estilo toon) e pontos de brilho que piscam.
 * Um plano só, sem textura: o desenho vem todo do shader.
 */
function agua(cor: number): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { cor: { value: new THREE.Color(cor) } }]),
    vertexShader: `
      varying vec2 vW;
      #include <fog_pars_vertex>
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vW = (modelMatrix * vec4(position, 1.0)).xz;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform vec3 cor;
      uniform float tempo;
      varying vec2 vW;
      #include <fog_pars_fragment>
      void main() {
        float onda = sin(vW.x * 0.9 + tempo * 0.8 + sin(vW.y * 0.6 + tempo * 0.5) * 1.5) * sin(vW.y * 1.3 - tempo * 0.6 + sin(vW.x * 0.4) * 1.2);
        float faixa = smoothstep(0.5, 0.58, onda);
        vec3 c = mix(cor, cor * 1.3 + 0.07, faixa);
        float brilho = step(0.94, sin(vW.x * 3.1 + tempo * 1.7) * sin(vW.y * 2.7 - tempo * 1.3));
        c += brilho * 0.3;
        gl_FragColor = vec4(c, 0.62);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    transparent: true,
    fog: true,
  });
  mat.uniforms.tempo = tempoAgua;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, -0.35, -10);
  return m;
}

export function criarCenario(regiao: RegiaoId, altura: Altura): THREE.Group {
  const g = new THREE.Group();
  const pts = (n: number, s: number) => lugares(n, s, altura);
  switch (regiao) {
    case 'baixio': {
      g.add(agua(0x7fa8a8));
      for (const p of pts(7, 11)) {
        const c = casa(0x8a6a48, 0x4a3a2a, true);
        c.position.copy(p);
        c.rotation.y = p.x;
        g.add(c);
      }
      g.add(instanciar(new THREE.ConeGeometry(0.08, 1, 3), 0x7a8f4a, pts(120, 12), () => new THREE.Vector3(1, 0.8 + Math.random() * 0.6, 1), 0.12));
      break;
    }
    case 'yeonseong': {
      for (const lado of [-1, 1]) {
        const muro = comTinta(new THREE.BoxGeometry(40, 3, 1.2), toon(0x8a7a66), 1.02);
        muro.position.set(lado * 22, altura(lado * 22, -18) + 1.5, -18);
        g.add(muro);
        for (let i = 0; i < 8; i++) {
          const ameia = new THREE.Mesh(new THREE.BoxGeometry(1, 0.8, 1.3), toon(0x8a7a66));
          ameia.position.set(lado * 22 - 18 + i * 5, muro.position.y + 1.9, -18);
          g.add(ameia);
        }
      }
      for (const p of pts(9, 21)) {
        const c = casa(0xd8c8a8, 0xa83a2a);
        c.position.copy(p);
        c.rotation.y = p.z;
        g.add(c);
      }
      break;
    }
    case 'ohak':
    case 'lamparina': {
      const neve = regiao === 'lamparina';
      const cone = new THREE.ConeGeometry(1, 1, 6);
      const pinheiros = pts(neve ? 30 : 60, neve ? 31 : 32);
      g.add(instanciar(cone, neve ? 0x3f5a4a : 0x2f4a36, pinheiros, (i) => new THREE.Vector3(1.2 + (i % 3) * 0.3, 3 + (i % 4), 1.2 + (i % 3) * 0.3), 0.03));
      if (neve) {
        const templo = casa(0xb84a3a, 0x2a2430);
        templo.scale.setScalar(2.2);
        templo.position.set(-14, altura(-14, -14), -14);
        g.add(templo);
        for (let i = 0; i < 6; i++) {
          const lanterna = new THREE.Mesh(new THREE.SphereGeometry(0.25, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
          lanterna.position.set(-18 + i * 1.6, altura(-18 + i * 1.6, -9) + 1.4, -9);
          g.add(lanterna);
        }
      } else {
        for (let i = 0; i < 14; i++) {
          const degrau = new THREE.Mesh(new THREE.BoxGeometry(3, 0.4, 1), toon(0x9a9a9a));
          degrau.position.set(-16, altura(-16, -6 - i) + i * 0.45, -6 - i);
          g.add(degrau);
        }
      }
      break;
    }
    case 'bambuzal': {
      const haste = new THREE.CylinderGeometry(0.09, 0.11, 1, 5);
      g.add(instanciar(haste, 0x1f3a24, pts(180, 41), (i) => new THREE.Vector3(1, 5 + (i % 5), 1), 0.25));
      break;
    }
    case 'estepe': {
      for (const p of pts(8, 51)) {
        const tenda = comTinta(new THREE.ConeGeometry(1.4, 2.2, 7), toon(0xd8c8a0), 1.04);
        tenda.position.set(p.x, p.y + 1.1, p.z);
        g.add(tenda);
      }
      g.add(instanciar(new THREE.BoxGeometry(1, 1, 1), 0x5a5550, pts(14, 52), (i) => new THREE.Vector3(0.6, 1.5 + (i % 3), 0.4)));
      break;
    }
    case 'margens': {
      for (let i = 0; i < 16; i++) {
        const tabua = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 1.6), toon(0x6b5236));
        tabua.position.set(-4 + i * 0.55, -0.6 - Math.sin((i / 15) * Math.PI) * 0.8, -6);
        g.add(tabua);
      }
      g.add(instanciar(new THREE.CylinderGeometry(0.1, 0.18, 1, 4), 0x3a3030, pts(25, 61), (i) => new THREE.Vector3(1, 2 + (i % 3), 1)));
      break;
    }
    case 'cais': {
      g.add(agua(0x5f7f8f));
      for (const p of pts(5, 71)) {
        const barco = comTinta(new THREE.BoxGeometry(3, 0.5, 1), toon(0x6b4a2a), 1.05);
        barco.position.set(p.x, -0.2, p.z);
        g.add(barco);
      }
      g.add(instanciar(new THREE.BoxGeometry(1, 1, 1), 0x8a6a40, pts(20, 72), () => new THREE.Vector3(0.8, 0.8, 0.8)));
      break;
    }
    case 'seoha': {
      // Cidade abandonada: casas sem telhado, muros caídos, poeira.
      for (const p of pts(10, 81)) {
        const base = comTinta(new THREE.BoxGeometry(2.4, 1.6, 2), toon(0x8a8274), 1.04);
        base.position.set(p.x, p.y + 0.8, p.z);
        base.rotation.set(0, p.x, (p.z % 2) * 0.06);
        g.add(base);
      }
      for (let i = 0; i < 3; i++) {
        const c = casa(0x7a7264, 0x4a4038);
        c.position.set(-14 + i * 9, altura(-14 + i * 9, -20), -20);
        c.rotation.z = 0.08 * (i - 1);
        g.add(c);
      }
      g.add(instanciar(new THREE.BoxGeometry(1, 1, 1), 0x6a6458, pts(24, 82), (i) => new THREE.Vector3(1.2, 0.3 + (i % 3) * 0.3, 0.6)));
      break;
    }
    case 'cheolsan': {
      // Minas: rochas escuras, chaminés de forja acesas, vagonetes.
      g.add(instanciar(new THREE.DodecahedronGeometry(1, 0), 0x2e2826, pts(30, 91), (i) => new THREE.Vector3(1.5 + (i % 3), 1 + (i % 4) * 0.6, 1.5 + (i % 2))));
      for (const x of [-22, -16, -10, 12]) {
        const chamine = comTinta(new THREE.CylinderGeometry(0.5, 0.7, 4, 6), toon(0x4a3a32), 1.05);
        chamine.position.set(x, altura(x, -16) + 2, -16);
        g.add(chamine);
        const brasa = new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff7a2a }));
        brasa.position.set(x, altura(x, -16) + 4.2, -16);
        g.add(brasa);
      }
      for (const p of pts(4, 92)) {
        const vagao = comTinta(new THREE.BoxGeometry(1.4, 0.8, 1), toon(0x5a4a3a), 1.05);
        vagao.position.set(p.x, p.y + 0.4, p.z);
        g.add(vagao);
      }
      break;
    }
    case 'agulhas': {
      // Lago parado, pavilhão em palafitas e sete agulhas de pedra saindo da água.
      g.add(agua(0x9cc4cc));
      const pavilhao = casa(0xb8c4c0, 0x3a5a6a, true);
      pavilhao.scale.setScalar(1.8);
      pavilhao.position.set(-12, -0.3, -16);
      g.add(pavilhao);
      [-24, -18, -12, -7, 9, 15, 21].forEach((x, i) => {
        const agulha = comTinta(new THREE.CylinderGeometry(0.06, 0.22, 5 + (i % 3), 5), toon(0xd8dcd8), 1.08);
        agulha.position.set(x, 2.2, -24 + (i % 2) * 3);
        g.add(agulha);
      });
      g.add(instanciar(new THREE.ConeGeometry(0.08, 1, 3), 0x5a8a6a, pts(70, 93), () => new THREE.Vector3(1, 0.7 + Math.random() * 0.5, 1), 0.12));
      break;
    }
  }
  return g;
}
