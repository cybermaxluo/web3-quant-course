"""阻止内部过程材料进入公开 Git 仓库。"""
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
INTERNAL_FILES = {
    "REVIEW.md", "BEGINNER_REVIEW.md", "FINAL_REVIEW.md",
    "LEARNER_WALKTHROUGH.md", "docs/walkthrough.md",
}
INTERNAL_DIRS = ("maintenance/", "examples/learner-run/", "test-results/", "playwright-report/")
tracked = subprocess.check_output(
    ["git", "ls-files", "-z"], cwd=ROOT, text=True
).split("\0")
blocked = [path for path in tracked if path in INTERNAL_FILES or path.startswith(INTERNAL_DIRS)]
if blocked:
    print("FAIL: internal process files must not be published:")
    print("\n".join(blocked))
    sys.exit(1)
print("PASS: no internal review reports, learner-run logs or test outputs in the Git index.")
