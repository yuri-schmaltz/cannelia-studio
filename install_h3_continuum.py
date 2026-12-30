from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / 'studio'))
from lib.runtime_paths import paths

COMFY = paths()['COMFYUI_DIR']
CUSTOM = COMFY / 'custom_nodes'
REVISION = '308653cff108061a94381cef446fef985384b214'

def run(*args):
    subprocess.run(args, check=True)

def main():
    destination = CUSTOM / 'ComfyUI-H3-Continuum'
    if not (destination / '.git').is_dir():
        if destination.exists():
            raise RuntimeError(f'Continuum destination exists and is not a Git checkout: {destination}')
        run('git', 'clone', '--no-checkout', 'https://github.com/ukr8b3g-cmyk/ComfyUI-H3-Continuum.git', str(destination))
    run('git', '-C', str(destination), 'fetch', '--depth=1', 'origin', REVISION)
    run('git', '-C', str(destination), 'checkout', '--detach', REVISION)
    source = ROOT / 'studio/comfy_nodes/h3_studio_flow_states'
    target = CUSTOM / 'h3_studio_flow_states'
    if target.exists():
        shutil.rmtree(target)
    shutil.copytree(source, target)

if __name__ == '__main__':
    main()
