#!/usr/bin/env bash
# ==============================================================================
# instalar_cannelia.sh
# Instalador inteligente e idempotente para o Cannelia Studio e dependências
# (ComfyUI, FFmpeg/FFprobe, Python 3, ferramentas base e checagem de GPU/CUDA).
#
# Só instala o que não for identificado como já instalado no sistema.
# Uso:
#   ./instalar_cannelia.sh
#   ./instalar_cannelia.sh --dry-run
#   ./instalar_cannelia.sh --repo https://github.com/SEU_USUARIO/cannelia-studio.git
#   ./instalar_cannelia.sh --skip-comfyui
# ==============================================================================

set -euo pipefail

# --- Configurações padrão ---
CANNELIA_DIR="${CANNELIA_DIR:-$HOME/Documentos/cannelia_studio}"
CANNELIA_REPO="${CANNELIA_REPO:-https://github.com/yuri-schmaltz/cannelia_studio.git}"
COMFYUI_DIR="${COMFYUI_DIR:-$HOME/ComfyUI}"
COMFYUI_REPO="https://github.com/comfyanonymous/ComfyUI.git"
ACESTEP_DIR="${ACESTEP_DIR:-$HOME/ACE-Step}"
ACESTEP_REPO="https://github.com/ace-step/ACE-Step.git"
STUDIO_PROJECTS_DIR="${STUDIO_PROJECTS_DIR:-$HOME/Videos/Studio}"

DRY_RUN=0
SKIP_COMFYUI=0
SKIP_ACESTEP=0
ASSUME_YES=0
COMFYUI_DIR_SET=0
ACESTEP_DIR_SET=0

# --- Cores ---
if [ -t 1 ]; then
  GREEN='\033[0;32m'
  YELLOW='\033[1;33m'
  RED='\033[0;31m'
  BLUE='\033[0;34m'
  NC='\033[0m'
else
  GREEN=''; YELLOW=''; RED=''; BLUE=''; NC=''
fi

log_info()  { printf "${BLUE}[INFO]${NC} %s\n" "$*"; }
log_ok()    { printf "${GREEN}[ OK ]${NC} %s\n" "$*"; }
log_warn()  { printf "${YELLOW}[WARN]${NC} %s\n" "$*"; }
log_err()   { printf "${RED}[ERRO]${NC} %s\n" "$*" >&2; }

run_cmd() {
  if [ "$DRY_RUN" -eq 1 ]; then
    printf "${YELLOW}[DRY-RUN]${NC} %s\n" "$*"
  else
    eval "$@"
  fi
}

usage() {
  cat <<EOF
Uso: $(basename "$0") [opções]

Opções:
  --repo URL        URL do repositório Git do Cannelia Studio
  --dir CAMINHO     Pasta de instalação do Cannelia Studio (padrão: $HOME/Documentos/cannelia_studio)
  --comfy-dir DIR   Pasta do ComfyUI (padrão: $HOME/ComfyUI)
  --acestep-dir DIR Pasta do ACE-Step (padrão: $HOME/ACE-Step)
  --skip-comfyui    Não verifica/instala o ComfyUI
  --skip-acestep    Não verifica/instala o ACE-Step
  -y, --yes         Aceita os caminhos padrão sem perguntar
  --dry-run         Apenas simula as ações sem instalar nada
  -h, --help        Exibe esta ajuda
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --repo)         CANNELIA_REPO="$2"; shift 2 ;;
    --dir)          CANNELIA_DIR="$2"; shift 2 ;;
    --comfy-dir)    COMFYUI_DIR="$2"; COMFYUI_DIR_SET=1; shift 2 ;;
    --acestep-dir)  ACESTEP_DIR="$2"; ACESTEP_DIR_SET=1; shift 2 ;;
    --skip-comfyui) SKIP_COMFYUI=1; shift ;;
    --skip-acestep) SKIP_ACESTEP=1; shift ;;
    -y|--yes)       ASSUME_YES=1; shift ;;
    --dry-run)      DRY_RUN=1; shift ;;
    -h|--help)      usage; exit 0 ;;
    *) log_err "Opção desconhecida: $1"; usage; exit 1 ;;
  esac
done

