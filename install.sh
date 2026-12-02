#!/usr/bin/env bash
# anti-slop installer — copies (or links) skills/anti-slop into each agent's skills folder.
# Usage: bash install.sh [--agent NAME[,NAME…]|all|auto] [--global|--local|--both] [--link] [--force] [--dry-run] [--project DIR]
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/skills/anti-slop"
ADAPTERS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/adapters"
AGENTS="auto"; SCOPE="global"; MODE="copy"; FORCE=0; DRY=0; PROJECT="$PWD"

usage() {
  cat <<'EOF'
anti-slop installer

  --agent LIST   claude, codex, cursor, gemini, opencode, copilot, kiro, windsurf, agents (generic ~/.agents),
                 all, or auto (default: detect installed agents; falls back to claude + agents)
  --global       install for your user (default)
  --local        install into the project (--project DIR, default: current directory)
  --both         global and local
  --link         symlink instead of copy (for development; auto-updates with git pull)
  --force        overwrite an existing install
  --dry-run      print what would happen
  -h, --help     this help

Examples
  bash install.sh                         # detected agents, global
  bash install.sh --agent claude --local  # this project only (commit .claude/skills/anti-slop for your team)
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
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $1" >&2; usage >&2; exit 1 ;;
  esac
done

[[ -f "$SRC/SKILL.md" ]] || { echo "Cannot find $SRC/SKILL.md — run from the repository." >&2; exit 1; }

run() { if [[ $DRY -eq 1 ]]; then echo "  [dry-run] $*"; else "$@"; fi; }
say() { echo "$@" >&2; }

# agent -> "global_dir|local_dir" (skills parent folders)
dirs_for() {
  local cfg="${XDG_CONFIG_HOME:-$HOME/.config}"
  case "$1" in
    claude)   echo "$HOME/.claude/skills|$PROJECT/.claude/skills" ;;
    codex)    echo "$HOME/.agents/skills|$PROJECT/.agents/skills" ;;
    agents)   echo "$HOME/.agents/skills|$PROJECT/.agents/skills" ;;
    cursor)   echo "$HOME/.cursor/skills|$PROJECT/.cursor/skills" ;;
    gemini)   echo "$HOME/.gemini/skills|$PROJECT/.gemini/skills" ;;
    opencode) echo "$cfg/opencode/skills|$PROJECT/.opencode/skills" ;;
    copilot)  echo "$HOME/.copilot/skills|$PROJECT/.github/skills" ;;
    kiro)     echo "$HOME/.kiro/skills|$PROJECT/.kiro/skills" ;;
    windsurf) echo "|" ;;
    *) return 1 ;;
  esac
}

detect() {
  local found=()
  [[ -d "$HOME/.claude" ]] && found+=(claude)
  [[ -d "$HOME/.codex" || -d "$HOME/.agents" ]] && found+=(codex)
  [[ -d "$HOME/.cursor" ]] && found+=(cursor)
  [[ -d "$HOME/.gemini" ]] && found+=(gemini)
  [[ -d "${XDG_CONFIG_HOME:-$HOME/.config}/opencode" ]] && found+=(opencode)
  [[ -d "$HOME/.copilot" ]] && found+=(copilot)
  [[ -d "$HOME/.kiro" ]] && found+=(kiro)
  [[ ${#found[@]} -eq 0 ]] && found=(claude agents)
  echo "${found[*]}"
}

case "$AGENTS" in
  auto) LIST="$(detect)" ;;
  all)  LIST="claude codex cursor gemini opencode copilot kiro windsurf" ;;
  *)    LIST="${AGENTS//,/ }" ;;
esac

install_to() {
  local parent="$1" dest="$1/anti-slop"
  if [[ -e "$dest" || -L "$dest" ]]; then
    if [[ $FORCE -eq 1 ]]; then run rm -rf "$dest"; else say "  skip $dest (exists; use --force to overwrite)"; return; fi
  fi
  run mkdir -p "$parent"
  if [[ "$MODE" == "link" ]]; then run ln -s "$SRC" "$dest"; else run cp -R "$SRC" "$dest"; fi
  say "  ✔ $dest"
}

add_pointer() { # local policy files for tools that use rules instead of skills
  local agent="$1"
  case "$agent" in
    cursor)
      run mkdir -p "$PROJECT/.cursor/rules"
      if [[ -e "$PROJECT/.cursor/rules/anti-slop.mdc" && $FORCE -eq 0 ]]; then say "  skip .cursor/rules/anti-slop.mdc (exists)"; else run cp "$ADAPTERS/cursor/anti-slop.mdc" "$PROJECT/.cursor/rules/anti-slop.mdc"; say "  ✔ $PROJECT/.cursor/rules/anti-slop.mdc"; fi ;;
    windsurf)
      run mkdir -p "$PROJECT/.windsurf/rules" "$PROJECT/.agents/skills"
      install_to "$PROJECT/.agents/skills"
      if [[ -e "$PROJECT/.windsurf/rules/anti-slop.md" && $FORCE -eq 0 ]]; then say "  skip .windsurf/rules/anti-slop.md (exists)"; else run cp "$ADAPTERS/windsurf/anti-slop.md" "$PROJECT/.windsurf/rules/anti-slop.md"; say "  ✔ $PROJECT/.windsurf/rules/anti-slop.md"; fi ;;
    copilot)
      say "  tip: add adapters/copilot/copilot-instructions.snippet.md to .github/copilot-instructions.md if your Copilot doesn't load skills" ;;
    gemini)
      say "  tip: add adapters/generic/agents-md.snippet.md to GEMINI.md if your Gemini CLI version doesn't load skills" ;;
  esac
}

say "anti-slop → agents: $LIST · scope: $SCOPE · mode: $MODE$([[ $DRY -eq 1 ]] && echo ' · dry-run')"
for agent in $LIST; do
  pair="$(dirs_for "$agent")" || { say "Unknown agent: $agent"; exit 1; }
  g="${pair%%|*}"; l="${pair##*|}"
  say "$agent"
  if [[ "$SCOPE" == "global" || "$SCOPE" == "both" ]]; then
    if [[ -n "$g" ]]; then install_to "$g"; else say "  (no global skills folder; use --local)"; fi
  fi
  if [[ "$SCOPE" == "local" || "$SCOPE" == "both" ]]; then
    [[ -n "$l" ]] && install_to "$l"
    add_pointer "$agent"
  fi
done
say ""
say "Done. Start a new agent session so the skill is discovered."
say "Try: \"Use anti-slop (lite) to review src/components/Button.tsx\" or \"anti-slop deep audit of the dashboard\"."
say "Scanner: node <skill-dir>/scripts/slop-scan.mjs src --brief"
