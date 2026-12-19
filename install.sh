#!/usr/bin/env bash
# anti-slop installer: the skill (copied or linked into each agent's skills folder) and, on request,
# the short standing rules from GLOBAL_RULES.md (a managed block in the agent's instructions file).
# Agent paths live in agents.tsv (one row per agent); edit it to add an agent.
# Usage: bash install.sh [--agent ID[,ID…]|all|auto] [--global|--local|--both] [--skill|--rules|--all|--no-global-rules]
#        [--commands] [--hooks] [--link] [--force] [--dry-run] [--project DIR] [--list]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$ROOT/skills/anti-slop"
ADAPTERS="$ROOT/adapters"
RULES_SRC="$ROOT/GLOBAL_RULES.md"
# shellcheck source=tools/agents.sh
. "$ROOT/tools/agents.sh"
AGENTS="auto"; SCOPE="global"; MODE="copy"; FORCE=0; DRY=0; PROJECT="$PWD"; LIST_ONLY=0
WANT_SKILL=0; WANT_RULES=0; NO_GLOBAL_RULES=0; WANT_COMMANDS=0; WANT_HOOKS=0

usage() {
  cat <<'USAGE'
anti-slop installer

  --agent LIST   comma-separated agent ids (see --list), "all", or "auto" (default: detect installed agents)
  --global       install for your user (default)
  --local        install into the project (--project DIR, default: current directory)
  --both         global and local

  --skill        install the skill only (default)
  --rules        install only the standing rules (GLOBAL_RULES.md) as a managed block
  --all          skill and rules
  --no-global-rules
                 skill, plus rules in the project only; user-level instruction files are not touched
  --commands     also install the creative-memory commands in each agent's own format
                 (Claude Code, Gemini CLI, OpenCode, Cursor, Windsurf, Antigravity; see docs/compatibility.md)
  --hooks        Claude Code, project only: a SessionStart hook in .claude/settings.json that prints
                 the creative memory at the start of a session (merged, backed up, no duplicates).
                 User-level settings are never changed here: run node tools/adapters.mjs hooks --global

  --link         symlink the skill instead of copying (updates with git pull)
  --force        overwrite an existing skill install
  --dry-run      print what would change, including a diff for instruction files; write nothing
  --list         show supported agents and their paths
  -h, --help     this help

Examples
  bash install.sh                                       # skill, detected agents, user-wide
  bash install.sh --agent claude,codex,antigravity --all
  bash install.sh --agent claude --rules --dry-run      # preview the change to ~/.claude/CLAUDE.md
  bash install.sh --agent zcode,dsh --local             # this project only
  bash install.sh --agent claude,gemini --local --commands --hooks
Universal alternative for the skill: npx skills add xh4nz1x/anti-slop
USAGE
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --agent) AGENTS="$2"; shift 2 ;;
    --global) SCOPE="global"; shift ;;
    --local) SCOPE="local"; shift ;;
    --both) SCOPE="both"; shift ;;
    --skill) WANT_SKILL=1; shift ;;
    --rules) WANT_RULES=1; shift ;;
    --all) WANT_SKILL=1; WANT_RULES=1; shift ;;
    --no-global-rules) NO_GLOBAL_RULES=1; shift ;;
    --commands) WANT_COMMANDS=1; shift ;;
    --hooks) WANT_HOOKS=1; shift ;;
    --link) MODE="link"; shift ;;
    --force) FORCE=1; shift ;;
    --dry-run) DRY=1; shift ;;
    --project) PROJECT="$(cd "$2" && pwd)"; shift 2 ;;
    --list) LIST_ONLY=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $1" >&2; usage >&2; exit 1 ;;
  esac
done
if [[ $NO_GLOBAL_RULES -eq 1 ]]; then WANT_SKILL=1; WANT_RULES=1; fi
if [[ $WANT_SKILL -eq 0 && $WANT_RULES -eq 0 ]]; then WANT_SKILL=1; fi   # --commands and --hooks add to the skill
if [[ $WANT_COMMANDS -eq 1 || $WANT_HOOKS -eq 1 ]] && ! command -v node >/dev/null 2>&1; then
  echo "--commands and --hooks need Node.js 24+ (not found); the skill and rules do not." >&2; exit 1
