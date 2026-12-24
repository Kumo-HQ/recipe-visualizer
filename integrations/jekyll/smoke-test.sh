#!/bin/sh
set -eu
here=$(CDPATH= cd "$(dirname "$0")" && pwd)
root=$(mktemp -d)
trap 'rm -rf "$root"' EXIT
mkdir -p "$root/src/_includes" "$root/src/assets/recipes"
cp "$here/_includes/recipe-visualizer.html" "$root/src/_includes/recipe-visualizer.html"
printf '%s\n' '{"schemaVersion":"1.0","title":"Lemon tea","ingredients":[{"id":"tea","label":"Tea"}],"actions":[{"id":"brew","label":"Brew","after":[],"uses":["tea"],"duration":3}],"final":"brew"}' > "$root/src/assets/recipes/lemon-tea.json"
printf '%s\n' '{"schemaVersion":"1.0","view":"graph"}' > "$root/src/assets/recipes/graph.json"
printf '%s\n' 'baseurl: /test-prefix' > "$root/src/_config.yml"
cat > "$root/src/index.md" <<'MARKDOWN'
---
title: Recipes
---

{% include recipe-visualizer.html src="/assets/recipes/lemon-tea.json" display="/assets/recipes/graph.json" %}

{% include recipe-visualizer.html src="https://cdn.example.org/recipes/lemon-tea.json" %}
MARKDOWN
jekyll build --source "$root/src" --destination "$root/site"
out="$root/site/index.html"
test "$(grep -c '<recipe-visualizer ' "$out")" -eq 2
grep -Fq 'recipe-src="/test-prefix/assets/recipes/lemon-tea.json" display-src="/test-prefix/assets/recipes/graph.json"' "$out"
grep -Fq 'recipe-src="https://cdn.example.org/recipes/lemon-tea.json"' "$out"
grep -Fq '@kumo-hq/recipe-visualizer@latest/recipe-visualizer-element.js' "$out"
test -s "$root/site/assets/recipes/lemon-tea.json"
test -s "$root/site/assets/recipes/graph.json"
printf '%s\n' 'Jekyll integration markup smoke test passed.'
