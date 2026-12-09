#!/bin/bash
# Empacota cena3d.src.js + three.js (0.170.0) num único script local (sem CDN).
# Precisa de: npm i three@0.170.0 esbuild (numa pasta de trabalho fora do repo) → B=<pasta>
set -e
B=${B:-/tmp/b3d}
cd "$(dirname "$0")"
NODE_PATH=$B/node_modules "$B/node_modules/.bin/esbuild" cena3d.src.js --bundle --format=iife --minify --legal-comments=none \
  --outfile=cena3d.js --log-level=warning
