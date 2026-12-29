#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$ROOT_DIR/app"
COMFY_DIR="$APP_DIR/ComfyUI"
MODELS_DIR="$APP_DIR/models"
PORT="${COMFY_PORT:-8787}"

mkdir -p "$APP_DIR" "$MODELS_DIR"

if [ ! -d "$COMFY_DIR/.git" ]; then
  echo "[1/4] Cloning ComfyUI into $COMFY_DIR ..."
  git clone https://github.com/comfyanonymous/ComfyUI.git "$COMFY_DIR"
else
  echo "[1/4] ComfyUI already cloned at $COMFY_DIR (updating) ..."
  git -C "$COMFY_DIR" pull --ff-only || true
fi

if [ ! -d "$COMFY_DIR/.venv" ]; then
  echo "[2/4] Creating Python virtual environment ..."
  python3 -m venv "$COMFY_DIR/.venv"
fi

echo "[3/4] Installing ComfyUI dependencies ..."
"$COMFY_DIR/.venv/bin/pip" install --upgrade pip
"$COMFY_DIR/.venv/bin/pip" install -r "$COMFY_DIR/requirements.txt"

echo "[4/4] Linking Studio models directory ($MODELS_DIR -> $COMFY_DIR/models) ..."
if [ -d "$COMFY_DIR/models" ] && [ ! -L "$COMFY_DIR/models" ]; then
  mv "$COMFY_DIR/models" "$COMFY_DIR/models.orig.$(date +%s)"
fi
ln -sfn "$MODELS_DIR" "$COMFY_DIR/models"

echo ""
echo "Done! ComfyUI is installed and linked to this project (no Pinokio required)."
echo "To start ComfyUI on port $PORT:"
echo "  $COMFY_DIR/.venv/bin/python $COMFY_DIR/main.py --listen 127.0.0.1 --port $PORT"
