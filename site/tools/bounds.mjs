import { NodeIO, getBounds } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder': MeshoptDecoder});
const [f, ...pats] = process.argv.slice(2);
const doc = await io.read(f);
for (const n of doc.getRoot().listNodes()) {
  const nm = n.getName();
  if (pats.length && !pats.some(p => nm.startsWith(p))) continue;
  try { const b = getBounds(n); const r=a=>a.map(v=>v.toFixed(1)).join(','); console.log(nm.padEnd(26), 'min', r(b.min), 'max', r(b.max)); } catch(e) {}
}
