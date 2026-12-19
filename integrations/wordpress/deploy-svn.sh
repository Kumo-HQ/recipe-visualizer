#!/usr/bin/env bash
# Run only in the approved WordPress marketplace deployment environment.
set -euo pipefail
: "${WORDPRESS_SLUG:?approved plugin slug required}"
: "${WORDPRESS_USERNAME:?SVN username required}"
: "${WORDPRESS_PASSWORD:?SVN password required}"
version="${1:?version required}"
source_dir="$(realpath "${2:?staged plugin required}")"
[[ "$WORDPRESS_SLUG" =~ ^[a-z0-9-]+$ ]]
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
grep -Fx "Stable tag: $version" "$source_dir/readme.txt" >/dev/null
grep -Fx " * Version: $version" "$source_dir/recipe-visualizer.php" >/dev/null
auth=(--non-interactive --no-auth-cache --username "$WORDPRESS_USERNAME" --password "$WORDPRESS_PASSWORD")
url="https://plugins.svn.wordpress.org/$WORDPRESS_SLUG"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
svn checkout "${auth[@]}" --depth immediates "$url" "$tmp"
cd "$tmp"
svn update "${auth[@]}" --set-depth infinity trunk
svn update "${auth[@]}" --set-depth immediates tags
if [[ -d "tags/$version" ]]; then
  echo "Release $version already exists; refusing to alter an existing marketplace tag."
  exit 0
fi
# Ensure the release can't downgrade the active stable version.
stable=$(sed -n 's/^Stable tag: //p' trunk/readme.txt 2>/dev/null | head -n1 || true)
if [[ "$stable" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] && [[ "$(printf '%s\n%s\n' "$stable" "$version" | sort -V | tail -1)" != "$version" ]]; then
  echo "Refusing to deploy older version $version (current $stable)." >&2
  exit 1
fi
rsync -a --delete --exclude=.svn "$source_dir/" trunk/
# Schedule removed tracked files for deletion before adding replacements.
svn status --xml trunk | python3 -c 'import sys,xml.etree.ElementTree as ET,subprocess
for entry in ET.parse(sys.stdin).findall(".//entry"):
    if entry.find("wc-status").get("item")=="missing":
        subprocess.run(["svn","delete","--force",entry.get("path")],check=True)'
svn add --force trunk
svn copy trunk "tags/$version"
svn commit "${auth[@]}" -m "Release Recipe Visualizer $version" trunk "tags/$version"
