// Post-process the Blender export: drop helper nodes, store readable names in extras, weld + meshopt-compress.
// npm i @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer
// node tools/compress_glb.mjs web/anatomy/body.glb web/anatomy/body.json /tmp/named.glb && npx gltf-transform meshopt /tmp/named.glb web/anatomy/body.glb --level high
import fs from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, meshopt, prune, dedup, quantize, reorder } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
const [src, metaPath, dst] = process.argv.slice(2);
const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')).nodes;
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(src);
for (const n of doc.getRoot().listNodes()) {
  const name = meta[n.getName()];
  if (!name || /\.g$/.test(name)) { n.dispose(); continue; }
  n.setExtras({ name });
}
await doc.transform(prune(), dedup(), weld());  // then: gltf-transform meshopt <dst> <dst> --level high
await io.write(dst, doc);
console.log('wrote', dst, fs.statSync(dst).size);
