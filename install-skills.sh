#!/usr/bin/env bash
set -euo pipefail
TARGET="$HOME/.agents/skills"
mkdir -p "$TARGET"
cp -r ./skills/* "$TARGET/"
echo "Installed all web-harness skills (web-harness, hallmark, motionsites-creative, reverse-engineer-ui) to $TARGET"
