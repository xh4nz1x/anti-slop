#!/usr/bin/env bash
# Removes anti-slop installs for every agent in agents.tsv. Skill folders are deleted only when their SKILL.md
# declares name: anti-slop (or they are symlinks named anti-slop). From instruction files only the managed
# block is removed; a file is deleted only if the installer created it and nothing else is left in it.
# Usage: bash uninstall.sh [--global|--local|--both] [--skill|--rules] [--project DIR] [--dry-run]
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=tools/agents.sh
. "$ROOT/tools/agents.sh"
SCOPE="both"; PROJECT="$PWD"; DRY=0; DO_SKILL=0; DO_RULES=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --global) SCOPE="global"; shift ;;
    --local) SCOPE="local"; shift ;;
    --both) SCOPE="both"; shift ;;
    --skill) DO_SKILL=1; shift ;;
    --rules) DO_RULES=1; shift ;;
    --project) PROJECT="$(cd "$2" && pwd)"; shift 2 ;;
    --dry-run) DRY=1; shift ;;
    -h|--help) echo "bash uninstall.sh [--global|--local|--both] [--skill|--rules] [--project DIR] [--dry-run]"; exit 0 ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done
if [[ $DO_SKILL -eq 0 && $DO_RULES -eq 0 ]]; then DO_SKILL=1; DO_RULES=1; fi
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
FAILED=0
rm_path() { if [[ $DRY -eq 1 ]]; then echo "  [dry-run] rm -rf $1"; else rm -rf "$1"; echo "  ✔ removed $1"; fi; }

remove_block() { # file
  local target="$1" real new="$WORK/new"
  has_block "$target" || return 0
  real="$(real_path "$target")"
  if ! markers_ok "$real"; then say "  error: $target has unbalanced Anti-Slop markers; left unchanged."; FAILED=1; return; fi
  strip_block "$real" >"$new"
  if [[ ! -L "$target" ]] && grep -F "$BEGIN_MARK" "$real" | grep -qF "$CREATED_NOTE" && ! grep -q '[^[:space:]]' "$new"; then
    rm_path "$target"
    return
  fi
  if [[ $DRY -eq 1 ]]; then echo "  [dry-run] would remove the rules block from $target"; show_diff "$real" "$new"; return; fi
  backup_once "$real"
  cat "$new" >"$real"
  echo "  ✔ removed rules block from $target"
}

SEEN=$'\n'
while IFS=$'\t' read -r _ _ g l _ grules lrules _; do
  if [[ $DO_SKILL -eq 1 ]]; then
    for parent in "$([[ "$SCOPE" != "local" ]] && expand "$g")" "$([[ "$SCOPE" != "global" && "$l" != "-" ]] && echo "$PROJECT/$l")"; do
      [[ -n "$parent" ]] || continue
      dir="$parent/anti-slop"
      [[ "$SEEN" == *$'\n'"$dir"$'\n'* ]] && continue
      SEEN="$SEEN$dir"$'\n'
      if [[ -L "$dir" ]]; then rm_path "$dir"
      elif [[ -f "$dir/SKILL.md" ]] && grep -q '^name: anti-slop$' "$dir/SKILL.md"; then rm_path "$dir"
      fi
    done
  fi
  if [[ $DO_RULES -eq 1 ]]; then
    while IFS=$'\t' read -r _ path; do
      [[ -n "$path" ]] && remove_block "$path"
    done < <(
      [[ "$SCOPE" != "local" ]] && candidates "$grules" ""
      [[ "$SCOPE" != "global" ]] && candidates "$lrules" "$PROJECT"
      true
    )
  fi
done < <(rows)
if [[ $DO_SKILL -eq 1 && "$SCOPE" != "global" ]]; then
  for f in "$PROJECT/.cursor/rules/anti-slop.mdc" "$PROJECT/.windsurf/rules/anti-slop.md"; do
    if [[ -f "$f" ]] && grep -q 'anti-slop' "$f"; then rm_path "$f"; fi
  done
fi
# Commands and the Claude Code hook made by install.sh --commands / --hooks (files carry an anti-slop marker).
if [[ $DO_SKILL -eq 1 ]]; then
  if command -v node >/dev/null 2>&1; then
    nflags=(); [[ $DRY -eq 1 ]] && nflags+=(--dry-run)
    while IFS=$'\t' read -r agent _; do
      [[ "$SCOPE" != "local" ]] && { node "$ROOT/tools/adapters.mjs" remove-commands --agent "$agent" --scope global "${nflags[@]}" || FAILED=1; }
      [[ "$SCOPE" != "global" ]] && { node "$ROOT/tools/adapters.mjs" remove-commands --agent "$agent" --scope local --project "$PROJECT" "${nflags[@]}" || FAILED=1; }
    done < <(node "$ROOT/tools/adapters.mjs" targets)
    [[ "$SCOPE" != "global" ]] && { node "$ROOT/tools/adapters.mjs" remove-hooks --project "$PROJECT" "${nflags[@]}" || FAILED=1; }
  else
    say "  note: Node.js not found; commands and hooks from --commands/--hooks (if any) were not removed."
  fi
fi
if [[ $FAILED -ne 0 ]]; then echo "Finished with errors." >&2; exit 1; fi
echo "Done."
