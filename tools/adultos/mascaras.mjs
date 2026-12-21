// Máscara da pele por roupa: lista os triângulos do corpo que ficam por baixo do pano e não devem ser
// desenhados (senão a pele vaza pelas dobras quando o corpo se mexe). Feita uma vez, aqui, porque
// lançar milhares de raios no celular ao abrir o jogo seria lento.
// Uso: node tools/adultos/mascaras.mjs public/modelos/adulto
import { NodeIO } from '@gltf-transform/core';
import * as THREE from 'three';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PASTA = process.argv[2];
const io = new NodeIO();

function malhas(doc, filtro) {
  const out = [];
  for (const no of doc.getRoot().listNodes()) {
    const m = no.getMesh();
    if (!m || !filtro(no.getName())) continue;
    for (const p of m.listPrimitives()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(p.getAttribute('POSITION').getArray().slice(), 3));
      const n = p.getAttribute('NORMAL');
      if (n) g.setAttribute('normal', new THREE.BufferAttribute(n.getArray().slice(), 3));
      if (p.getIndices()) g.setIndex(new THREE.BufferAttribute(p.getIndices().getArray().slice(), 1));
      const mat = p.getMaterial()?.getName() ?? '';
      out.push({ g, mat, no: no.getName() });
    }
  }
  return out;
}

const DIST = 0.07; // pano até 7 cm por fora da pele
for (const corpo of ['m', 'f']) {
  const dc = await io.read(join(PASTA, `corpo-${corpo}.glb`));
  const pele = malhas(dc, () => true).find((x) => /^MI_Superhero/.test(x.mat));
  for (const roupa of ['campones', 'patrulheiro']) {
    const dr = await io.read(join(PASTA, `roupa-${roupa}-${corpo}.glb`));
    const panos = malhas(dr, (n) => !/_Head_Hood$/.test(n)).map((x) => new THREE.Mesh(x.g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
    panos.forEach((m) => { m.geometry.computeBoundingSphere(); m.updateMatrixWorld(); });
    const pos = pele.g.getAttribute('position');
    const nor = pele.g.getAttribute('normal');
    const coberto = new Uint8Array(pos.count);
    const ray = new THREE.Raycaster();
    ray.near = 0;
    ray.far = DIST + 0.01;
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      n.fromBufferAttribute(nor, i).normalize();
      ray.set(v.clone().addScaledVector(n, -0.01), n);
      coberto[i] = ray.intersectObjects(panos, false).length > 0 ? 1 : 0;
    }
    const idx = pele.g.getIndex().array;
    const esconder = [];
    for (let t = 0; t < idx.length / 3; t++) if (coberto[idx[t * 3]] && coberto[idx[t * 3 + 1]] && coberto[idx[t * 3 + 2]]) esconder.push(t);
    writeFileSync(join(PASTA, `mascara-${corpo}-${roupa}.json`), JSON.stringify({ triangulos: idx.length / 3, esconder }));
    console.log(corpo, roupa, `${esconder.length}/${idx.length / 3} triângulos por baixo do pano`);
  }
}
