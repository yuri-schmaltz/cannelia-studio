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
studio_set=0; comfy_set=0; ace_set=0
[[ -z ${CANNELIA_DIR:-} ]] || studio_set=1
[[ -z ${COMFYUI_DIR:-} ]] || comfy_set=1
[[ -z ${ACESTEP_DIR:-} ]] || ace_set=1
unset PYTHONHOME PYTHONPATH VIRTUAL_ENV
export PYTHONNOUSERSITE=1 PIP_DISABLE_PIP_VERSION_CHECK=1

here=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
if [[ -f $here/studio/server.py && $studio_set == 0 ]]; then
  CANNELIA_DIR=$here
  studio_set=1
fi
projects_set=${STUDIO_PROJECTS_DIR:-}
CANNELIA_DIR="${CANNELIA_DIR:-$HOME/Documentos/cannelia-studio}"
CANNELIA_REPO="${CANNELIA_REPO:-https://github.com/yuri-schmaltz/cannelia-studio.git}"
COMFYUI_DIR="${COMFYUI_DIR:-$HOME/Aplicativos/ComfyUI}"
COMFYUI_REPO="https://github.com/comfyanonymous/ComfyUI.git"
ACESTEP_DIR="${ACESTEP_DIR:-$HOME/Aplicativos/ACE-Step}"
ACESTEP_REPO="https://github.com/ace-step/ACE-Step.git"
STUDIO_PROJECTS_DIR="${STUDIO_PROJECTS_DIR:-$HOME/Videos/Studio}"

DRY_RUN=0
SKIP_COMFYUI=0
SKIP_ACESTEP=0
ASSUME_YES=0
COMFYUI_DIR_SET=$comfy_set
ACESTEP_DIR_SET=$ace_set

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
    "$@"
  fi
}

usage() {
  cat <<EOF
Uso: $(basename "$0") [opções]

Opções:
  --projects-dir DIR Pasta de projetos e exportações
  --repo URL        URL do repositório Git do Cannelia Studio
  --dir CAMINHO     Pasta de instalação do Cannelia Studio (padrão: $HOME/Documentos/cannelia-studio)
  --comfy-dir DIR   Pasta do ComfyUI (padrão: $HOME/Aplicativos/ComfyUI)
  --acestep-dir DIR Pasta do ACE-Step (padrão: $HOME/Aplicativos/ACE-Step)
  --skip-comfyui    Não verifica/instala o ComfyUI
  --skip-acestep    Não verifica/instala o ACE-Step
  -y, --yes         Aceita os caminhos padrão sem perguntar
  --dry-run         Apenas simula as ações sem instalar nada
  -h, --help        Exibe esta ajuda
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in --projects-dir|--repo|--dir|--comfy-dir|--acestep-dir) [[ -n ${2:-} && $2 != --* ]] || { log_err "Falta valor para $1"; exit 2; } ;; esac
  case "$1" in
    --projects-dir) STUDIO_PROJECTS_DIR=$2; projects_set=$2; shift 2 ;;
    --repo)         CANNELIA_REPO="$2"; shift 2 ;;
    --dir)          studio_set=1; CANNELIA_DIR="$2"; shift 2 ;;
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
        run_cmd sudo apt-get update -y
        APT_UPDATED=1
      fi
      run_cmd sudo apt-get install -y "$pkg"
      ;;
    dnf)
      run_cmd sudo dnf install -y "$pkg"
      ;;
    pacman)
      run_cmd sudo pacman -S --noconfirm --needed "$pkg"
      ;;
    *)
      log_err "Instale manualmente: $pkg"; exit 1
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
stage="Preparação"
trap 'rc=$?; if (( BASH_SUBSHELL == 0 )); then log_err "$stage interrompido na linha $LINENO (código $rc). Corrija o erro acima e repita o comando."; fi; exit "$rc"' ERR
set -E
fail() { log_err "$*"; exit 1; }
select_path() {
  local var=$1 explicit=$2 label=$3 candidate
  shift 3
  if (( ! explicit )); then
    for candidate in "$@" "${!var}"; do
      if [[ -d "$candidate" ]]; then
        printf -v "$var" '%s' "$candidate"
        return
      fi
    done
    if [[ $label != Cannelia ]] && (( ! DRY_RUN )); then
      printf -v "$var" '%s' "$(ask_dir "$label" "${!var}")"
    fi
  fi
}
helper="$CANNELIA_DIR/studio/lib/runtime_paths.py"
if [[ -f "$CANNELIA_DIR/config/paths.json" && -f $helper ]]; then
  if (( ! COMFYUI_DIR_SET )); then COMFYUI_DIR=$(python3 "$helper" COMFYUI_DIR); COMFYUI_DIR_SET=1; fi
  if (( ! ACESTEP_DIR_SET )); then ACESTEP_DIR=$(python3 "$helper" ACE_STEP_ROOT); ACESTEP_DIR_SET=1; fi
  if [[ -z $projects_set ]]; then STUDIO_PROJECTS_DIR=$(python3 "$helper" STUDIO_PROJECTS_DIR); fi
