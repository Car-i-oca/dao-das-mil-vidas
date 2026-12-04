import * as THREE from 'three';
import type { Regiao } from '../data/regioes';

/**
 * Palco 3D de fundo: terreno low-poly cortado pela Fenda, montanhas, um cultivador
 * meditando na borda e o Qi selvagem subindo em partículas. Estilo toon com contorno de tinta.
 */
export interface Palco {
  definirRegiao(r: Regiao): void;
  definirFoco(foco: 'titulo' | 'jogo'): void;
  destruir(): void;
}

function rampaToon(): THREE.DataTexture {
  const dados = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(dados, 3, 1, THREE.RGBAFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
}

const TINTA = new THREE.MeshBasicMaterial({ color: 0x15121a, side: THREE.BackSide });

function comContorno(malha: THREE.Mesh, espessura = 1.05): THREE.Group {
  const g = new THREE.Group();
  const borda = new THREE.Mesh(malha.geometry, TINTA);
  borda.scale.setScalar(espessura);
  borda.position.copy(malha.position);
  borda.rotation.copy(malha.rotation);
  g.add(borda, malha);
  return g;
}

/** Ruído de valor barato e determinístico para o relevo. */
function ruido(x: number, z: number): number {
  const s = Math.sin(x * 0.35) * Math.cos(z * 0.27) + Math.sin(x * 0.11 + z * 0.19) * 1.6;
  return s + Math.sin(x * 1.3 + z * 0.7) * 0.25;
}

function alturaTerreno(x: number, z: number): number {
  const dist = Math.abs(x + Math.sin(z * 0.3) * 1.5);
  let y = ruido(x, z) * 0.8 + Math.max(0, dist - 12) * 0.35;
  if (dist < 3) y = -8; // o abismo
  else if (dist < 4.5) y -= 1.5;
  return y;
}

export function criarPalco(alvo: HTMLElement): Palco {
  const renderer = new THREE.WebGLRenderer({ antialias: window.devicePixelRatio < 2, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  alvo.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const ceu = new THREE.Color(0xbcd3d6);
  cena.background = ceu;
  cena.fog = new THREE.Fog(0xa9c4c4, 18, 70);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  const rampa = rampaToon();

  cena.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.4));
  const sol = new THREE.DirectionalLight(0xfff1dd, 2.2);
  sol.position.set(-12, 20, 8);
  cena.add(sol);

  // Terreno: duas metades separadas pela Fenda (eixo z).
  const matTerra = new THREE.MeshToonMaterial({ color: 0x5d7a4a, gradientMap: rampa });
  const geo = new THREE.PlaneGeometry(90, 90, 60, 60);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, alturaTerreno(x, z));
  }
  const geoPlano = geo.toNonIndexed(); // faces chapadas: visual low-poly
  geoPlano.computeVertexNormals();
  cena.add(new THREE.Mesh(geoPlano, matTerra));

  // Brilho da Fenda: faixa emissiva no fundo do abismo.
  const matFenda = new THREE.MeshBasicMaterial({ color: 0x7fe0ff, transparent: true, opacity: 0.9 });
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 90, 1, 40), matFenda);
  faixa.rotation.x = -Math.PI / 2;
  faixa.position.y = -6;
  const fp = faixa.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fp.count; i++) fp.setX(i, fp.getX(i) - Math.sin(-fp.getY(i) * 0.3) * 1.5);
  cena.add(faixa);

  // Montanhas ao fundo.
  const matPedra = new THREE.MeshToonMaterial({ color: 0x6b6f78, gradientMap: rampa });
  const picos: [number, number, number, number][] = [
    [-22, -34, 7, 16], [-12, -40, 9, 22], [4, -44, 8, 18], [18, -36, 10, 24], [30, -30, 6, 13], [-32, -26, 6, 12],
  ];
  for (const [x, z, r, h] of picos) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6, 1), matPedra);
    m.position.set(x, h / 2 - 1, z);
    m.rotation.y = x;
    cena.add(comContorno(m, 1.03));
  }

  // O cultivador: figura low-poly sentada na borda, de frente para a Fenda.
  const figura = new THREE.Group();
  const matRoupa = new THREE.MeshToonMaterial({ color: 0x1f2a44, gradientMap: rampa });
  const matPele = new THREE.MeshToonMaterial({ color: 0xf1c9a5, gradientMap: rampa });
  const matCabelo = new THREE.MeshToonMaterial({ color: 0x141018, gradientMap: rampa });
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, 1.1, 7), matRoupa);
  tronco.position.y = 0.75;
  const pernas = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.3, 8), matRoupa);
  pernas.position.y = 0.15;
  const cabeca = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), matPele);
  cabeca.position.y = 1.55;
  const coque = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), matCabelo);
  coque.position.set(0, 1.85, 0.08);
  const cabelo = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6, 0, Math.PI * 2, 0, Math.PI / 1.8), matCabelo);
  cabelo.position.y = 1.6;
  for (const p of [pernas, tronco, cabeca, coque, cabelo]) figura.add(comContorno(p, 1.08));
  const chao = alturaTerreno(5.6, 6) + 0.1;
  figura.position.set(5.6, chao, 6);
  figura.rotation.y = -Math.PI / 2;
  cena.add(figura);

  // Qi selvagem: partículas subindo da Fenda.
  const N = window.innerWidth < 500 ? 320 : 600;
  const pts = new Float32Array(N * 3);
  const vel = new Float32Array(N);
  const reiniciar = (i: number, y?: number) => {
    const z = (Math.random() - 0.5) * 70;
    pts[i * 3] = -Math.sin(z * 0.3) * 1.5 + (Math.random() - 0.5) * 2;
    pts[i * 3 + 1] = y ?? -6;
    pts[i * 3 + 2] = z;
    vel[i] = 0.6 + Math.random() * 1.4;
  };
  for (let i = 0; i < N; i++) reiniciar(i, -6 + Math.random() * 14);
  const geoQi = new THREE.BufferGeometry();
  geoQi.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  const matQi = new THREE.PointsMaterial({
    color: 0x7fe0ff,
    size: 0.22,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  cena.add(new THREE.Points(geoQi, matQi));

  // Transição suave de cores entre regiões.
  const alvoCores = {
    ceu: new THREE.Color(0xbcd3d6),
    nevoa: new THREE.Color(0xa9c4c4),
    terra: new THREE.Color(0x5d7a4a),
    fenda: new THREE.Color(0x7fe0ff),
  };
  let foco: 'titulo' | 'jogo' = 'titulo';

  const ajustar = () => {
    const w = alvo.clientWidth || window.innerWidth;
    const h = alvo.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 62 : 48;
    camera.updateProjectionMatrix();
  };
  ajustar();
  window.addEventListener('resize', ajustar);

  const relogio = new THREE.Clock();
  let t = 0;
  const quadro = () => {
    const dt = Math.min(relogio.getDelta(), 0.05);
    t += dt;
    for (let i = 0; i < N; i++) {
      pts[i * 3 + 1] += vel[i] * dt;
      pts[i * 3] += Math.sin(t + i) * dt * 0.3;
      if (pts[i * 3 + 1] > 9) reiniciar(i);
    }
    geoQi.attributes.position.needsUpdate = true;
    const k = Math.min(1, dt * 2);
    ceu.lerp(alvoCores.ceu, k);
    (cena.fog as THREE.Fog).color.lerp(alvoCores.nevoa, k);
    matTerra.color.lerp(alvoCores.terra, k);
    matFenda.color.lerp(alvoCores.fenda, k);
    matQi.color.lerp(alvoCores.fenda, k);
    matFenda.opacity = 0.75 + Math.sin(t * 2.2) * 0.15;
    figura.position.y = chao + Math.sin(t * 1.4) * 0.04;
    const raio = foco === 'titulo' ? 15 : 19;
    const alt = foco === 'titulo' ? 6 : 9;
    const ang = 0.55 + Math.sin(t * 0.08) * 0.35;
    camera.position.set(Math.sin(ang) * raio + 3, alt, Math.cos(ang) * raio + 6);
    camera.lookAt(1, 0.6, 2);
    renderer.render(cena, camera);
  };
  renderer.setAnimationLoop(quadro);

  const visibilidade = () => renderer.setAnimationLoop(document.hidden ? null : quadro);
  document.addEventListener('visibilitychange', visibilidade);

  return {
    definirRegiao(r) {
      alvoCores.ceu.setHex(r.cores.ceu);
      alvoCores.nevoa.setHex(r.cores.nevoa);
      alvoCores.terra.setHex(r.cores.terra);
      alvoCores.fenda.setHex(r.cores.fenda);
    },
    definirFoco(f) {
      foco = f;
    },
    destruir() {
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', ajustar);
      document.removeEventListener('visibilitychange', visibilidade);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
