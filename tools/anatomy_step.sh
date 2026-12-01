#!/usr/bin/env bash
# BodyParts3D (CC BY 4.0, (c) The Database Center for Life Science)
set -ex
mkdir -p out tools/bp3d
B=https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST
for f in partof_parts_list_e.txt partof_element_parts.txt; do curl -sSL -o tools/bp3d/$f $B/$f; done
curl -sSL -o out/p.zip $B/partof_BP3D_4.0_obj_99.zip
unzip -l out/p.zip > tools/bp3d/zip_listing.txt
unzip -qo out/p.zip -d out/obj
f=$(find out/obj -name '*.obj' | head -1); head -30 "$f" > tools/bp3d/sample_obj_head.txt; echo "$f" >> tools/bp3d/sample_obj_head.txt
