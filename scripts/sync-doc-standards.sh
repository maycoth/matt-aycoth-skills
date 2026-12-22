#!/usr/bin/env bash
# Copies doc-standards.md, and check-docs.mjs that checks docs against it, from
# their source to the other skills that carry them.
#
# The copies in grill-me-write-docs are the source. grill-my-docs and build-phase
# each ship identical copies so that every skill works when installed alone.
# Run this after editing a source, then bump the version of both plugins.
set -euo pipefail
cd "$(dirname "$0")/.."

source_dir=plugins/planning/skills/grill-me-write-docs
copies=(
  plugins/planning/skills/grill-my-docs
  plugins/build-loop/skills/build-phase
)

for copy in "${copies[@]}"; do
  for file in doc-standards.md check-docs.mjs; do
    cp "$source_dir/$file" "$copy/$file"
    echo "synced $copy/$file"
  done
done
