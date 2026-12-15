import * as THREE from 'three';

let rampa: THREE.DataTexture | null = null;

/** Rampa de 3 tons: sombra dura de mangá. */
export function rampaToon(): THREE.DataTexture {
  if (rampa) return rampa;
  const dados = new Uint8Array([85, 85, 85, 255, 170, 170, 170, 255, 255, 255, 255, 255]);
  rampa = new THREE.DataTexture(dados, 3, 1, THREE.RGBAFormat);
  rampa.minFilter = THREE.NearestFilter;
  rampa.magFilter = THREE.NearestFilter;
  rampa.needsUpdate = true;
  return rampa;
}

const cache = new Map<number, THREE.MeshToonMaterial>();
export function toon(cor: number): THREE.MeshToonMaterial {
  let m = cache.get(cor);
  if (!m) {
    m = new THREE.MeshToonMaterial({ color: cor, gradientMap: rampaToon() });
    cache.set(cor, m);
  }
  return m;
}

/** Relógio da cena (segundos), compartilhado pelos shaders que se mexem: água e plantas. O palco avança a cada quadro. */
export const relogio = { value: 0 };

const cacheBalanca = new Map<string, THREE.MeshToonMaterial>();
/**
 * Toon que balança com o vento: o topo da planta oscila e a base fica presa.
 * Só para malhas instanciadas (a fase vem da posição de cada cópia, então nenhuma balança igual à vizinha).
 */
export function toonBalanca(cor: number, amplitude: number): THREE.MeshToonMaterial {
  const chave = `${cor}:${amplitude}`;
  let m = cacheBalanca.get(chave);
  if (m) return m;
  m = new THREE.MeshToonMaterial({ color: cor, gradientMap: rampaToon() });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTempo = relogio;
    shader.uniforms.uBal = { value: amplitude };
    shader.vertexShader = `uniform float uTempo;\nuniform float uBal;\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float hBal = clamp(position.y + 0.5, 0.0, 1.0);
        vec2 ipBal = instanceMatrix[3].xz;
        float vento = sin(uTempo * 1.4 + ipBal.x * 0.7 + ipBal.y * 0.5) + 0.4 * sin(uTempo * 2.3 + ipBal.y * 1.1);
        transformed.x += vento * uBal * hBal * hBal;
        transformed.z += cos(uTempo * 1.1 + ipBal.x * 0.4) * uBal * 0.5 * hBal * hBal;
      #endif`,
    );
  };
  cacheBalanca.set(chave, m);
  return m;
}

export const TINTA = new THREE.MeshBasicMaterial({ color: 0x15121a, side: THREE.BackSide });

/** Malha com contorno de tinta (casca invertida um pouco maior). */
export function comTinta(geo: THREE.BufferGeometry, mat: THREE.Material, espessura = 1.06): THREE.Group {
  const g = new THREE.Group();
  const borda = new THREE.Mesh(geo, TINTA);
  borda.scale.setScalar(espessura);
  g.add(borda, new THREE.Mesh(geo, mat));
  return g;
}
