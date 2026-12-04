// Tira dos .glb do KayKit as animações que o jogo não usa (o arquivo original traz ~76-95).
// Uso: node tools/otimizar-modelos.mjs   (reescreve public/modelos/*.glb; baixe de novo para restaurar)
import { NodeIO } from '@gltf-transform/core';
import { prune, dedup } from '@gltf-transform/functions';
import { readdirSync, statSync } from 'node:fs';

const USADAS = new Set([
  'Idle', 'Walking_A', 'Sit_Floor_Idle', '1H_Melee_Attack_Slice_Diagonal', '2H_Melee_Attack_Chop', 'Block', 'Dodge_Backward', 'Spellcast_Raise',
  'Hit_A', 'Spellcasting', 'Death_A', 'Cheer', '1H_Melee_Attack_Stab', '1H_Melee_Attack_Slice_Horizontal', '1H_Melee_Attack_Chop',
  'Spellcast_Shoot', 'Spellcast_Long',
]);
const HUMANOS = ['Rogue', 'Rogue_Hooded', 'Knight', 'Barbarian', 'Mage'];
const io = new NodeIO();
for (const nome of HUMANOS) {
  const f = `public/modelos/${nome}.glb`;
  const antes = statSync(f).size;
  const doc = await io.read(f);
  const raiz = doc.getRoot();
  for (const a of raiz.listAnimations()) if (!USADAS.has(a.getName())) a.dispose();
  await doc.transform(prune(), dedup());
  await io.write(f, doc);
  console.log(nome, (antes / 1e6).toFixed(2), 'MB →', (statSync(f).size / 1e6).toFixed(2), 'MB,', raiz.listAnimations().length, 'animações');
}
console.log(readdirSync('public/modelos').join(', '));
