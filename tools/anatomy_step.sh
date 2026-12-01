#!/usr/bin/env bash
# Fetch BodyParts3D (CC BY 4.0, (c) The Database Center for Life Science) part lists + partof OBJ set
set -ex
mkdir -p out
B=https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST
for f in partof_parts_list_e.txt partof_element_parts.txt isa_parts_list_e.txt isa_element_parts.txt; do curl -sSL -o out/$f $B/$f; done
curl -sSL -o out/partof_BP3D_4.0_obj_99.zip $B/partof_BP3D_4.0_obj_99.zip
ls -la out
unzip -l out/partof_BP3D_4.0_obj_99.zip | head -20
