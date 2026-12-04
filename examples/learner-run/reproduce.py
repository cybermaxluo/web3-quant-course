"""复算合成作业并运行课程默认实验；无需第三方库、网络或交易账户。"""

import csv
from datetime import datetime, timedelta
from math import isclose
from pathlib import Path
import subprocess
import sys


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
rows = list(csv.DictReader((HERE / "forecast-log.csv").open(encoding="utf-8")))
assert len(rows) == 7 and all(row["data_kind"] == "synthetic" for row in rows)
assert {row["event_id"] for row in rows} == {f"E{i}" for i in range(1, 8)}
pairs, settled = [], []
for row in rows:
    # 仅验证 final-study.md 对应的固定合成数据，不是通用市场日志检查器。
    assert row["rule_version"] == "lesson22-synthetic-v1", "主数据混入其他研究规则"
    assert row["model_version"] == "lesson22-provided-probabilities-v1", "主数据混入其他模型"
    assert 0 <= float(row["p_model"]) <= 1
    if row["p_market"]:
        assert 0 <= float(row["p_market"]) <= 1
    cutoff, forecast, recorded, evidence = (
        datetime.fromisoformat(row[field])
        for field in ("information_cutoff_utc", "forecast_at_utc", "recorded_at_utc", "evidence_available_at_utc")
    )
    assert all(t.utcoffset() == timedelta(0) for t in (cutoff, forecast, recorded, evidence)), "时间须为UTC"
    assert cutoff == forecast <= recorded, "本样例截点与预测时间一致，登记不得提前"
    if row["outcome"] != "":
        assert row["outcome"] in ("0", "1")
        settlement = datetime.fromisoformat(row["settled_at_utc"])
        assert settlement.utcoffset() == timedelta(0) and recorded < settlement, "登记须早于结算"
        settled.append(row)
        expected_status = "invalid" if evidence > cutoff else "missing_baseline" if not row["p_market"] else "settled"
    else:
        assert row["settled_at_utc"] == "", "未知结果不能补结算时间"
        expected_status = "pending"
    assert row["status"] == expected_status, "状态与结果、基线或证据时点不一致"
    if expected_status == "settled":
        pairs.append(row)
    assert int(row["requested_shares"]) >= 0 and int(row["filled_shares"]) == 0, "本研究包没有模拟成交"
    assert row["actual_fill_price"] == row["fill_at_utc"] == "", "未成交不应有成交记录"
    assert row["evidence_snapshot_ref"] == f"synthetic-evidence.md#{row['event_id'].lower()}"
assert (HERE / "synthetic-evidence.md").is_file(), "缺少合成证据索引"
assert {row["event_id"] for row in pairs} == {"E1", "E2", "E3", "E4"}
assert len(settled) == 6
model = sum((float(row["p_model"]) - int(row["outcome"])) ** 2 for row in pairs) / len(pairs)
market = sum((float(row["p_market"]) - int(row["outcome"])) ** 2 for row in pairs) / len(pairs)
assert isclose(model, .125) and isclose(market, .18375)
assert isclose(model - market, -.05875)
print(f"交接主研究（Day22七行）：登记7、结算6、配对4；模型={model:.5f}，市场={market:.5f}，差={model-market:.5f}", flush=True)
print(f"主研究有效配对：E1、E2、E3、E4；覆盖率={len(pairs)/len(rows):.5%}；已结算可评分率={len(pairs)/len(settled):.5%}；无模拟成交。", flush=True)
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
