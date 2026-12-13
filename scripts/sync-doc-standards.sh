#!/usr/bin/env bash
# Copies doc-standards.md from its source to the other skills that carry it.
#
# The copy in grill-me-write-docs is the source. grill-my-docs and build-phase
# each ship an identical copy so that every skill works when installed alone.
# Run this after editing the source, then bump the version of both plugins.
set -euo pipefail
cd "$(dirname "$0")/.."

source_file=plugins/planning/skills/grill-me-write-docs/doc-standards.md
copies=(
  plugins/planning/skills/grill-my-docs/doc-standards.md
  plugins/build-loop/skills/build-phase/doc-standards.md
)

for copy in "${copies[@]}"; do
  cp "$source_file" "$copy"
  echo "synced $copy"
done
