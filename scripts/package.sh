#!/bin/sh
# Builds dist/scootbar.xpi from the extension/ folder.
set -eu
cd "$(dirname "$0")/.."
mkdir -p dist
python3 - <<'PY'
import os, zipfile
with zipfile.ZipFile(os.path.join('dist', 'scootbar.xpi'), 'w', zipfile.ZIP_DEFLATED) as archive:
    for root, _, files in os.walk('extension'):
        for name in sorted(files):
            path = os.path.join(root, name)
            archive.write(path, os.path.relpath(path, 'extension'))
PY
echo "built dist/scootbar.xpi"
