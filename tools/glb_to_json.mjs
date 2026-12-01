// Pack body.glb as a single self-contained glTF JSON (base64 buffer) so it can be served as .json
// node tools/glb_to_json.mjs web/anatomy/body.glb web/anatomy/body.gltf.json
import fs from 'node:fs';
const [src, dst] = process.argv.slice(2);
const b = fs.readFileSync(src);
let off = 12, json = null, bin = null;
while (off < b.length) { const len = b.readUInt32LE(off), type = b.readUInt32LE(off + 4); const chunk = b.subarray(off + 8, off + 8 + len);
  if (type === 0x4E4F534A) json = JSON.parse(chunk.toString('utf8')); else if (type === 0x004E4942) bin = chunk; off += 8 + len; }
json.buffers[0].uri = 'data:application/octet-stream;base64,' + bin.toString('base64');
fs.writeFileSync(dst, JSON.stringify(json));
console.log('wrote', dst, fs.statSync(dst).size);
