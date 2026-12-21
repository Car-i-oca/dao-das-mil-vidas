// Prepara os modelos adultos (Quaternius, CC0) para o jogo: um .glb por peça, texturas pequenas
// (só a cor; sem normal, rugosidade e ORM, que o sombreamento toon não usa) e animações só com os
// clipes usados. Uso: node tools/adultos/preparar.mjs <pasta assets/packs> <saída>
import { NodeIO } from '@gltf-transform/core';
import { prune, dedup, resample } from '@gltf-transform/functions';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, mkdtempSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';

const [, , ORIGEM, SAIDA] = process.argv;
if (!ORIGEM || !SAIDA) throw new Error('uso: preparar.mjs <assets/packs> <saída>');
mkdirSync(SAIDA, { recursive: true });
const io = new NodeIO();
const tmp = mkdtempSync(join(tmpdir(), 'adultos-'));

const BASE = join(ORIGEM, 'universal-base-characters/Base Characters/Godot - UE');
const CABELO = join(ORIGEM, 'universal-base-characters/Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)');
const ROUPA = join(ORIGEM, 'modular-character-outfits-fantasy/Exports/glTF (Godot-Unreal)/Outfits');
const PECAS = {
  'corpo-m': [join(BASE, 'Superhero_Male_FullBody.gltf'), 512],
  'corpo-f': [join(BASE, 'Superhero_Female_FullBody.gltf'), 512],
  'roupa-campones-m': [join(ROUPA, 'Male_Peasant.gltf'), 512],
  'roupa-campones-f': [join(ROUPA, 'Female_Peasant.gltf'), 512],
  'roupa-patrulheiro-m': [join(ROUPA, 'Male_Ranger.gltf'), 512],
  'roupa-patrulheiro-f': [join(ROUPA, 'Female_Ranger.gltf'), 512],
  'cabelo-longo': [join(CABELO, 'Hair_Long.gltf'), 256],
  'cabelo-coques': [join(CABELO, 'Hair_Buns.gltf'), 256],
  'cabelo-repartido': [join(CABELO, 'Hair_SimpleParted.gltf'), 256],
  'cabelo-raspado': [join(CABELO, 'Hair_Buzzed.gltf'), 256],
  'barba': [join(CABELO, 'Hair_Beard.gltf'), 256],
};

/** Lê o .gltf tirando antes as texturas que não são de cor (algumas nem vêm no pacote). */
async function lerSoCor(arquivo) {
  const json = JSON.parse(readFileSync(arquivo, 'utf8'));
  for (const m of json.materials ?? []) {
    delete m.normalTexture; delete m.occlusionTexture; delete m.emissiveTexture;
    if (m.pbrMetallicRoughness) delete m.pbrMetallicRoughness.metallicRoughnessTexture;
  }
  const usadas = new Set((json.materials ?? []).map((m) => m.pbrMetallicRoughness?.baseColorTexture?.index).filter((i) => i !== undefined));
  const resources = {};
  const pasta = dirname(arquivo);
  json.textures = (json.textures ?? []).map((t, i) => (usadas.has(i) ? t : { ...t, source: undefined }));
  for (const [i, img] of (json.images ?? []).entries()) {
    if (!json.textures.some((t) => t.source === i)) { img.uri = 'vazio.png'; resources['vazio.png'] = VAZIO; continue; }
    const achado = [join(pasta, img.uri), join(pasta, '../Textures', img.uri), join(pasta, '../../Textures', img.uri)].find(existsSync);
    if (!achado) throw new Error(`textura não encontrada: ${img.uri}`);
    resources[img.uri] = readFileSync(achado);
  }
  for (const b of json.buffers) resources[b.uri] = readFileSync(join(pasta, b.uri));
  return io.readJSON({ json, resources });
}
const VAZIO = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');

function reduzir(textura, lado) {
  const ent = join(tmp, 'e.png');
  const sai = join(tmp, 's.png');
  writeFileSync(ent, textura.getImage());
  execFileSync('convert', [ent, '-resize', `${lado}x${lado}>`, '-strip', sai]);
  textura.setImage(readFileSync(sai)).setMimeType('image/png');
}

for (const [nome, [arquivo, lado]] of Object.entries(PECAS)) {
  const doc = await lerSoCor(arquivo);
  await doc.transform(prune(), dedup());
  for (const t of doc.getRoot().listTextures()) reduzir(t, lado);
  await io.write(join(SAIDA, `${nome}.glb`), doc);
}

// Animações: os dois pacotes usam o mesmo esqueleto dos corpos.
const CLIPES = {
  'animacoes-1.glb': ['Idle_Loop', 'Walk_Loop', 'Sitting_Idle_Loop', 'Crouch_Idle_Loop', 'Punch_Jab', 'Punch_Cross', 'Roll', 'Spell_Simple_Enter', 'Spell_Simple_Idle_Loop', 'Spell_Simple_Shoot', 'Hit_Chest', 'Death01', 'Sword_Attack', 'Sword_Idle', 'Fixing_Kneeling'],
  'animacoes-2.glb': ['Sword_Block', 'Sword_Regular_A', 'Sword_Heavy_Combo', 'Melee_Hook', 'Yes', 'Idle_FoldArms_Loop', 'Hit_Knockback'],
};
const ORIGEM_ANIM = {
  'animacoes-1.glb': join(ORIGEM, 'universal-animation-library/Unreal-Godot/UAL1_Standard.glb'),
  'animacoes-2.glb': join(ORIGEM, 'universal-animation-library-2/Unreal-Godot/UAL2_Standard.glb'),
};
for (const [saida, manter] of Object.entries(CLIPES)) {
  const doc = await io.read(ORIGEM_ANIM[saida]);
  const root = doc.getRoot();
  for (const a of root.listAnimations()) if (!manter.includes(a.getName())) a.dispose();
  // sem o manequim: só ossos e clipes
  for (const n of root.listNodes()) { if (n.getMesh()) { n.getMesh().dispose(); } if (n.getSkin()) n.setSkin(null); }
  for (const m of root.listMaterials()) m.dispose();
  await doc.transform(resample({ tolerance: 2e-4 }), prune({ keepLeaves: true }), dedup());
  const faltam = manter.filter((c) => !root.listAnimations().some((a) => a.getName() === c));
  if (faltam.length) throw new Error(`clipes ausentes em ${saida}: ${faltam}`);
  await io.write(join(SAIDA, saida), doc);
}
console.log('ok');
