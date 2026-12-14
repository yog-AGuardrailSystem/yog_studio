from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]
ENGINE_PATH = REPO_ROOT / "engine" / "yog_ref.py"     # the engine team's reference interpreter (YOG 1.0.0)
# The engine is Apache-2.0: any copy Studio hands out (patched-agent zip, pack) carries its LICENSE and NOTICE.
ENGINE_LICENSE_FILES = {"YOG-LICENSE.txt": REPO_ROOT / "engine" / "LICENSE",
                        "YOG-NOTICE.txt": REPO_ROOT / "engine" / "NOTICE"}
EXAMPLES_DIR = REPO_ROOT / "examples"
DATA_DIR = REPO_ROOT / "backend" / "data"
