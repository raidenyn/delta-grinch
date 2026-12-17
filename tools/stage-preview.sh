#!/usr/bin/env bash
# Builds dist/ and prints the publish_files JSON list for the Claude preview artifact.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist && npm run build >/dev/null
rm -rf dist/assets/audio/sfx/alt
cd dist
find . -type f | sed 's#^\./##' | python3 -c "import sys,json,os;print(json.dumps([{'as':l.strip(),'path':os.path.abspath(l.strip())} for l in sys.stdin]))"
