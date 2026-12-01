#!/usr/bin/env bash
# Explore the BodyParts3D archive (CC BY 4.0, DBCLS)
set -x
mkdir -p out
B=https://dbarchive.biosciencedbc.jp/data/bodyparts3d
curl -sSL "$B/LATEST/" | sed 's/<[^>]*>/ /g' | grep -v '^\s*$' | head -80
curl -sSL "$B/" | sed 's/<[^>]*>/ /g' | grep -v '^\s*$' | head -40
curl -sSL "$B/LATEST/README_e.html" | sed 's/<[^>]*>/ /g' | grep -iE 'zip|obj|txt|parts|fma' | head -60