fi
OUR_VERSION="$(sed -n 's/^ *"version": *"\([^"]*\)".*/\1/p' "$ROOT/package.json" | head -1)"

[[ -f "$SRC/SKILL.md" ]] || { echo "Cannot find $SRC/SKILL.md (run from the repository)." >&2; exit 1; }
[[ -f "$TABLE" ]] || { echo "Cannot find $TABLE" >&2; exit 1; }
[[ $WANT_RULES -eq 0 || -f "$RULES_SRC" ]] || { echo "Cannot find $RULES_SRC" >&2; exit 1; }

if [[ $LIST_ONLY -eq 1 ]]; then
  printf "%-12s %-20s %-36s %-18s %s\n" "id" "agent" "user-wide skill" "project skill" "standing rules"
  rows | while IFS=$'\t' read -r id name g l _ _ _ mode; do
    printf "%-12s %-20s %-36s %-18s %s\n" "$id" "$name" "$g" "$l" "$([[ "$mode" == block ]] && echo installer || echo manual)"
  done
  exit 0
fi

run() { if [[ $DRY -eq 1 ]]; then echo "  [dry-run] $*" >&2; else "$@"; fi; }

case "$AGENTS" in
  auto)
    LIST=""
    while IFS=$'\t' read -r id _ _ _ d _; do
      [[ "$d" == "-" ]] && continue
      [[ -e "$(expand "$d")" ]] && LIST="$LIST $id"
    done < <(rows)
    [[ -z "$LIST" ]] && LIST="claude agents"
    ;;
  all) LIST="$(rows | cut -f1 | tr '\n' ' ')" ;;
  *) LIST="${AGENTS//,/ }" ;;
esac
for agent in $LIST; do
  [[ -n "$(field "$agent" 2)" ]] || { say "Unknown agent: $agent (see --list)"; exit 1; }
done

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
FAILED=0
DONE=$'\n'

install_skill() {
  local parent="$1" dest="$1/anti-slop"
  [[ "$DONE" == *$'\n'"$dest"$'\n'* ]] && { say "  = $dest (already done)"; return; }
  DONE="$DONE$dest"$'\n'
  if [[ -e "$dest" || -L "$dest" ]]; then
    if [[ $FORCE -eq 1 ]]; then run rm -rf "$dest"
    elif [[ -L "$dest" ]]; then say "  = $dest (symlink; follows its source)"; return
    else
      local have; have="$(skill_version "$dest/SKILL.md")"
      if [[ -z "$have" ]]; then say "  skip $dest (exists, not a recognizable anti-slop copy; use --force to overwrite)"; return; fi
      if [[ "$have" == "$OUR_VERSION" ]]; then say "  = $dest (v$have, up to date)"; return; fi
      if ver_gt "$have" "$OUR_VERSION"; then say "  skip $dest (v$have is newer than v$OUR_VERSION; not downgrading, --force to replace)"; return; fi
      say "  update $dest: v$have → v$OUR_VERSION"
      run rm -rf "$dest"
    fi
  fi
  run mkdir -p "$parent"
  if [[ "$MODE" == "link" ]]; then run ln -s "$SRC" "$dest"; else run cp -R "$SRC" "$dest"; fi
  say "  ✔ $dest"
}

# A project install next to a user-wide copy of another version: the agent may list the user-wide one
# (seen live in Google Antigravity: 3.1.0 in ~/.gemini/config/skills was listed, the project's 3.4.0 was not).
warn_user_copy() { # user-wide-skills-dir agent-name agent-id
  [[ -n "$1" && -f "$1/anti-slop/SKILL.md" ]] || return 0
  local have; have="$(skill_version "$1/anti-slop/SKILL.md")"
  [[ -z "$have" || "$have" == "$OUR_VERSION" ]] && return 0
  local how="older"; ver_gt "$have" "$OUR_VERSION" && how="newer"
  say "  warning: $1/anti-slop is v$have, $how than this project's v$OUR_VERSION. $2 may load the user-wide copy instead of the project one."
  if [[ "$how" == "older" ]]; then
    say "    Update it with: bash install.sh --agent $3 --global (or remove it), then start a new session."
  fi
}

