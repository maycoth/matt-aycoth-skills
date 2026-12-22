#!/usr/bin/env bash
# Checks that the repo still works as a plugin marketplace and as a skills CLI source.
#
#   1. The three copies of doc-standards.md and of check-docs.mjs are identical.
#   2. check-docs.mjs passes its tests.
#   3. Every skill's frontmatter name matches its folder.
#   4. The marketplace and every plugin pass `claude plugin validate --strict`.
#   5. The skills CLI discovers every skill.
#   6. A plugin whose files changed since the base ref has a new version.
#
# Needs git, node 22.20 or later, and the claude CLI. Set BASE_REF to compare
# versions against something other than origin/main. A BASE_REF that does not
# resolve fails the run.
set -euo pipefail
cd "$(dirname "$0")/.."

failures=0
fail() { echo "FAIL: $*"; failures=$((failures + 1)); }
pass() { echo "ok:   $*"; }

# 1. Shared file copies
source_dir=plugins/planning/skills/grill-me-write-docs
for copy in plugins/planning/skills/grill-my-docs plugins/build-loop/skills/build-phase; do
  for file in doc-standards.md check-docs.mjs; do
    if cmp -s "$source_dir/$file" "$copy/$file"; then
      pass "$copy/$file matches the source"
    else
      fail "$copy/$file differs from $source_dir/$file. Run scripts/sync-doc-standards.sh"
    fi
  done
done

# 2. The doc check
if output=$(node --test scripts/check-docs.test.mjs 2>&1); then
  pass "check-docs.mjs passes its tests"
else
  echo "$output"
  fail "check-docs.mjs fails its tests"
fi

# 3. Skill names
skills=()
for skill_file in plugins/*/skills/*/SKILL.md; do
  folder=$(basename "$(dirname "$skill_file")")
  skills+=("$folder")
  if [ "$(head -n 1 "$skill_file")" != "---" ]; then
    fail "$skill_file does not start with frontmatter"
  elif grep -qx "name: $folder" "$skill_file"; then
    pass "$skill_file is named $folder"
  else
    fail "$skill_file needs 'name: $folder' in its frontmatter"
  fi
done

# 4. Manifests
if command -v claude >/dev/null 2>&1; then
  for target in . plugins/*/; do
    if output=$(claude plugin validate "$target" --strict 2>&1); then
      pass "claude plugin validate ${target%/}"
    else
      echo "$output"
      fail "claude plugin validate ${target%/}"
    fi
  done
else
  fail "the claude CLI is not installed, so the manifests were not validated"
fi

# 5. Skills CLI discovery
listing=$(DISABLE_TELEMETRY=1 npx --yes skills@latest add . --list 2>&1 | sed 's/\x1b\[[0-9;?]*[a-zA-Z]//g') || true
if echo "$listing" | grep -q "Found ${#skills[@]} skills"; then
  pass "the skills CLI found ${#skills[@]} skills"
else
  echo "$listing"
  fail "the skills CLI did not find ${#skills[@]} skills"
fi
for skill in "${skills[@]}"; do
  if echo "$listing" | grep -qE "^[^a-z]*${skill}\$"; then
    pass "the skills CLI lists $skill"
  else
    fail "the skills CLI does not list $skill"
  fi
done

# 6. Version bumps
base=${BASE_REF:-origin/main}
version_of() { node -p 'JSON.parse(require("fs").readFileSync(0, "utf8")).version'; }
if git rev-parse --verify --quiet "$base^{commit}" >/dev/null; then
  for plugin_dir in plugins/*/; do
    plugin_dir=${plugin_dir%/}
    manifest=$plugin_dir/.claude-plugin/plugin.json
    if ! git cat-file -e "$base:$manifest" 2>/dev/null; then
      pass "$plugin_dir is new since $base"
    elif git diff --quiet "$base" -- "$plugin_dir" ":(exclude)$plugin_dir/README.md"; then
      pass "$plugin_dir is unchanged since $base"
    elif [ "$(git show "$base:$manifest" | version_of)" != "$(version_of < "$manifest")" ]; then
      pass "$plugin_dir changed and has a new version"
    else
      fail "$plugin_dir changed since $base but $manifest has the same version"
    fi
  done
elif [ -n "$(printf %s "${BASE_REF:-}" | tr -d 0)" ]; then
  # BASE_REF was given and is not the all-zero SHA that CI sends for a new branch.
  fail "base ref '$BASE_REF' does not resolve, so plugin versions were not compared"
else
  echo "skip: no base ref '$base' to compare versions against"
fi

echo
if [ "$failures" -gt 0 ]; then
  echo "$failures check(s) failed"
  exit 1
fi
echo "All checks passed"
