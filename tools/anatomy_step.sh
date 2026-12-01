#!/usr/bin/env bash
set -x
mkdir -p tools/bp3d
sudo apt-get update -qq && sudo apt-get install -y -qq blender p7zip-full > /dev/null
blender --version | head -2 > tools/bp3d/blender_version.txt
cd /tmp && git clone --depth 1 https://github.com/Z-Anatomy/Models-of-human-anatomy.git za
cd za && 7z x -y Z-Anatomy.zip > /dev/null; find . -name "*.blend" -printf "%s %p\n" > $GITHUB_WORKSPACE/tools/bp3d/blend_files.txt
B=$(find . -name "*.blend" | head -1)
cd $GITHUB_WORKSPACE && OUT=tools/bp3d/blend_objects.tsv blender -b "/tmp/za/$B" --python tools/blend_list.py > tools/bp3d/blender_log.txt 2>&1
tail -20 tools/bp3d/blender_log.txt; wc -l tools/bp3d/blend_objects.tsv
true
