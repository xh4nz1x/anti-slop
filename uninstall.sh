#!/usr/bin/env bash
# Removes anti-slop installs created by install.sh. Only deletes folders whose SKILL.md declares name: anti-slop.
# Usage: bash uninstall.sh [--global|--local|--both] [--project DIR] [--dry-run]
set -euo pipefail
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
cfg="${XDG_CONFIG_HOME:-$HOME/.config}"
G=("$HOME/.claude/skills" "$HOME/.agents/skills" "$HOME/.cursor/skills" "$HOME/.gemini/skills" "$cfg/opencode/skills" "$HOME/.copilot/skills" "$HOME/.kiro/skills")
L=("$PROJECT/.claude/skills" "$PROJECT/.agents/skills" "$PROJECT/.cursor/skills" "$PROJECT/.gemini/skills" "$PROJECT/.opencode/skills" "$PROJECT/.github/skills" "$PROJECT/.kiro/skills")
targets=()
[[ "$SCOPE" != "local" ]] && targets+=("${G[@]}")
[[ "$SCOPE" != "global" ]] && targets+=("${L[@]}")
rm_path() { if [[ $DRY -eq 1 ]]; then echo "  [dry-run] rm -rf $1"; else rm -rf "$1"; echo "  ✔ removed $1"; fi; }
for parent in "${targets[@]}"; do
  d="$parent/anti-slop"
  if [[ -L "$d" ]]; then rm_path "$d"
  elif [[ -f "$d/SKILL.md" ]] && grep -q '^name: anti-slop$' "$d/SKILL.md"; then rm_path "$d"
  fi
done
if [[ "$SCOPE" != "global" ]]; then
  for f in "$PROJECT/.cursor/rules/anti-slop.mdc" "$PROJECT/.windsurf/rules/anti-slop.md"; do
    [[ -f "$f" ]] && grep -q 'anti-slop' "$f" && rm_path "$f"
  done
fi
echo "Done."