build_block() { # begin-line-suffix → block file path
  local version out="$WORK/block"
  version="$(sed -n 's/^ *"version": *"\([^"]*\)".*/\1/p' "$ROOT/package.json" | head -1)"
  { echo "$BEGIN_MARK v$version${1:+ $1} -->"; cat "$RULES_SRC"; echo "$END_MARK"; } >"$out"
  echo "$out"
}

write_rules() { # file
  local target="$1" real new="$WORK/new" block note=""
  real="$(real_path "$target")"
  [[ "$DONE" == *$'\n'"rules:$real"$'\n'* ]] && { say "  = $target (rules already done)"; return; }
  DONE="${DONE}rules:$real"$'\n'
  if [[ -d "$real" ]]; then say "  error: $target is a directory; rules not installed"; FAILED=1; return; fi
  if [[ -f "$real" ]] && ! markers_ok "$real"; then
    say "  error: $target has unbalanced Anti-Slop markers; fix them by hand. File left unchanged."; FAILED=1; return
  fi
  if [[ ! -e "$real" ]]; then
    note="$CREATED_NOTE"
  elif has_block "$real" && grep -F "$BEGIN_MARK" "$real" | grep -qF "$CREATED_NOTE"; then
    note="$CREATED_NOTE"
  fi
  block="$(build_block "$note")"
  if [[ -f "$real" ]] && grep -q $'\r$' "$real"; then sed 's/$/\r/' "$block" >"$block.crlf"; block="$block.crlf"; fi
  if has_block "$real" && [[ $FORCE -eq 0 ]]; then
    local have; have="$(block_version "$real")"
    if [[ -n "$have" ]] && ver_gt "$have" "$OUR_VERSION"; then
      say "  skip $target (rules block v$have is newer than v$OUR_VERSION; not downgrading, --force to replace)"; return
    fi
  fi
  if has_block "$real"; then
    awk -v b="$BEGIN_MARK" -v e="$END_MARK" -v blk="$block" '
      index($0,b)==1 { inb=1; if (!done) { while ((getline l < blk) > 0) print l; done=1 } next }
      inb { if (index($0,e)==1) inb=0; next }
      { print }' "$real" >"$new"
  elif non_blank "$real"; then
    { cat "$real"; [[ -z "$(tail -c1 "$real")" ]] || echo; echo; cat "$block"; } >"$new"
  else
    cat "$block" >"$new"
  fi
  if [[ -f "$real" ]] && cmp -s "$real" "$new"; then say "  = $target (rules up to date)"; return; fi
  if [[ $DRY -eq 1 ]]; then
    say "  [dry-run] would write $target"
    show_diff "$real" "$new"
    return
  fi
  mkdir -p "$(dirname "$real")"
  backup_once "$real"
  cat "$new" >"$real" # writes through symlinks and keeps the file mode
  say "  ✔ rules → $target"
}

install_rules() { # agent list base label
  local agent="$1" list="$2" base="$3" label="$4" mode target flag path
  mode="$(field "$agent" 8)"
  if [[ "$mode" != "block" || "$list" == "-" ]]; then
    say "  $label rules: manual. Paste GLOBAL_RULES.md into this agent's standing instructions."
    return
  fi
  target="$(resolve_rules "$list" "$base")"
  write_rules "$target"
  while IFS=$'\t' read -r flag path; do
    [[ "$path" == "$target" || ! -f "$path" ]] && continue
    [[ "$(real_path "$path")" == "$(real_path "$target")" ]] && continue
    if has_block "$path"; then
      say "  warning: $path also holds the Anti-Slop block. If this agent reads both files the rules load twice; remove one."
    elif non_blank "$path"; then
      say "  note: $path also exists; the block went into $target only."
    fi
  done < <(candidates "$list" "$base")
}

local_extras() {
  case "$1" in
    cursor)   copy_rule "$ADAPTERS/cursor/anti-slop.mdc" "$PROJECT/.cursor/rules/anti-slop.mdc" ;;
    windsurf) copy_rule "$ADAPTERS/windsurf/anti-slop.md" "$PROJECT/.windsurf/rules/anti-slop.md" ;;
    copilot)  say "  tip: if your Copilot doesn't load skills, add adapters/copilot/copilot-instructions.snippet.md to .github/copilot-instructions.md" ;;
  esac
}
copy_rule() { # src dest
  run mkdir -p "$(dirname "$2")"
  if [[ -e "$2" && $FORCE -eq 0 ]]; then say "  skip $2 (exists)"; else run cp "$1" "$2"; say "  ✔ $2"; fi
}

