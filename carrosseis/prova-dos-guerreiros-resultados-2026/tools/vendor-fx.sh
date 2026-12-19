#!/usr/bin/env bash
# Copia o kit Picorelli Motion FX v1.2 do Digital Studio (privado) para vendor/ (fora do git) e confere o sha256
# contra o registro-efeitos.json. Uso: tools/vendor-fx.sh /caminho/picorelli-digital-studio
set -euo pipefail
STUDIO="${1:?caminho do picorelli-digital-studio}"
DIR="$STUDIO/04-creative-lab/picorelli-motion-fx"
ESPERADO=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['sha256_biblioteca'])" "$DIR/registro-efeitos.json")
cd "$(dirname "$0")/.."
mkdir -p vendor
cp "$DIR/picorelli-motion-fx-v1.2.js" vendor/
REAL=$(sha256sum vendor/picorelli-motion-fx-v1.2.js | cut -d' ' -f1)
[ "$REAL" = "$ESPERADO" ] || { echo "sha256 diverge do registro: $REAL"; exit 1; }
echo "kit v1.2 conferido: $REAL"
