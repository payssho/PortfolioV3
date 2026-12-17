import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune } from '@gltf-transform/functions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const [,, inp, out] = process.argv;
const doc = await io.read(inp);
let n = 0;
for (const mesh of doc.getRoot().listMeshes()) for (const p of mesh.listPrimitives()) {
  const m = p.getMaterial();
  if (!m || !m.getBaseColorTexture()) { const a = p.getAttribute('TEXCOORD_0'); if (a) { p.setAttribute('TEXCOORD_0', null); n++; } }
}
await doc.transform(prune());
await io.write(out, doc);
console.log('uv removed', n);
