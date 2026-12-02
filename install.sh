#!/usr/bin/env bash
# anti-slop installer: copies (or links) skills/anti-slop into each agent's skills folder.
# Agent paths live in agents.tsv (one row per agent); edit it to add an agent.
# Usage: bash install.sh [--agent ID[,ID…]|all|auto] [--global|--local|--both] [--link] [--force] [--dry-run] [--project DIR] [--list]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$ROOT/skills/anti-slop"
ADAPTERS="$ROOT/adapters"
TABLE="$ROOT/agents.tsv"
AGENTS="auto"; SCOPE="global"; MODE="copy"; FORCE=0; DRY=0; PROJECT="$PWD"; LIST_ONLY=0

usage() {
  cat <<'EOF'
anti-slop installer

  --agent LIST   comma-separated agent ids (see --list), "all", or "auto" (default: detect installed agents)
  --global       install for your user (default)
  --local        install into the project (--project DIR, default: current directory)
  --both         global and local
  --link         symlink instead of copy (updates with git pull)
  --force        overwrite an existing install
  --dry-run      print what would happen
  --list         show supported agents and their paths
  -h, --help     this help

Examples
  bash install.sh                                  # detected agents, user-wide
  bash install.sh --agent claude,codex,antigravity # specific agents
  bash install.sh --agent zcode,dsh --local        # this project only
  bash install.sh --agent all --both --dry-run
Universal alternative: npx skills add xh4nz1x/anti-slop
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --agent) AGENTS="$2"; shift 2 ;;
    --global) SCOPE="global"; shift ;;
    --local) SCOPE="local"; shift ;;
    --both) SCOPE="both"; shift ;;
    --link) MODE="link"; shift ;;
    --force) FORCE=1; shift ;;
    --dry-run) DRY=1; shift ;;
    --project) PROJECT="$(cd "$2" && pwd)"; shift 2 ;;
    --list) LIST_ONLY=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $1" >&2; usage >&2; exit 1 ;;
  esac
done

[[ -f "$SRC/SKILL.md" ]] || { echo "Cannot find $SRC/SKILL.md (run from the repository)." >&2; exit 1; }
[[ -f "$TABLE" ]] || { echo "Cannot find $TABLE" >&2; exit 1; }

CFG="${XDG_CONFIG_HOME:-$HOME/.config}"
expand() { # expand placeholders from agents.tsv
  local p="$1"
  [[ "$p" == "-" ]] && { echo ""; return; }
  p="${p//\{cfg\}/$CFG}"
  p="${p//\{dsh\}/${DSH_HOME:-$HOME/.dsh}}"
  p="${p//\{hermes\}/${HERMES_HOME:-$HOME/.hermes}}"
  [[ "$p" == "~"* ]] && p="$HOME${p:1}"
  echo "$p"
}
rows() { grep -v '^#' "$TABLE" | grep -v '^[[:space:]]*$'; }
field() { rows | awk -F'\t' -v id="$1" -v n="$2" '$1==id {print $n}'; }

if [[ $LIST_ONLY -eq 1 ]]; then
  printf "%-12s %-20s %-36s %s\n" "id" "agent" "user-wide" "project"
  rows | while IFS=$'\t' read -r id name g l d; do printf "%-12s %-20s %-36s %s\n" "$id" "$name" "$g" "$l"; done
  exit 0
fi

run() { if [[ $DRY -eq 1 ]]; then echo "  [dry-run] $*" >&2; else "$@"; fi; }
say() { echo "$@" >&2; }

case "$AGENTS" in
  auto)
    LIST=""
    while IFS=$'\t' read -r id name g l d; do
      [[ "$d" == "-" ]] && continue
      [[ -e "$(expand "$d")" ]] && LIST="$LIST $id"
    done < <(rows)
    [[ -z "$LIST" ]] && LIST="claude agents"
    ;;
  all) LIST="$(rows | cut -f1 | tr '\n' ' ')" ;;
  *) LIST="${AGENTS//,/ }" ;;
esac

DONE=" "
install_to() {
  local parent="$1" dest="$1/anti-slop"
  [[ "$DONE" == *" $dest "* ]] && { say "  = $dest (already done)"; return; }
  DONE="$DONE$dest "
  if [[ -e "$dest" || -L "$dest" ]]; then
    if [[ $FORCE -eq 1 ]]; then run rm -rf "$dest"; else say "  skip $dest (exists; use --force to overwrite)"; return; fi
  fi
  run mkdir -p "$parent"
  if [[ "$MODE" == "link" ]]; then run ln -s "$SRC" "$dest"; else run cp -R "$SRC" "$dest"; fi
  say "  ✔ $dest"
}
copy_rule() { # src dest
  run mkdir -p "$(dirname "$2")"
  if [[ -e "$2" && $FORCE -eq 0 ]]; then say "  skip $2 (exists)"; else run cp "$1" "$2"; say "  ✔ $2"; fi
}
local_extras() {
  case "$1" in
    cursor)   copy_rule "$ADAPTERS/cursor/anti-slop.mdc" "$PROJECT/.cursor/rules/anti-slop.mdc" ;;
    windsurf) copy_rule "$ADAPTERS/windsurf/anti-slop.md" "$PROJECT/.windsurf/rules/anti-slop.md" ;;
    copilot)  say "  tip: if your Copilot doesn't load skills, add adapters/copilot/copilot-instructions.snippet.md to .github/copilot-instructions.md" ;;
  esac
}

say "anti-slop → agents:$( [[ "$LIST" == " "* ]] || echo ' ')$LIST · scope: $SCOPE · mode: $MODE$([[ $DRY -eq 1 ]] && echo ' · dry-run')"
for agent in $LIST; do
  name="$(field "$agent" 2)"
  [[ -z "$name" ]] && { say "Unknown agent: $agent (see --list)"; exit 1; }
  g="$(expand "$(field "$agent" 3)")"; l="$(field "$agent" 4)"
  say "$name"
  if [[ "$SCOPE" == "global" || "$SCOPE" == "both" ]]; then
    if [[ -n "$g" ]]; then install_to "$g"; else say "  (no user-wide skills folder; use --local)"; fi
  fi
  if [[ "$SCOPE" == "local" || "$SCOPE" == "both" ]]; then
    [[ "$l" != "-" ]] && install_to "$PROJECT/$l"
    local_extras "$agent"
  fi
done
say ""
say "Done. Start a new agent session so the skill is discovered."
say "Try: \"anti-slop lite: review src/components/Button.tsx\" or \"anti-slop deep audit of the dashboard\"."