# --- Detecção do gerenciador de pacotes ---
detect_pkg_manager() {
  if command -v apt-get >/dev/null 2>&1; then
    PKG_MGR="apt"
  elif command -v dnf >/dev/null 2>&1; then
    PKG_MGR="dnf"
  elif command -v pacman >/dev/null 2>&1; then
    PKG_MGR="pacman"
  else
    PKG_MGR="unknown"
  fi
}

install_system_pkg() {
  local pkg="$1"
  case "$PKG_MGR" in
    apt)
      if [ "${APT_UPDATED:-0}" -eq 0 ]; then
        run_cmd "sudo apt-get update -y"
        APT_UPDATED=1
      fi
      run_cmd "sudo apt-get install -y $pkg"
      ;;
    dnf)
      run_cmd "sudo dnf install -y $pkg"
      ;;
    pacman)
      run_cmd "sudo pacman -S --noconfirm --needed $pkg"
      ;;
    *)
      log_warn "Gerenciador de pacotes não suportado automaticamente. Instale manualmente: $pkg"
      ;;
  esac
}

ensure_cmd() {
  local cmd="$1"
  local pkg="${2:-$1}"
  if command -v "$cmd" >/dev/null 2>&1; then
    log_ok "$cmd já instalado ($(command -v "$cmd"))"
  else
    log_info "$cmd não encontrado. Instalando pacote: $pkg..."
    install_system_pkg "$pkg"
  fi
}

check_port() {
  local port="$1"
  if command -v ss >/dev/null 2>&1; then
    ss -tln 2>/dev/null | grep -q ":${port} "
  elif command -v lsof >/dev/null 2>&1; then
    lsof -iTCP:"${port}" -sTCP:LISTEN -t >/dev/null 2>&1
  else
    return 1
  fi
}

ask_dir() {
  local label="$1"
  local default_dir="$2"
  local reply=""
  if [ "$ASSUME_YES" -eq 1 ] || [ ! -t 0 ]; then
    echo "$default_dir"
    return 0
  fi
  read -r -p "Pasta para instalar/usar ${label} [${default_dir}]: " reply
  if [ -z "$reply" ]; then
    echo "$default_dir"
  else
    echo "${reply/#\~/$HOME}"
  fi
}

# ==============================================================================
# 1. Sistema e ferramentas base
# ==============================================================================
log_info "=== 1/6 Verificando sistema e ferramentas base ==="
detect_pkg_manager
log_info "Gerenciador de pacotes detectado: $PKG_MGR"

ensure_cmd git git
ensure_cmd curl curl
ensure_cmd wget wget
ensure_cmd jq jq
ensure_cmd unzip unzip
ensure_cmd ffmpeg ffmpeg
ensure_cmd ffprobe ffmpeg

if [ "$PKG_MGR" = "apt" ]; then
  ensure_cmd gcc build-essential
  ensure_cmd python3 python3
  if ! python3 -m venv --help >/dev/null 2>&1; then
    log_info "Módulo python3-venv não encontrado. Instalando..."
    install_system_pkg "python3-venv"
  else
    log_ok "python3-venv disponível"
  fi
  if ! python3 -m pip --version >/dev/null 2>&1; then
    log_info "pip não encontrado. Instalando python3-pip..."
    install_system_pkg "python3-pip"
  else
    log_ok "pip disponível ($(python3 -m pip --version | awk '{print $2}'))"
  fi
else
  ensure_cmd gcc gcc
  ensure_cmd python3 python3
fi

ensure_cmd node nodejs
ensure_cmd npm npm

# ==============================================================================
# 2. Verificação de GPU / NVIDIA CUDA
# ==============================================================================
log_info "=== 2/6 Verificando GPU ==="
if command -v nvidia-smi >/dev/null 2>&1; then
  GPU_INFO=$(nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv,noheader | head -n 1 || true)
  log_ok "GPU NVIDIA detectada: $GPU_INFO"
else
  log_warn "nvidia-smi não encontrado. Se tiver GPU NVIDIA, instale os drivers proprietários/CUDA."
fi