install_commands() { # agent scope skill-dir
  local flags=()
  [[ $DRY -eq 1 ]] && flags+=(--dry-run)
  [[ $FORCE -eq 1 ]] && flags+=(--force)
  node "$ROOT/tools/adapters.mjs" commands --agent "$1" --scope "$2" --project "$PROJECT" --skill-dir "$3" "${flags[@]}" || FAILED=1
}
install_hooks() {
  local flags=()
  [[ $DRY -eq 1 ]] && flags+=(--dry-run)
  node "$ROOT/tools/adapters.mjs" hooks --project "$PROJECT" --skill-dir "$1" "${flags[@]}" || FAILED=1
}

what=""
[[ $WANT_SKILL -eq 1 ]] && what="skill"
[[ $WANT_RULES -eq 1 ]] && what="${what:+$what+}rules"
[[ $WANT_COMMANDS -eq 1 ]] && what="${what:+$what+}commands"
[[ $WANT_HOOKS -eq 1 ]] && what="${what:+$what+}hooks"
say "anti-slop → agents:$( [[ "$LIST" == " "* ]] || echo ' ')$LIST · scope: $SCOPE · install: $what · mode: $MODE$([[ $DRY -eq 1 ]] && echo ' · dry-run')"
for agent in $LIST; do
  g="$(expand "$(field "$agent" 3)")"; l="$(field "$agent" 4)"
  grules="$(field "$agent" 6)"; lrules="$(field "$agent" 7)"
  say "$(field "$agent" 2)"
  if [[ "$SCOPE" == "global" || "$SCOPE" == "both" ]]; then
    if [[ $WANT_SKILL -eq 1 ]]; then
      if [[ -n "$g" ]]; then install_skill "$g"; else say "  (no user-wide skills folder; use --local)"; fi
    fi
    if [[ $WANT_RULES -eq 1 ]]; then
      if [[ $NO_GLOBAL_RULES -eq 1 ]]; then say "  user-level rules skipped (--no-global-rules)"
      else install_rules "$agent" "$grules" "" "user-level"; fi
    fi
    [[ $WANT_COMMANDS -eq 1 ]] && install_commands "$agent" global "${g:-$PROJECT/$l}/anti-slop"
    [[ $WANT_HOOKS -eq 1 && "$agent" == "claude" ]] && say "  hooks: project-level only (use --local); for ~/.claude/settings.json run: node tools/adapters.mjs hooks --global"
  fi
  if [[ "$SCOPE" == "local" || "$SCOPE" == "both" ]]; then
    if [[ $WANT_SKILL -eq 1 ]]; then
      [[ "$l" != "-" ]] && install_skill "$PROJECT/$l"
      local_extras "$agent"
      [[ "$SCOPE" == "local" && "$l" != "-" ]] && warn_user_copy "$g" "$(field "$agent" 2)" "$agent"
    fi
    if [[ $WANT_RULES -eq 1 ]]; then
      install_rules "$agent" "$lrules" "$PROJECT" "project"
      if [[ "$grules" != "-" ]]; then
        user_file="$(resolve_rules "$grules" "")"
        has_block "$user_file" && say "  note: $user_file already holds the rules; in this project the agent reads them twice."
      fi
    fi
    [[ $WANT_COMMANDS -eq 1 && "$l" != "-" ]] && install_commands "$agent" local "$l/anti-slop"
    if [[ $WANT_HOOKS -eq 1 && "$agent" == "claude" ]]; then
      if [[ -f "$PROJECT/$l/anti-slop/SKILL.md" || $WANT_SKILL -eq 1 ]]; then install_hooks "\$CLAUDE_PROJECT_DIR/$l/anti-slop"
      else
        [[ -f "$(expand "$(field claude 3)")/anti-slop/SKILL.md" ]] || say "  note: anti-slop is not installed for Claude Code yet; the hook will print nothing until it is (add --skill)."
        install_hooks "$(expand "$(field claude 3)")/anti-slop"
      fi
    fi
  fi
done
say ""
if [[ $FAILED -ne 0 ]]; then say "Finished with errors (see above)."; exit 1; fi
say "Done. Start a new agent session so the changes are picked up."
[[ $WANT_SKILL -eq 1 ]] && say "Try: \"anti-slop lite: review src/components/Button.tsx\" or \"anti-slop deep audit of the dashboard\"."
exit 0
