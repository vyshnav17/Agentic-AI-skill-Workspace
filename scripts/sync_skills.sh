#!/usr/bin/env bash
# Syncs all 47 skills from .agents/skills/ into .claude/skills/ and .cursor/skills/
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE="$REPO_ROOT/.agents/skills"

if [ ! -d "$SOURCE" ]; then
  echo "Source skills directory not found: $SOURCE" >&2
  exit 1
fi

for TARGET in "$REPO_ROOT/.claude/skills" "$REPO_ROOT/.cursor/skills"; do
  mkdir -p "$TARGET"
  for SKILL_DIR in "$SOURCE"/*/; do
    SKILL_NAME="$(basename "$SKILL_DIR")"
    if [ ! -e "$TARGET/$SKILL_NAME" ]; then
      cp -R "$SKILL_DIR" "$TARGET/$SKILL_NAME"
      echo "  [+] Synced $SKILL_NAME -> $TARGET"
    fi
  done
done

echo "Done! All skills synced across .agents/skills, .claude/skills, and .cursor/skills."
