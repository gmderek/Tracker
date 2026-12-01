#!/usr/bin/env bash
# Explore Z-Anatomy (CC BY-SA 4.0): BodyParts3D 4.0 has almost no limb muscles
set -x
mkdir -p tools/bp3d
cd /tmp
for r in Models-of-human-anatomy The-blend; do
  git clone --depth 1 https://github.com/Z-Anatomy/$r.git || true
  (cd $r && git lfs ls-files 2>/dev/null; find . -path ./.git -prune -o -type f -printf "%s %p\n" | sort -n | tail -40) >> $GITHUB_WORKSPACE/tools/bp3d/zanatomy_listing.txt 2>&1
  (cd $r && cat README* | head -80) >> $GITHUB_WORKSPACE/tools/bp3d/zanatomy_listing.txt 2>&1
done
true