# ==============================================================================
# 3. Pasta padrão de projetos do Studio
# ==============================================================================
log_info "=== 3/6 Verificando pasta de projetos ==="
if [ -d "$STUDIO_PROJECTS_DIR" ]; then
  log_ok "Pasta de projetos já existe: $STUDIO_PROJECTS_DIR"
else
  log_info "Criando pasta de projetos: $STUDIO_PROJECTS_DIR"
  run_cmd "mkdir -p \"$STUDIO_PROJECTS_DIR\""
fi

# ==============================================================================
# 4. Cannelia Studio
# ==============================================================================
log_info "=== 4/6 Verificando Cannelia Studio ==="
if check_port 8787; then
  log_ok "Cannelia Studio já está em execução na porta 8787 (http://127.0.0.1:8787)"
fi

FOUND_CANNELIA=""
for candidate in "$CANNELIA_DIR" "$HOME/CanneliaStudio" "$HOME/cannelia" "$HOME/Studio/cannelia-studio"; do
  if [ -d "$candidate" ]; then
    FOUND_CANNELIA="$candidate"
    break
  fi
done

if [ -n "$FOUND_CANNELIA" ]; then
  log_ok "Cannelia Studio encontrado em: $FOUND_CANNELIA"
  CANNELIA_DIR="$FOUND_CANNELIA"
elif [ -n "$CANNELIA_REPO" ]; then
  log_info "Clonando Cannelia Studio de $CANNELIA_REPO para $CANNELIA_DIR..."
  run_cmd "git clone \"$CANNELIA_REPO\" \"$CANNELIA_DIR\""
else
  log_warn "Cannelia Studio não encontrado no disco e nenhuma URL --repo foi informada."
  log_warn "Para instalar automaticamente, rode: ./instalar_cannelia.sh --repo <URL_DO_REPOSITORIO>"
fi

if [ -d "$CANNELIA_DIR" ] && [ -f "$CANNELIA_DIR/requirements.txt" ]; then
  if [ ! -d "$CANNELIA_DIR/.venv" ]; then
    log_info "Criando ambiente virtual Python em $CANNELIA_DIR/.venv..."
    run_cmd "python3 -m venv \"$CANNELIA_DIR/.venv\""
  else
    log_ok "Ambiente virtual já existe em $CANNELIA_DIR/.venv"
  fi
  log_info "Instalando dependências Python do Cannelia Studio..."
  run_cmd "\"$CANNELIA_DIR/.venv/bin/pip\" install --upgrade pip -q"
  run_cmd "\"$CANNELIA_DIR/.venv/bin/pip\" install -r \"$CANNELIA_DIR/requirements.txt\""
fi

# ==============================================================================
# 5. ComfyUI (opcional / acessório)
# ==============================================================================
log_info "=== 5/7 Verificando ComfyUI ==="
if [ "$SKIP_COMFYUI" -eq 1 ]; then
  log_info "Verificação do ComfyUI pulada (--skip-comfyui)."
else
  if check_port 8188; then
    log_ok "ComfyUI já está em execução na porta 8188"
  fi

  if [ "$COMFYUI_DIR_SET" -eq 0 ] && [ ! -d "$COMFYUI_DIR" ]; then
    COMFYUI_DIR="$(ask_dir "ComfyUI" "$COMFYUI_DIR")"
  fi

  if [ -d "$COMFYUI_DIR" ]; then
    log_ok "ComfyUI encontrado em: $COMFYUI_DIR"
  else
    log_info "ComfyUI não encontrado em $COMFYUI_DIR. Clonando..."
    run_cmd "git clone \"$COMFYUI_REPO\" \"$COMFYUI_DIR\""
  fi

  if [ -d "$COMFYUI_DIR" ] && [ -f "$COMFYUI_DIR/requirements.txt" ]; then
    if [ ! -d "$COMFYUI_DIR/.venv" ]; then
      log_info "Criando ambiente virtual Python para o ComfyUI..."
      run_cmd "python3 -m venv \"$COMFYUI_DIR/.venv\""
    else
      log_ok "Ambiente virtual do ComfyUI já existe em $COMFYUI_DIR/.venv"
    fi
    if [ "$DRY_RUN" -eq 0 ] && "$COMFYUI_DIR/.venv/bin/python" -c "import torch" >/dev/null 2>&1; then
      log_ok "PyTorch já instalado no ambiente do ComfyUI"
    else
      log_info "Instalando dependências do ComfyUI (pode levar alguns minutos)..."
      run_cmd "\"$COMFYUI_DIR/.venv/bin/pip\" install --upgrade pip -q"
      run_cmd "\"$COMFYUI_DIR/.venv/bin/pip\" install -r \"$COMFYUI_DIR/requirements.txt\""
    fi
  fi
