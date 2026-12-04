"""复算合成作业并运行课程默认实验；无需第三方库、网络或交易账户。"""

import csv
from datetime import datetime
from math import isclose
from pathlib import Path
import subprocess
import sys


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
rows = list(csv.DictReader((HERE / "forecast-log.csv").open(encoding="utf-8")))
assert len(rows) == 7 and all(row["data_kind"] == "synthetic" for row in rows)
pairs = [row for row in rows if row["status"] == "settled"]
settled = [row for row in rows if row["outcome"] != ""]
assert len(pairs) == 4 and len(settled) == 6
for row in pairs:
    assert row["outcome"] in ("0", "1") and row["p_market"] != ""
    assert 0 <= float(row["p_model"]) <= 1 and 0 <= float(row["p_market"]) <= 1
    assert datetime.fromisoformat(row["evidence_available_at_utc"]) <= datetime.fromisoformat(row["information_cutoff_utc"])
model = sum((float(row["p_model"]) - int(row["outcome"])) ** 2 for row in pairs) / len(pairs)
market = sum((float(row["p_market"]) - int(row["outcome"])) ** 2 for row in pairs) / len(pairs)
assert isclose(model, .125) and isclose(market, .18375)
print(f"Day22 合成日志：登记7、结算6、配对4；模型={model:.5f}，市场={market:.5f}，差={model-market:.5f}", flush=True)
differences = [-.10, .02, -.05, .08, -.03, .01, -.04, .07]
assert isclose(sum(differences) / len(differences), -.005)
assert isclose(sum(differences[1:]) / len(differences[1:]), .06 / 7)
print("Day28 八条教学数据（与Day22分开）：原均值−0.005，暂不计首条后0.008571。", flush=True)

exercises = sorted((ROOT / "docs/public/exercises").glob("day*.py"))
assert len(exercises) == 26
for path in exercises:
    print(f"\n--- 默认实验 {path.name} ---", flush=True)
    subprocess.run([sys.executable, str(path)], check=True)
print("\n--- 改参回归（含原阻断与显示问题）---", flush=True)
subprocess.run(
    [sys.executable, "-m", "unittest", "discover", "-s", "tests", "-p", "test_exercises_*.py"],
    cwd=ROOT, check=True,
)
print("复算完成：仅验证合成输入、计算和指定改参，不验证真实预测优势或真人学习效果。")
