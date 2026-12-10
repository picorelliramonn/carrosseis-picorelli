#!/bin/bash
# Empacota joelho3d.src.js + three.js 0.170.0 num único script local (sem CDN).
# Pré-requisito numa pasta fora do repo: npm i three@0.170.0 esbuild  →  B=<pasta> ./build.sh
set -e
B=${B:-/tmp/b3d}
cd "$(dirname "$0")"
NODE_PATH=$B/node_modules "$B/node_modules/.bin/esbuild" joelho3d.src.js --bundle --format=iife --minify --legal-comments=none \
  --outfile=joelho3d.js --log-level=warning
