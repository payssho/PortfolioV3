import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder': MeshoptDecoder});
const doc = await io.read(process.argv[2]);
for (const n of doc.getRoot().listNodes()) if (/^Cam/.test(n.getName())) {
  const q=n.getRotation(); // forward = -Z rotated
  const [x,y,z,w]=q; const fx=-(2*(x*z+w*y)), fy=-(2*(y*z-w*x)), fz=-(1-2*(x*x+y*y));
  console.log(n.getName(), n.getWorldTranslation().map(v=>v.toFixed(2)).join(','), 'fwd', [fx,fy,fz].map(v=>v.toFixed(2)).join(','));
}
