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

export const TINTA = new THREE.MeshBasicMaterial({ color: 0x15121a, side: THREE.BackSide });

/** Malha com contorno de tinta (casca invertida um pouco maior). */
export function comTinta(geo: THREE.BufferGeometry, mat: THREE.Material, espessura = 1.06): THREE.Group {
  const g = new THREE.Group();
  const borda = new THREE.Mesh(geo, TINTA);
  borda.scale.setScalar(espessura);
  g.add(borda, new THREE.Mesh(geo, mat));
  return g;
}
