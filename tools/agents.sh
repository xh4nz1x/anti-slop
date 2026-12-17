# Shared by install.sh and uninstall.sh (sourced, not run). Needs ROOT set.
TABLE="$ROOT/agents.tsv"
CFG="${XDG_CONFIG_HOME:-$HOME/.config}"
BEGIN_MARK='<!-- BEGIN ANTI-SLOP GLOBAL RULES'
END_MARK='<!-- END ANTI-SLOP GLOBAL RULES -->'
CREATED_NOTE='(file created by installer)'

say() { echo "$@" >&2; }
ver_gt() { [[ "$1" != "$2" && "$(printf '%s\n%s\n' "$1" "$2" | sort -V | tail -1)" == "$1" ]]; } # a > b
skill_version() { [[ -f "$1" ]] && grep -q '^name: anti-slop$' "$1" && sed -n 's/^ *version: *"\{0,1\}\([0-9][0-9.]*\)"\{0,1\}.*/\1/p' "$1" | head -1; return 0; }
block_version() { grep -F "$BEGIN_MARK" "$1" | head -1 | sed -n 's/.* v\([0-9][0-9.]*\).*/\1/p'; }

expand() { # expand placeholders from agents.tsv
  local p="$1"
  [[ "$p" == "-" ]] && { echo ""; return; }
  p="${p//\{cfg\}/$CFG}"
  p="${p//\{codex\}/${CODEX_HOME:-$HOME/.codex}}"
  p="${p//\{dsh\}/${DSH_HOME:-$HOME/.dsh}}"
  p="${p//\{hermes\}/${HERMES_HOME:-$HOME/.hermes}}"
  [[ "$p" == "~"* ]] && p="$HOME${p:1}"
  echo "$p"
}
rows() { grep -v '^#' "$TABLE" | grep -v '^[[:space:]]*$'; }
field() { rows | awk -F'\t' -v id="$1" -v n="$2" '$1==id {print $n}'; }

real_path() { if [[ -e "$1" || -L "$1" ]]; then readlink -f "$1" 2>/dev/null || echo "$1"; else echo "$1"; fi; }
has_block() { [[ -f "$1" ]] && awk -v b="$BEGIN_MARK" 'index($0,b)==1 {f=1} END {exit !f}' "$1"; }
non_blank() { [[ -f "$1" ]] && grep -q '[^[:space:]]' "$1"; }
markers_ok() { # every BEGIN has a following END, no nesting, no stray END
  awk -v b="$BEGIN_MARK" -v e="$END_MARK" '
    index($0,b)==1 { if (inb) bad=1; inb=1; next }
    index($0,e)==1 { if (!inb) bad=1; inb=0 }
    END { exit (bad || inb) }' "$1"
}

candidates() { # list base → one "flag<TAB>path" line per candidate; flag is ! or .
  local list="$1" base="$2" c flag parts
  [[ "$list" == "-" || -z "$list" ]] && return 0
  IFS=',' read -ra parts <<<"$list"
  for c in "${parts[@]}"; do
    flag="."
    [[ "$c" == "!"* ]] && { flag="!"; c="${c:1}"; }
    c="$(expand "$c")"
    [[ -n "$base" ]] && c="$base/$c"
    printf '%s\t%s\n' "$flag" "$c"
  done
}

resolve_rules() { # list base → the one file that should carry the block
  local all flag path holder="" existing="" first=""
  all="$(candidates "$1" "$2")"
  [[ -z "$all" ]] && return 0
  while IFS=$'\t' read -r flag path; do
    if [[ "$flag" == "!" ]]; then
      non_blank "$path" && { echo "$path"; return; }
      continue
    fi
    [[ -z "$first" ]] && first="$path"
    [[ -z "$holder" ]] && has_block "$path" && holder="$path"
    [[ -z "$existing" && -f "$path" ]] && existing="$path"
  done <<<"$all"
  local pick="${holder:-${existing:-$first}}"
  # A file that imports AGENTS.md from the same folder: write there, so the text is not loaded twice.
  if [[ -f "$pick" ]] && ! has_block "$pick" && grep -Eq '^@(\./)?AGENTS\.md[[:space:]]*$' "$pick" && [[ -f "$(dirname "$pick")/AGENTS.md" ]]; then
    pick="$(dirname "$pick")/AGENTS.md"
  fi
  echo "$pick"
}

backup_once() { # copy file to file.anti-slop.bak before the first change, unless it holds nothing but our block
  local f="$1" bak="$1.anti-slop.bak"
  [[ -f "$f" && ! -e "$bak" ]] || return 0
  [[ -n "$(strip_block "$f" | tr -d '[:space:]')" ]] || return 0
  cp -p "$f" "$bak"
  say "    backup: $bak"
}
strip_block() { # file → contents without the block and without the blank line the installer put before it
  awk -v b="$BEGIN_MARK" -v e="$END_MARK" '
    function flush() { if (held) { print blank; held=0 } }
    index($0,b)==1 { inb=1; held=0; next }
    inb { if (index($0,e)==1) inb=0; next }
    /^\r?$/ { flush(); blank=$0; held=1; next }
    { flush(); print }
    END { flush() }' "$1"
}
show_diff() { # target new
  local old="$1"
  [[ -f "$old" ]] || old=/dev/null
  diff -u -L "$1 (current)" -L "$1 (new)" "$old" "$2" >&2 || true
}
