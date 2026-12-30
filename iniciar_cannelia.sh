#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
unset PYTHONHOME VIRTUAL_ENV
export PYTHONPATH="$PWD:$PWD/studio" PYTHONNOUSERSITE=1
[[ -x .venv/bin/python ]] || { echo "Execute ./instalar_cannelia.sh primeiro." >&2; exit 1; }
case "${1:-}" in
  --studio-only) unset CANNELIA_START_COMFY ;;
  "") export CANNELIA_START_COMFY=1 ;;
  *) echo "Uso: ./iniciar_cannelia.sh [--studio-only]" >&2; exit 2 ;;
esac
exec .venv/bin/python studio/server.py
