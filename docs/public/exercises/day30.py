"""教学模拟：课程综合核验。数据不是历史业绩，不输出实盘建议。"""

from collections import Counter
from math import isclose


probabilities = [0.70, 0.40, 0.60, 0.30, 0.80, 0.20]
market_probabilities = [0.60, 0.50, 0.55, 0.35, 0.70, 0.30]
outcomes = [1, 0, 1, 0, 0, 1]
records = [
    {"p": p, "p_market": p_market, "y": y, "state": "有效配对"}
    for p, p_market, y in zip(probabilities, market_probabilities, outcomes)
]
records.extend({"p": 0.5, "p_market": 0.5, "y": None, "state": "待结算"} for _ in range(4))
records.append({"p": 0.6, "p_market": None, "y": 1, "state": "缺基线"})
records.append({"p": 0.9, "p_market": 0.5, "y": 1, "state": "未来信息"})
settled = [r for r in records if r["y"] is not None]
valid = [r for r in records if r["state"] == "有效配对"]
assert len(records) == 12 and len(settled) == 8 and len(valid) == 6
assert isclose(len(valid) / len(records), 0.50)
assert isclose(len(valid) / len(settled), 0.75)
model_sum = sum((r["p"] - r["y"]) ** 2 for r in valid)
market_sum = sum((r["p_market"] - r["y"]) ** 2 for r in valid)
assert isclose(model_sum, 1.78)
assert isclose(market_sum, 1.715)
model_brier = model_sum / len(valid)
market_brier = market_sum / len(valid)
assert isclose(model_brier - market_brier, 0.010833333333333334)

p, q, c, n, realized_y = 0.60, 0.55, 0.01, 100, 0
expected_net = n * (p - q - c)
realized_net = n * (realized_y - q - c)
assert isclose(expected_net, 4, abs_tol=1e-10)
assert isclose(realized_net, -56)
print("教学模拟：全部断言通过；不代表真实历史收益或alpha")
print("状态计数:", dict(Counter(r["state"] for r in records)))
print(f"可评分比例={len(valid)/len(records):.1%}; 已结算中有效比例={len(valid)/len(settled):.1%}")
print(f"模型Brier={model_brier:.5f}; 同刻市场Brier={market_brier:.5f}; 差={model_brier-market_brier:.5f}")
# 零成交可能产生浮点负零，只整理显示，不修改原始计算和断言。
display_realized = 0 if realized_net == 0 else realized_net
print(f"单笔期望净收益={expected_net:.2f}; 单笔已实现模拟净收益={display_realized:.2f}")
print("合格结论：流程可复算，当前六个配对未观察到模型优于基线；长期判断证据不足。")
