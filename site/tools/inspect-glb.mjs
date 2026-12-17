import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder': MeshoptDecoder});
for (const f of process.argv.slice(2)) {
  const doc = await io.read(f); console.log('==',f);
  const names=[]; for (const n of doc.getRoot().listNodes()){ const ex=n.getExtras(); if(Object.keys(ex).length) console.log('  *',n.getName(),JSON.stringify(ex)); else names.push(n.getName()); }
  console.log('  others:', names.join(' ').slice(0,1500));
}