fi
if (( ! SKIP_COMFYUI )); then
  select_path COMFYUI_DIR "$COMFYUI_DIR_SET" ComfyUI "$COMFYUI_DIR" "$HOME/ComfyUI" "$HOME/Aplicativos/confyui" "$HOME/Aplicativos/ComfyUI" "$HOME/Aplicativos/comfyui"
fi
if (( ! SKIP_ACESTEP )); then
  select_path ACESTEP_DIR "$ACESTEP_DIR_SET" ACE-Step "$ACESTEP_DIR" "$HOME/Aplicativos/ace_step" "$HOME/ACE-Step" "$HOME/ace-step"
fi
for var in CANNELIA_DIR COMFYUI_DIR ACESTEP_DIR STUDIO_PROJECTS_DIR; do
  path=${!var}
  path=${path/#\~\//$HOME/}
  [[ -n $path ]] || fail "Caminho vazio para $var"
  printf -v "$var" '%s' "$(realpath -m -- "$path")"
done
if (( ! SKIP_ACESTEP )); then
  [[ $ACESTEP_DIR != "$CANNELIA_DIR" ]] || fail "Separe o ACE-Step do Studio."
  if (( ! SKIP_COMFYUI )); then
    [[ $ACESTEP_DIR != "$COMFYUI_DIR" ]] || fail "Separe o ACE-Step do ComfyUI."
  fi
fi
if (( ! SKIP_COMFYUI )); then
  [[ $COMFYUI_DIR != "$CANNELIA_DIR" ]] || fail "Separe o Studio do ComfyUI."
fi
stage="1/7 Ferramentas"
log_info "$stage"
detect_pkg_manager
for tool in git curl wget jq unzip ffmpeg; do ensure_cmd "$tool"; done
ensure_cmd ffprobe ffmpeg
ensure_cmd python3
ensure_cmd node nodejs
ensure_cmd npm
if [[ $PKG_MGR == apt ]]; then
  ensure_cmd gcc build-essential
  if ! python3 -c 'import venv, ensurepip' 2>/dev/null; then install_system_pkg python3-venv; fi
else
  ensure_cmd gcc
fi
stage="2/7 GPU"
log_info "$stage"
nvidia=0
if gpu=$(nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv,noheader 2>/dev/null) && [[ -n $gpu ]]; then
  nvidia=1
  log_ok "$gpu"
else
  log_warn "Sem GPU acessível pelo nvidia-smi. Verifique o driver se usar NVIDIA."
fi
stage="3/7 Projetos"
log_info "$stage"
run_cmd mkdir -p -- "$STUDIO_PROJECTS_DIR"

is310() { "$1" -I -c 'import sys; sys.exit(sys.version_info[:2] != (3,10))' 2>/dev/null; }
ace_python() {
  local helper="$HOME/.local/share/cannelia-uv" uvbin
  if is310 python3.10 && python3.10 -I -c 'import ensurepip, venv' 2>/dev/null; then
    interpreter=$(command -v python3.10)
    return
  fi
  uvbin=$(command -v uv || true)
  if [[ -z $uvbin ]]; then
    uvbin="$helper/bin/uv"
    if [[ ! -x $uvbin ]]; then
      python3 -m venv "$helper"
      "$helper/bin/python" -m pip install uv
    fi
  fi
  "$uvbin" python install 3.10 --no-bin
  interpreter=$("$uvbin" python find --system --managed-python 3.10)
  is310 "$interpreter" || fail "Python 3.10 indisponível."
}
cuda_pending=0
component() {
  local name=$1 dir=$2 repo=$3 envdir="$2/.venv" py="$2/.venv/bin/python"
  local interpreter=python3 backup
  local -a extra=()
  log_info "$stage — $dir"
  if [[ ! -d $dir ]] || [[ -z $(ls -A -- "$dir") ]]; then
    run_cmd git clone -- "$repo" "$dir"
  fi
  if (( DRY_RUN )); then
    if [[ $name == ACE-Step ]]; then
      log_info "Verificaria o Python 3.10 isolado e preservaria o ambiente incompatível."
    fi
    log_info "Verificaria dependências e ambiente em $dir."
    return
  fi
  local requirements=requirements.txt
  if [[ $name == Cannelia ]]; then
    requirements=studio/requirements.txt
    [[ -f $dir/studio/server.py ]] || fail "Studio ausente em $dir"
  elif [[ $name == ComfyUI ]]; then
    [[ -f $dir/main.py ]] || fail "ComfyUI ausente em $dir"
  fi
  [[ -f $dir/$requirements ]] || fail "$name sem $requirements em $dir"
  if command -v python3.12 >/dev/null; then interpreter=python3.12; fi
  if [[ $name == ACE-Step ]]; then
    [[ -d $dir/acestep ]] || fail "Pacote acestep ausente em $dir."
    if ! is310 "$py"; then
      ace_python
      if [[ -e $envdir || -L $envdir ]]; then
        [[ -f $envdir/pyvenv.cfg && ! -L $envdir ]] || fail "Confira manualmente $envdir antes de prosseguir."
        backup="$envdir.backup-$(date +%Y%m%d-%H%M%S)-$$"
        mv -T -- "$envdir" "$backup"
        log_ok "Ambiente anterior preservado em $backup"
      fi
    fi
    extra=(torchcodec)
    if [[ -f $dir/setup.py || -f $dir/pyproject.toml ]]; then extra+=(-e .); fi
  fi
  if [[ ! -x $py ]]; then
    [[ ! -L $envdir && ( ! -e $envdir || -f $envdir/pyvenv.cfg ) ]] || fail "Confira $envdir."
    "$interpreter" -m venv "$envdir"
  fi
  "$py" -I -c 'import sys; print(sys.version); assert sys.prefix != sys.base_prefix'
  if [[ $name == ACE-Step ]]; then is310 "$py" || fail "Versão incorreta no ACE-Step."; fi
  if ! "$py" -m pip --version; then "$py" -m ensurepip; fi
  if [[ $name == Cannelia ]] && ! "$py" -c 'import torch, torchaudio' 2>/dev/null; then
    "$py" -m pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
  fi
  (cd "$dir" && "$py" -m pip install -r "$requirements" "${extra[@]}")
  "$py" -m pip check
  if [[ $name == ACE-Step ]]; then
    (cd "$dir" && "$py" - <<'PYTHON'
from tempfile import TemporaryDirectory
from pathlib import Path
import torch
import torchaudio
from acestep.pipeline_ace_step import ACEStepPipeline

with TemporaryDirectory() as folder:
    wav = Path(folder) / "check.wav"
    torchaudio.save(str(wav), torch.zeros(2, 4800), 48000)
    if wav.stat().st_size <= 44:
        raise RuntimeError("Falha ao exportar WAV com o ACE-Step")
PYTHON
    )
  fi
  if [[ $name != Cannelia ]]; then
    "$py" -c 'import torch; print("PyTorch", torch.__version__, "CUDA do pacote", torch.version.cuda)'
    if ! "$py" -c 'import torch,sys
if not torch.cuda.is_available(): sys.exit(1)
print(torch.cuda.get_device_name(0), torch.ones(1, device="cuda").item())'; then
      log_warn "$name sem teste CUDA bem-sucedido. Verifique driver e distribuição do PyTorch."
      if (( nvidia )); then cuda_pending=1; fi
    fi
  fi
  log_ok "$name — dependências verificadas."
}
stage="4/7 Cannelia"
if check_port 8787; then log_warn "Porta 8787 em uso."; fi
component Cannelia "$CANNELIA_DIR" "$CANNELIA_REPO"
stage="5/7 ComfyUI"
if (( ! SKIP_COMFYUI )); then
  if check_port 8188; then log_warn "Porta 8188 em uso."; fi
  component ComfyUI "$COMFYUI_DIR" "$COMFYUI_REPO"
fi
stage="6/7 ACE-Step"
if (( ! SKIP_ACESTEP )); then component ACE-Step "$ACESTEP_DIR" "$ACESTEP_REPO"; fi
log_info "7/7 Projetos em $STUDIO_PROJECTS_DIR"
if (( DRY_RUN )); then log_ok "Simulação encerrada sem instalar."; exit 0; fi
COMFYUI_DIR="$COMFYUI_DIR" ACE_STEP_ROOT="$ACESTEP_DIR" STUDIO_PROJECTS_DIR="$STUDIO_PROJECTS_DIR" \
  "$CANNELIA_DIR/.venv/bin/python" "$CANNELIA_DIR/studio/lib/runtime_paths.py" save
if (( ! SKIP_COMFYUI )); then
  "$CANNELIA_DIR/.venv/bin/python" "$CANNELIA_DIR/install_h3_continuum.py"
fi
log_ok "Configuração salva em $CANNELIA_DIR/config/paths.json"
if (( cuda_pending )); then log_err "CUDA pendente em pelo menos um ambiente."; exit 3; fi
log_ok "Verificações concluídas. Modelos e inicialização dos serviços ficam separados."