fi

# ==============================================================================
# 6. ACE-Step (música / trilha sonora, opcional)
# ==============================================================================
log_info "=== 6/7 Verificando ACE-Step ==="
if [ "$SKIP_ACESTEP" -eq 1 ]; then
  log_info "Verificação do ACE-Step pulada (--skip-acestep)."
else
  FOUND_ACESTEP=""
  for candidate in "$ACESTEP_DIR" "$HOME/ace-step" "$HOME/ACE-Step-1.5" "$HOME/pinokio/api/ace-step.git"; do
    if [ -d "$candidate" ]; then
      FOUND_ACESTEP="$candidate"
      break
    fi
  done

  if [ -n "$FOUND_ACESTEP" ]; then
    log_ok "ACE-Step encontrado em: $FOUND_ACESTEP"
    ACESTEP_DIR="$FOUND_ACESTEP"
  else
    if [ "$ACESTEP_DIR_SET" -eq 0 ]; then
      ACESTEP_DIR="$(ask_dir "ACE-Step" "$ACESTEP_DIR")"
    fi
    if [ -d "$ACESTEP_DIR" ]; then
      log_ok "ACE-Step encontrado em: $ACESTEP_DIR"
    else
      log_info "ACE-Step não encontrado. Clonando em $ACESTEP_DIR..."
      run_cmd "git clone \"$ACESTEP_REPO\" \"$ACESTEP_DIR\""
    fi
  fi

  if [ -d "$ACESTEP_DIR" ] && [ -f "$ACESTEP_DIR/requirements.txt" ]; then
    if [ ! -d "$ACESTEP_DIR/.venv" ]; then
      log_info "Criando ambiente virtual Python para o ACE-Step..."
      run_cmd "python3 -m venv \"$ACESTEP_DIR/.venv\""
    else
      log_ok "Ambiente virtual do ACE-Step já existe em $ACESTEP_DIR/.venv"
    fi
    if [ "$DRY_RUN" -eq 0 ] && "$ACESTEP_DIR/.venv/bin/python" -c "import torch" >/dev/null 2>&1; then
      log_ok "PyTorch já instalado no ambiente do ACE-Step"
    else
      log_info "Instalando dependências do ACE-Step..."
      run_cmd "\"$ACESTEP_DIR/.venv/bin/pip\" install --upgrade pip -q"
      run_cmd "\"$ACESTEP_DIR/.venv/bin/pip\" install -r \"$ACESTEP_DIR/requirements.txt\""
    fi
  fi
fi

# ==============================================================================
# 7. Resumo
# ==============================================================================
log_info "=== 7/7 Resumo ==="
echo "  Python:    $(python3 --version 2>/dev/null || echo 'não encontrado')"
echo "  FFmpeg:    $(ffmpeg -version 2>/dev/null | head -n 1 || echo 'não encontrado')"
echo "  Node.js:   $(node --version 2>/dev/null || echo 'não encontrado')"
echo "  Projetos:  $STUDIO_PROJECTS_DIR"
echo "  Cannelia:  $([ -d "$CANNELIA_DIR" ] && echo "$CANNELIA_DIR" || echo 'pendente (--repo URL)')"
echo "  ComfyUI:   $([ "$SKIP_COMFYUI" -eq 1 ] && echo 'pulado' || ([ -d "$COMFYUI_DIR" ] && echo "$COMFYUI_DIR" || echo 'pendente'))"
echo "  ACE-Step:  $([ "$SKIP_ACESTEP" -eq 1 ] && echo 'pulado' || ([ -d "$ACESTEP_DIR" ] && echo "$ACESTEP_DIR" || echo 'pendente'))"
echo ""
log_ok "Concluído!"
