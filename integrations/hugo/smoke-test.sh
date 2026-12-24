#!/bin/sh
set -eu
here=$(CDPATH= cd "$(dirname "$0")" && pwd)
root=$(mktemp -d)
trap 'rm -rf "$root"' EXIT
mkdir -p "$root/src/layouts/_shortcodes" "$root/src/static/recipes"
cp "$here/layouts/_shortcodes/recipe-visualizer.html" "$root/src/layouts/_shortcodes/recipe-visualizer.html"
printf '%s\n' '{"schemaVersion":"1.0","title":"Lemon tea","ingredients":[{"id":"tea","label":"Tea"}],"actions":[{"id":"brew","label":"Brew","after":[],"uses":["tea"],"duration":3}],"final":"brew"}' > "$root/src/static/recipes/lemon-tea.json"
printf '%s\n' '{"schemaVersion":"1.0","view":"graph"}' > "$root/src/static/recipes/graph.json"
mkdir -p "$root/src/content"
printf '%s\n' '{{ .Content }}' > "$root/src/layouts/home.html"
printf '%s\n' 'baseURL = "https://recipes.example.org/test-prefix/"' > "$root/src/hugo.toml"
cat > "$root/src/content/_index.md" <<'MARKDOWN'
---
title: Recipes
---

{{< recipe-visualizer src="/recipes/lemon-tea.json" display="/recipes/graph.json" >}}

{{< recipe-visualizer src="https://cdn.example.org/recipes/lemon-tea.json" >}}
MARKDOWN
hugo --source "$root/src" --destination "$root/site"
out="$root/site/index.html"
test "$(grep -c '<recipe-visualizer ' "$out")" -eq 2
grep -Fq 'recipe-src="/test-prefix/recipes/lemon-tea.json" display-src="/test-prefix/recipes/graph.json"' "$out"
grep -Fq 'recipe-src="https://cdn.example.org/recipes/lemon-tea.json"' "$out"
grep -Fq '@kumo-hq/recipe-visualizer@latest/recipe-visualizer-element.js' "$out"
test -s "$root/site/recipes/lemon-tea.json"
test -s "$root/site/recipes/graph.json"
printf '%s\n' 'Hugo integration markup smoke test passed.'
