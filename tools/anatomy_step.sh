#!/usr/bin/env bash
# Build web/anatomy/body.glb from Z-Anatomy (CC BY-SA 4.0)
set -x
mkdir -p tools/bp3d web/anatomy
sudo apt-get update -qq && sudo apt-get install -y -qq blender p7zip-full python3-numpy > /dev/null
cd /tmp && git clone --depth 1 https://github.com/Z-Anatomy/Models-of-human-anatomy.git za && cd za && 7z x -y Z-Anatomy.zip > /dev/null
cd $GITHUB_WORKSPACE && blender -b /tmp/za/Z-Anatomy/Startup.blend --python tools/blend_export.py > tools/bp3d/export_log.txt 2>&1
grep -E "EXPORT|Error|Traceback" -A5 tools/bp3d/export_log.txt | head -40
npm i --no-save @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 @gltf-transform/cli@4 meshoptimizer
node tools/compress_glb.mjs web/anatomy/body.glb web/anatomy/body.json /tmp/named.glb
npx gltf-transform meshopt /tmp/named.glb /tmp/body.glb --level high && node tools/glb_to_json.mjs /tmp/body.glb web/anatomy/body.gltf.json && rm -f web/anatomy/body.glb
ls -la web/anatomy
true
