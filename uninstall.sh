#!/usr/bin/env bash
# Removes anti-slop installs for every agent in agents.tsv. Only deletes folders whose SKILL.md declares
# name: anti-slop (or symlinks named anti-slop).
# Usage: bash uninstall.sh [--global|--local|--both] [--project DIR] [--dry-run]
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TABLE="$ROOT/agents.tsv"
SCOPE="both"; PROJECT="$PWD"; DRY=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --global) SCOPE="global"; shift ;;
    --local) SCOPE="local"; shift ;;
    --both) SCOPE="both"; shift ;;
    --project) PROJECT="$(cd "$2" && pwd)"; shift 2 ;;
    --dry-run) DRY=1; shift ;;
    -h|--help) echo "bash uninstall.sh [--global|--local|--both] [--project DIR] [--dry-run]"; exit 0 ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done
CFG="${XDG_CONFIG_HOME:-$HOME/.config}"
expand() {
  local p="$1"
  [[ "$p" == "-" ]] && { echo ""; return; }
  p="${p//\{cfg\}/$CFG}"; p="${p//\{dsh\}/${DSH_HOME:-$HOME/.dsh}}"; p="${p//\{hermes\}/${HERMES_HOME:-$HOME/.hermes}}"
  [[ "$p" == "~"* ]] && p="$HOME${p:1}"
  echo "$p"
}
rm_path() { if [[ $DRY -eq 1 ]]; then echo "  [dry-run] rm -rf $1"; else rm -rf "$1"; echo "  ✔ removed $1"; fi; }
SEEN=" "
while IFS=$'\t' read -r id name g l d; do
  targets=()
  [[ "$SCOPE" != "local" && "$g" != "-" ]] && targets+=("$(expand "$g")")
  [[ "$SCOPE" != "global" && "$l" != "-" ]] && targets+=("$PROJECT/$l")
  for parent in "${targets[@]}"; do
    dir="$parent/anti-slop"
    [[ "$SEEN" == *" $dir "* ]] && continue
    SEEN="$SEEN$dir "
    if [[ -L "$dir" ]]; then rm_path "$dir"
    elif [[ -f "$dir/SKILL.md" ]] && grep -q '^name: anti-slop$' "$dir/SKILL.md"; then rm_path "$dir"
    fi
  done
done < <(grep -v '^#' "$TABLE" | grep -v '^[[:space:]]*$')
if [[ "$SCOPE" != "global" ]]; then
  for f in "$PROJECT/.cursor/rules/anti-slop.mdc" "$PROJECT/.windsurf/rules/anti-slop.md"; do
    if [[ -f "$f" ]] && grep -q 'anti-slop' "$f"; then rm_path "$f"; fi
  done
fi
echo "Done."
