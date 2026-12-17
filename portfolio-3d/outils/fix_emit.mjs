// Ecrans emissifs textures : force emissiveStrength 1 et facteur reduit (evite le blanc brule dans Three.js)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const [,, inp, out, f = '0.8'] = process.argv;
const doc = await io.read(inp); let n = 0;
for (const m of doc.getRoot().listMaterials()) {
  if (!m.getEmissiveTexture()) continue;
  const ext = m.getExtension('KHR_materials_emissive_strength'); if (ext) ext.setEmissiveStrength(1);
  m.setEmissiveFactor([+f, +f, +f]); m.setBaseColorFactor([0.08,0.08,0.08,1]); n++;
}
await io.write(out, doc); console.log('emissive fixed', n);
